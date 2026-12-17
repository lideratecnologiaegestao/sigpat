import "server-only";
import crypto from "node:crypto";
import { and, eq, gt, isNull } from "drizzle-orm";
import { db } from "@/db";
import { captureSessions } from "@/db/schema";
import { saveUpload } from "@/lib/uploads";
import { consumir } from "@/lib/rate-limit";
import type { Tabela } from "@/lib/guarda";

/** Quanto tempo o QR Code continua valendo. */
export const VALIDADE_MIN = 15;

/**
 * Pastas que uma sessão de captura pode gravar.
 *
 * A lista existe para o token não virar autorização de gravar em qualquer
 * lugar do disco. Módulo novo precisa entrar aqui — a frota ficou de fora
 * quando foi construída, e o resultado foi um "Destino inválido." sem
 * explicação para quem tentava fotografar o veículo na saída.
 */
export const PASTAS_DE_CAPTURA = ["loans", "inventory", "kits", "frota", "manutencao", "imoveis"] as const;

// `[0-9]` em vez de `\d`: dentro de um template literal a contrabarra some, e
// a expressão passaria a exigir a letra "d" — foi o que aconteceu na primeira
// tentativa, e o teste pegou.
export const DESTINO_VALIDO = new RegExp(`^(${PASTAS_DE_CAPTURA.join("|")})/[0-9]+$`);

/**
 * O cadastro a que cada pasta pertence: o id do destino (`loans/12`) é
 * conferido contra a organização e a área de quem abre a captura (SEC-25) —
 * antes um destino com id de outra organização era aceito e a foto ia para a
 * pasta dela.
 */
export const TABELA_DA_PASTA: Record<(typeof PASTAS_DE_CAPTURA)[number], Tabela> = {
  loans: "asset", inventory: "inventory_session", kits: "kit",
  frota: "vehicle", manutencao: "maintenance", imoveis: "real_estate",
};

export function alvoDoDestino(destino: string): { tipo: Tabela; id: number } | null {
  if (!DESTINO_VALIDO.test(destino)) return null;
  const [pasta, id] = destino.split("/");
  return { tipo: TABELA_DA_PASTA[pasta as keyof typeof TABELA_DA_PASTA], id: Number(id) };
}

/** Envios aceitos por QR além do roteiro (refazer uma foto). */
const FOLGA_DE_ENVIOS = 5;

export type ItemCaptura = { ordem: number; rotulo: string };
export type FotoCaptura = { ordem: number; rotulo: string; path: string };

export type SessaoCaptura = {
  token: string;
  organizationId: number;
  createdBy: number | null;
  destino: string;
  rotulo: string | null;
  photoPath: string | null;
  itens: ItemCaptura[];
  fotos: FotoCaptura[];
};

/**
 * Abre uma sessão de captura.
 * Com `itens`, o celular percorre um roteiro — "foto do item 1, do item 2…" —
 * que é o que permite conferir um kit peça a peça. Sem eles, é uma foto só.
 */
export async function abrirCaptura(
  orgId: number,
  destino: string,
  rotulo: string | null,
  userId: number | null,
  itens: ItemCaptura[] = [],
) {
  const token = crypto.randomBytes(24).toString("base64url");
  await db.insert(captureSessions).values({
    token,
    organizationId: orgId,
    destino,
    rotulo,
    itens: itens.length ? itens : null,
    fotos: [],
    expiresAt: new Date(Date.now() + VALIDADE_MIN * 60_000),
    createdBy: userId, updatedBy: userId,
  });
  return token;
}

