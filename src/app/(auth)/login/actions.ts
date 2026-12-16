"use server";
import { z } from "zod";
import { inArray } from "drizzle-orm";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { db } from "@/db";
import { users, organizations } from "@/db/schema";
import { registrarEvento } from "@/db/evento";
import { conferirSenha, type ContaConferida } from "@/modules/entrada";
import { createSession } from "@/lib/session";
import { consumir, contagem, usarUmaVez } from "@/lib/rate-limit";
import { getOrgSettings } from "@/modules/org-settings";
import { abrirDesafio, fecharDesafio, gerarDesafio, lerDesafio, respostaConfere, VALIDADE_DESAFIO_MS } from "@/lib/two-factor";
import { abrirEscolha, lerEscolha, fecharEscolha } from "@/lib/escolha-organizacao";

const Schema = z.object({
  email: z.string().email("E-mail inválido"),
  // teto: o hash de uma "senha" de 1 MB é trabalho gratuito para quem ataca
  password: z.string().min(1, "Informe a senha").max(256),
});

export type LoginState = {
  error?: string;
  /** Preenchido quando a organização exige a conferência por conta simples. */
  desafio?: string;
  /** Preenchido quando o usuário tem aplicativo autenticador cadastrado. */
  pedirCodigo?: boolean;
  /** Preenchido quando o mesmo e-mail e senha valem em mais de uma organização. */
  organizacoes?: { id: number; nome: string }[];
};

/**
 * Teto de senhas ERRADAS por endereço, que também cobre tentativas contra
 * e-mails inexistentes (onde não há conta para bloquear).
 *
 * Conta só falhas, e um acerto NÃO zera: antes, quem tinha uma conta válida
 * entrava com ela a cada 19 tentativas e zerava o balde, testando senhas de
 * outras contas sem limite a partir do mesmo endereço.
 */
const MAX_FALHAS_POR_IP = 20;
const JANELA_IP_MS = 15 * 60_000;

const ipDe = (h: Headers) => h.get("x-forwarded-for")?.split(",")[0]?.trim() || "desconhecido";

export async function loginAction(_prev: LoginState, formData: FormData): Promise<LoginState> {
  const parsed = Schema.safeParse({
    email: formData.get("email"),
    password: formData.get("password"),
  });
  if (!parsed.success) return { error: "Informe e-mail e senha válidos." };

  const h = await headers();
  const ip = ipDe(h);
  const porIp = await contagem(`login:${ip}`);
  if (porIp.total >= MAX_FALHAS_POR_IP) {
    return { error: `Muitas tentativas deste dispositivo. Aguarde ${Math.ceil(porIp.esperaSeg / 60)} minuto(s).` };
  }

  // A mesma conferência do app SIGPAT Rede (FR-07): bloqueio por conta, tempo
  // igual para e-mail inexistente, conta homônima em outra organização.
  const orgPedida = Number(formData.get("orgId")) || null;
  const r = await conferirSenha(parsed.data.email, parsed.data.password, orgPedida, ip, h.get("user-agent") ?? null);
  if (r.tipo === "erro") {
    await consumir(`login:${ip}`, MAX_FALHAS_POR_IP, JANELA_IP_MS);
    return { error: r.erro };
  }

  if (r.tipo === "varias") {
    await abrirEscolha(r.contas.map((a) => a.id));
    const orgs = await db.select({ id: organizations.id, nome: organizations.name })
      .from(organizations)
      .where(inArray(organizations.id, r.contas.map((a) => a.organizationId)));
    return { organizacoes: orgs.sort((a, b) => a.nome.localeCompare(b.nome)) };
  }

  return depoisDaSenha(r.conta, ip, h.get("user-agent"));
}

/**
 * Senha correta — daqui em diante decide-se se ainda falta uma etapa.
 * Enquanto faltar, a sessão não nasce: o estado fica num cookie assinado.
 */
