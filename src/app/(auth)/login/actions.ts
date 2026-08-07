"use server";
import { z } from "zod";
import { and, eq, gt, sql } from "drizzle-orm";
import { headers } from "next/headers";
import { hash, verify } from "@node-rs/argon2";
import { redirect } from "next/navigation";
import { db } from "@/db";
import { users, auditLog } from "@/db/schema";
import { createSession } from "@/lib/session";
import { consumir, liberar } from "@/lib/rate-limit";
import { getOrgSettings } from "@/modules/org-settings";
import { abrirDesafio, fecharDesafio, gerarDesafio, lerDesafio } from "@/lib/two-factor";

const Schema = z.object({
  email: z.string().email("E-mail inválido"),
  password: z.string().min(1, "Informe a senha"),
});

export type LoginState = {
  error?: string;
  /** Preenchido quando a organização exige a conferência por conta simples. */
  desafio?: string;
};

/** Tentativas erradas na mesma conta antes de bloquear, e por quanto tempo. */
const MAX_FALHAS_CONTA = 5;
const JANELA_CONTA_MIN = 15;
/** Teto por endereço, que também cobre tentativas contra e-mails inexistentes. */
const MAX_POR_IP = 20;
const JANELA_IP_MS = 15 * 60_000;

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

export async function loginAction(_prev: LoginState, formData: FormData): Promise<LoginState> {
  const parsed = Schema.safeParse({
    email: formData.get("email"),
    password: formData.get("password"),
  });
  if (!parsed.success) return { error: "Informe e-mail e senha válidos." };

  const h = await headers();
  const ip = h.get("x-forwarded-for")?.split(",")[0]?.trim() || "desconhecido";
  const porIp = consumir(`login:${ip}`, MAX_POR_IP, JANELA_IP_MS);
  if (porIp.bloqueado) {
    return { error: `Muitas tentativas deste dispositivo. Aguarde ${Math.ceil(porIp.esperaSeg / 60)} minuto(s).` };
  }

  const [u] = await db.select().from(users).where(eq(users.email, parsed.data.email)).limit(1);
  if (!u || u.deletedAt || !u.activated) {
    await gastarTempoComoSeFosseReal(parsed.data.password);
    return { error: "Credenciais inválidas." };
  }

  // Bloqueio por conta: as falhas recentes já estão no journal imutável,
  // então o limite sobrevive a reinícios sem precisar de tabela extra.
  const desde = new Date(Date.now() - JANELA_CONTA_MIN * 60_000);
  const [{ falhas }] = await db
    .select({ falhas: sql<number>`count(*)::int` })
    .from(auditLog)
    .where(and(
      eq(auditLog.action, "LOGIN_FAIL"),
      eq(auditLog.recordId, u.id),
      gt(auditLog.occurredAt, desde),
    ));
  if (falhas >= MAX_FALHAS_CONTA) {
    return { error: `Conta temporariamente bloqueada por tentativas seguidas. Tente novamente em ${JANELA_CONTA_MIN} minutos.` };
  }

  const ok = await verify(u.passwordHash, parsed.data.password).catch(() => false);
  if (!ok) {
    await db.insert(auditLog).values({
      organizationId: u.organizationId, tableName: "users", recordId: u.id, action: "LOGIN_FAIL",
      actorId: u.id, actorIp: ip, actorUserAgent: h.get("user-agent") ?? null,
    });
    const restantes = MAX_FALHAS_CONTA - (falhas + 1);
    return {
      error: restantes > 0
        ? `Credenciais inválidas. ${restantes} tentativa(s) antes do bloqueio temporário.`
        : `Credenciais inválidas. Conta bloqueada por ${JANELA_CONTA_MIN} minutos.`,
    };
  }

  // Senha correta. Se a organização exige a segunda etapa, a sessão ainda não nasce:
  // o estado fica num cookie assinado até a conta ser respondida.
  const conf = await getOrgSettings(u.organizationId);
  if (conf.twoFactorMath) {
    const d = gerarDesafio();
    await abrirDesafio(
      { userId: u.id, orgId: u.organizationId, name: u.name, email: u.email, isSuperAdmin: u.isSuperAdmin },
      d,
    );
    return { desafio: d.pergunta };
  }

  return concluirLogin(u.id, u.organizationId, u.isSuperAdmin, u.name, u.email, ip, h.get("user-agent"));
}

/** Cria a sessão e sai da tela de acesso. Nunca retorna: termina em redirect. */
async function concluirLogin(
  userId: number, orgId: number, isSuperAdmin: boolean, name: string, email: string,
  ip: string, userAgent: string | null,
): Promise<never> {
  await db.insert(auditLog).values({
    organizationId: orgId, tableName: "users", recordId: userId, action: "LOGIN",
    actorId: userId, actorIp: ip, actorUserAgent: userAgent,
  });
  liberar(`login:${ip}`);
  await createSession({ userId, orgId, isSuperAdmin, name, email });
  redirect("/dashboard");
}

/** Segunda etapa: confere a resposta da conta e só então cria a sessão. */
export async function verifyTwoFactorAction(_prev: LoginState, formData: FormData): Promise<LoginState> {
  const pend = await lerDesafio();
  if (!pend) return { error: "O tempo para responder expirou. Entre novamente." };

  const h = await headers();
  const ip = h.get("x-forwarded-for")?.split(",")[0]?.trim() || "desconhecido";

  // limita as tentativas de adivinhar o resultado
  const tent = consumir(`2fa:${pend.userId}`, 5, 10 * 60_000);
  if (tent.bloqueado) {
    await fecharDesafio();
    return { error: "Muitas respostas erradas. Entre novamente." };
  }

  const resposta = Number(String(formData.get("resposta") ?? "").trim());
  if (!Number.isFinite(resposta) || resposta !== pend.resposta) {
    return { error: "Resultado incorreto. Confira a conta e tente de novo.", desafio: pend.pergunta };
  }

  await fecharDesafio();
  await concluirLogin(pend.userId, pend.orgId, pend.isSuperAdmin, pend.name, pend.email, ip, h.get("user-agent"));
  return {};
}