export async function lerCaptura(token: string): Promise<SessaoCaptura | null> {
  const [row] = await db.select({
    token: captureSessions.token,
    organizationId: captureSessions.organizationId,
    createdBy: captureSessions.createdBy,
    destino: captureSessions.destino,
    rotulo: captureSessions.rotulo,
    photoPath: captureSessions.photoPath,
    itens: captureSessions.itens,
    fotos: captureSessions.fotos,
  })
    .from(captureSessions)
    .where(and(
      eq(captureSessions.token, token),
      gt(captureSessions.expiresAt, new Date()),
      isNull(captureSessions.deletedAt),
    ));
  if (!row) return null;
  return {
    ...row,
    itens: (row.itens as ItemCaptura[] | null) ?? [],
    fotos: (row.fotos as FotoCaptura[] | null) ?? [],
  };
}

/**
 * Guarda a foto enviada pelo celular.
 * Numa sessão com roteiro, cada envio traz a `ordem` do item — assim a foto
 * chega colada ao item certo, mesmo que o operador pule ou refaça alguma.
 */
export async function receberFoto(token: string, arquivo: File, ordem?: number): Promise<{ path: string; faltam: number }> {
  const sessao = await lerCaptura(token);
  if (!sessao) throw new Error("Este QR Code expirou. Gere um novo na tela do computador.");
  if (arquivo.size === 0) throw new Error("Nenhuma imagem foi enviada.");
  if (arquivo.size > 8 * 1024 * 1024) throw new Error("Imagem acima de 8 MB.");
  if (!arquivo.type.startsWith("image/")) throw new Error("Envie um arquivo de imagem.");
  // O token autoriza um punhado de envios, não um disco aberto por 15 min:
  // roteiro + folga para refazer (SEC-25). O conteúdo da imagem é conferido
  // pelos bytes em `saveUpload`.
  const teto = Math.max(1, sessao.itens.length) + FOLGA_DE_ENVIOS;
  if ((await consumir(`captura:${token}`, teto, VALIDADE_MIN * 60_000)).bloqueado) {
    throw new Error("Limite de envios deste QR Code atingido. Gere um novo na tela do computador.");
  }

  const temRoteiro = sessao.itens.length > 0;
  if (!temRoteiro && sessao.photoPath) throw new Error("Esta sessão já recebeu uma foto.");

  const alvo = temRoteiro
    ? sessao.itens.find((i) => i.ordem === (ordem ?? -1)) ?? sessao.itens.find((i) => !sessao.fotos.some((f) => f.ordem === i.ordem))
    : null;
  if (temRoteiro && !alvo) throw new Error("Todos os itens já foram fotografados.");

  const caminho = await saveUpload(arquivo, sessao.destino, `captura-${alvo?.ordem ?? 0}-${Date.now()}`);

  // Relê a sessão TRAVADA antes de gravar: com roteiro, duas fotos enviadas
  // juntas regravavam a lista inteira e uma sumia (SEC-30); sem roteiro, a
  // segunda foto simultânea encontra a sessão já usada e é recusada.
  const faltam = await db.transaction(async (tx) => {
    const [atual] = await tx.select({ fotos: captureSessions.fotos, usedAt: captureSessions.usedAt })
      .from(captureSessions)
      .where(eq(captureSessions.token, token))
      .for("update");
    if (!atual || atual.usedAt) throw new Error("Esta sessão já recebeu as fotos.");

    // refazer a foto de um item substitui a anterior, em vez de acumular
    const fotos = ((atual.fotos as FotoCaptura[] | null) ?? []).filter((f) => f.ordem !== (alvo?.ordem ?? 0));
    fotos.push({ ordem: alvo?.ordem ?? 0, rotulo: alvo?.rotulo ?? (sessao.rotulo ?? "Foto"), path: caminho });
    fotos.sort((a, b) => a.ordem - b.ordem);

    const completo = temRoteiro ? fotos.length >= sessao.itens.length : true;
    await tx.update(captureSessions)
      .set({
        fotos,
        ...(temRoteiro ? {} : { photoPath: caminho }),
        ...(completo ? { usedAt: new Date() } : {}),
        updatedAt: new Date(),
      })
      .where(eq(captureSessions.token, token));
    return temRoteiro ? Math.max(0, sessao.itens.length - fotos.length) : 0;
  });

  return { path: caminho, faltam };
}