async function depoisDaSenha(u: ContaConferida, ip: string, userAgent: string | null): Promise<LoginState> {
  const identidade = {
    userId: u.id, orgId: u.organizationId, name: u.name, email: u.email, isSuperAdmin: u.isSuperAdmin,
  };

  // O aplicativo autenticador tem precedência sobre a conta simples: pedir as
  // duas seria incômodo sem ganho — a mais forte já cobre a outra.
  if (u.twoFactorEnabled && u.twoFactorSecret) {
    await abrirDesafio(identidade, { tipo: "totp" });
    return { pedirCodigo: true };
  }

  const conf = await getOrgSettings(u.organizationId);
  if (conf.twoFactorMath) {
    const d = gerarDesafio();
    await abrirDesafio(identidade, d);
    return { desafio: d.pergunta };
  }

  return concluirLogin(u.id, u.organizationId, u.isSuperAdmin, u.name, u.email, ip, userAgent);
}

/**
 * Segunda tela quando o mesmo e-mail e senha valem em mais de uma organização.
 * A senha já foi conferida; o cookie assinado diz quais contas são elegíveis,
 * e só elas.
 */
export async function escolherOrganizacaoAction(_prev: LoginState, formData: FormData): Promise<LoginState> {
  const candidatos = await lerEscolha();
  if (!candidatos?.length) return { error: "O tempo para escolher expirou. Entre novamente." };

  const orgId = Number(formData.get("orgId"));
  if (!orgId) return { error: "Escolha a organização." };

  const contas = await db.select().from(users).where(inArray(users.id, candidatos));
  const u = contas.find((c) => c.organizationId === orgId && !c.deletedAt && c.activated);
  if (!u) return { error: "Organização inválida para esta conta." };

  await fecharEscolha();
  const h = await headers();
  const ip = ipDe(h);
  return depoisDaSenha(u, ip, h.get("user-agent"));
}

/** Cria a sessão e sai da tela de acesso. Nunca retorna: termina em redirect. */
async function concluirLogin(
  userId: number, orgId: number, isSuperAdmin: boolean, name: string, email: string,
  ip: string, userAgent: string | null,
): Promise<never> {
  await registrarEvento(db, {
    organizationId: orgId, tableName: "users", recordId: userId, action: "LOGIN",
    actorId: userId, actorIp: ip, actorUserAgent: userAgent,
  });
  await createSession({ userId, orgId, isSuperAdmin, name, email }, { ip, userAgent });
  redirect("/dashboard");
}

/** Segunda etapa: confere a resposta da conta e só então cria a sessão. */
export async function verifyTwoFactorAction(_prev: LoginState, formData: FormData): Promise<LoginState> {
  const pend = await lerDesafio();
  if (!pend) return { error: "O tempo para responder expirou. Entre novamente." };

  const h = await headers();
  const ip = ipDe(h);

  // limita as tentativas de adivinhar o resultado
  const tent = await consumir(`2fa:${pend.userId}`, 5, 10 * 60_000);
  if (tent.bloqueado) {
    await fecharDesafio();
    return { error: "Muitas respostas erradas. Entre novamente." };
  }

  const digitado = String(formData.get("resposta") ?? "").trim();

  if (pend.tipo === "totp") {
    const { conferirNaEntrada } = await import("@/modules/two-factor");
    const ok = await conferirNaEntrada(pend.userId, digitado);
    if (!ok) {
      return {
        error: "Código incorreto. Use o código atual do aplicativo ou um código de recuperação.",
        pedirCodigo: true,
      };
    }
  } else if (!respostaConfere(pend, digitado)) {
    return { error: "Resultado incorreto. Confira a conta e tente de novo.", desafio: pend.pergunta };
  }

  // Uso único: o mesmo cookie da 2ª etapa, copiado, não abre uma segunda sessão.
  if (!(await usarUmaVez(`desafio:${pend.nonce}`, VALIDADE_DESAFIO_MS))) {
    await fecharDesafio();
    return { error: "Esta etapa já foi concluída. Entre novamente." };
  }

  await fecharDesafio();
  await concluirLogin(pend.userId, pend.orgId, pend.isSuperAdmin, pend.name, pend.email, ip, h.get("user-agent"));
  return {};
}
