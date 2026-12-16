import "server-only";
import { and, eq, isNull } from "drizzle-orm";
import { hash, verify } from "@node-rs/argon2";
import { db } from "@/db";
import { organizations, users } from "@/db/schema";
import { MAX_FALHAS_CONTA, JANELA_CONTA_MIN, falhasRecentes, registrarFalha } from "@/modules/bloqueio-de-login";

/**
 * Conferência de e-mail e senha, comum à tela de acesso e ao app SIGPAT Rede
 * (FR-07). As duas portas precisam da MESMA regra — bloqueio por conta, tempo
 * igual para e-mail inexistente, conta homônima em outra organização —, senão
 * o app viraria o caminho para adivinhar senha sem bloqueio.
 */

export type ContaConferida = {
  id: number; organizationId: number; name: string; email: string; isSuperAdmin: boolean;
  twoFactorEnabled: boolean; twoFactorSecret: string | null;
};

export type ResultadoDaSenha =
  | { tipo: "erro"; erro: string }
  /** A senha vale em mais de uma organização: falta escolher qual. */
  | { tipo: "varias"; contas: ContaConferida[] }
  | { tipo: "conta"; conta: ContaConferida };

/**
 * Hash descartável usado quando a conta não existe: a verificação roda mesmo assim
 * para que a resposta demore o mesmo tanto, senão o tempo revelaria quais e-mails
 * estão cadastrados.
 */
let hashFalso: string | null = null;
async function gastarTempoComoSeFosseReal(senha: string) {
  hashFalso ??= await hash("senha-inexistente-para-igualar-o-tempo");
  await verify(hashFalso, senha).catch(() => false);
}

/**
 * A MESMA mensagem para e-mail inexistente, senha errada e conta bloqueada.
 *
 * Até 16/12/2026 a senha errada dizia "N tentativa(s) antes do bloqueio" e a
 * conta bloqueada dizia que estava bloqueada — frases que só aparecem quando a
 * conta existe, e a tela virava um verificador de e-mails cadastrados. O aviso
 * do bloqueio continua, mas genérico, para todos.
 */
export const ERRO_DE_ENTRADA =
  `E-mail ou senha incorretos. Depois de ${MAX_FALHAS_CONTA} tentativas erradas, o acesso fica bloqueado por ${JANELA_CONTA_MIN} minutos.`;

export async function conferirSenha(
  email: string, senha: string, orgPedida: number | null, ip: string, agente: string | null,
): Promise<ResultadoDaSenha> {
  // O e-mail é único por organização, não na instalação: a mesma pessoa pode
  // ter conta na igreja e na escola que rodam aqui. Por isso o acesso começa
  // com uma lista de candidatas, e não com uma conta só.
  // conta de organização desativada não entra (até 16/12/2026 entrava)
  const candidatas = (await db.select({ u: users }).from(users)
    .innerJoin(organizations, and(eq(organizations.id, users.organizationId), isNull(organizations.deletedAt)))
    .where(eq(users.email, email)))
    .map((r) => r.u)
    .filter((c) => !c.deletedAt && c.activated);
  const alvo = orgPedida ? candidatas.filter((c) => c.organizationId === orgPedida) : candidatas;

  if (!alvo.length) {
    await gastarTempoComoSeFosseReal(senha);
    return { tipo: "erro", erro: ERRO_DE_ENTRADA };
  }

  // Bloqueio por conta, contado em `login_failures` no banco principal (ver o módulo).
  const liberadas = [];
  for (const c of alvo) {
    if (await falhasRecentes(c.id) < MAX_FALHAS_CONTA) liberadas.push(c);
  }
  if (!liberadas.length) {
    // bloqueada: gasta o tempo de uma conferência, e responde como senha errada
    await gastarTempoComoSeFosseReal(senha);
    return { tipo: "erro", erro: ERRO_DE_ENTRADA };
  }

  // A senha decide qual conta é: contas homônimas em organizações diferentes
  // têm senhas próprias, e conferir todas evita perguntar "qual organização?"
  // antes de saber se a pessoa sequer tem a senha certa.
  const acertos = [];
  for (const c of liberadas) {
    if (await verify(c.passwordHash, senha).catch(() => false)) acertos.push(c);
  }

  if (!acertos.length) {
    await registrarFalha(liberadas[0], ip, agente);
    return { tipo: "erro", erro: ERRO_DE_ENTRADA };
  }

  return acertos.length > 1 ? { tipo: "varias", contas: acertos } : { tipo: "conta", conta: acertos[0] };
}
