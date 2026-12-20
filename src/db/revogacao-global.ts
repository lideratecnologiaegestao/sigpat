import { and, eq, isNull, type SQL } from "drizzle-orm";
import { netInstallations, sessions } from "./schema";
import type { Tx } from "./context";

/**
 * Revogação em massa para resposta a incidente (V2-CRED-03, 17/12/2026).
 *
 * A revogação por pessoa já acontece sozinha quando a senha, o autenticador
 * ou a situação da conta mudam (`src/modules/sessoes.ts`). Faltava encerrar de
 * uma vez as sessões de uma ORGANIZAÇÃO inteira — ou de todas — sem girar o
 * `AUTH_SECRET`, que derruba também a etapa do 2º fator e os desafios.
 *
 * Encerra as sessões do navegador e os tokens do app SIGPAT Rede. Tokens da
 * API v1 e leitores RFID têm revogação própria, um a um, nas telas deles: são
 * integrações, e derrubá-las em massa pararia sistemas de terceiros.
 *
 * Nada é apagado: a linha fica, com `deleted_at`/`revoked_at` e quem revogou.
 * Sem `server-only`: o comando de operação (`npm run db:encerrar-sessoes`) e
 * os testes carregam este arquivo fora do Next.
 */
export type Alcance =
  | { tipo: "todas" }
  | { tipo: "organizacao"; orgId: number }
  | { tipo: "usuario"; userId: number };

export async function encerrarSessoes(
  tx: Tx, alcance: Alcance, porQuem: number | null,
): Promise<{ sessoes: number; instalacoes: number }> {
  const agora = new Date();
  const filtroSessao: SQL[] = [isNull(sessions.deletedAt)];
  const filtroInst: SQL[] = [isNull(netInstallations.revokedAt), isNull(netInstallations.deletedAt)];
  if (alcance.tipo === "organizacao") {
    filtroSessao.push(eq(sessions.organizationId, alcance.orgId));
    filtroInst.push(eq(netInstallations.organizationId, alcance.orgId));
  } else if (alcance.tipo === "usuario") {
    filtroSessao.push(eq(sessions.userId, alcance.userId));
    filtroInst.push(eq(netInstallations.userId, alcance.userId));
  }

  const s = await tx.update(sessions)
    .set({ deletedAt: agora, deletedBy: porQuem, updatedAt: agora, updatedBy: porQuem })
    .where(and(...filtroSessao))
    .returning({ id: sessions.id });
  const i = await tx.update(netInstallations)
    .set({ revokedAt: agora, revokedBy: porQuem, updatedAt: agora, updatedBy: porQuem })
    .where(and(...filtroInst))
    .returning({ id: netInstallations.id });
  return { sessoes: s.length, instalacoes: i.length };
}

/** Lê o alcance dos argumentos do comando: `--todas`, `--org=N` ou `--usuario=N`. */
export function alcanceDosArgumentos(args: string[]): Alcance {
  const valor = (nome: string) => {
    const a = args.find((x) => x.startsWith(`--${nome}=`));
    if (!a) return null;
    const n = Number(a.split("=")[1]);
    if (!Number.isSafeInteger(n) || n <= 0) throw new Error(`--${nome} precisa de um id numérico.`);
    return n;
  };
  const org = valor("org");
  const usuario = valor("usuario");
  const todas = args.includes("--todas");
  const escolhidos = [todas, org !== null, usuario !== null].filter(Boolean).length;
  if (escolhidos !== 1) throw new Error("Escolha exatamente um alcance: --todas, --org=<id> ou --usuario=<id>.");
  if (todas) return { tipo: "todas" };
  if (org !== null) return { tipo: "organizacao", orgId: org };
  return { tipo: "usuario", userId: usuario! };
}
