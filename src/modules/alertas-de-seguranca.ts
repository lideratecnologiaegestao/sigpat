import "server-only";
import { and, eq, isNull, sql } from "drizzle-orm";
import { db } from "@/db";
import { users, notifications } from "@/db/schema";
import { withAudit } from "@/db/context";
import { clienteAuditoria } from "@/db/auditoria";
import { usarUmaVez } from "@/lib/rate-limit";
import { sendMail } from "@/lib/mailer";
import { erroParaLog } from "@/lib/resposta-api";

/**
 * Alertas de segurança (V2-AUD-02, §16 da missão de hardening 2.0).
 *
 * Roda junto com o vigia da fila da auditoria, a cada 5 min
 * (`POST /api/cron/auditoria`). Cada detector olha uma janela curta de dados
 * que o sistema JÁ grava — a trilha no banco de auditoria e os contadores de
 * `auth_limites` — e devolve o que passou do limiar. Nada novo é coletado sobre
 * as pessoas.
 *
 * Um alerta sai uma vez só (marca de uso único por chave) e vai para:
 *   - o log do contêiner, numa linha `[SIGPAT][alerta-seguranca]`;
 *   - o sino de cada conta da plataforma (a notificação entra na trilha pelo
 *     gatilho, então o alerta também fica registrado lá);
 *   - o e-mail de `SECURITY_ALARM_EMAIL` (ou `AUDIT_ALARM_EMAIL`), quando há SMTP.
 *
 * Os limiares são de partida e ficam aqui, à vista, para ajuste com o uso.
 */

export const TIPO_NOTIFICACAO = "security_alert";
const JANELA_MIN = 15;
const JANELA_EXPORTACAO_MIN = 60;
const NAO_REPETIR_MS = 6 * 3600_000;

/** Tentativas no balde do limitador que já merecem alerta, por prefixo da chave. */
export const LIMIARES_DE_TENTATIVAS: Record<string, { limiar: number; oque: string }> = {
  login: { limiar: 10, oque: "entradas recusadas do endereço" },
  "2fa": { limiar: 4, oque: "códigos errados na 2ª etapa da conta nº" },
  reset: { limiar: 5, oque: "pedidos de recuperação de senha do endereço" },
  "reset-email": { limiar: 3, oque: "pedidos de recuperação de senha para o mesmo e-mail (resumo)" },
  "senha-atual": { limiar: 4, oque: "senhas atuais erradas da conta nº" },
  "api-v1": { limiar: 10, oque: "tokens de API inválidos do endereço" },
  "rede-app-token": { limiar: 10, oque: "tokens do app de rede inválidos do endereço" },
};
export const LIMIAR_FALHAS_POR_CONTA = 5;
export const LIMIAR_RECUSAS = 15;
export const LIMIAR_EXPORTACOES = 10;
export const LIMIAR_LINHAS_EXPORTADAS = 5000;
export const LIMIAR_ERROS = 20;

/** Tabelas cuja alteração muda quem pode o quê. */
const TABELAS_DE_PERMISSAO = ["roles", "role_permissions", "user_roles", "permissions", "api_tokens"];

export type Alerta = {
  tipo:
    | "autenticacao-repetida" | "acesso-administrativo" | "recusa-recorrente" | "exportacao-volumosa"
    | "permissoes-alteradas" | "organizacao-alterada" | "falha-de-auditoria" | "erros-recorrentes";
  gravidade: "alta" | "media";
  /** Identifica o fato, para não repetir o alerta. */
  chave: string;
  resumo: string;
  organizacao: number | null;
};

type Linha = Record<string, unknown>;
const num = (v: unknown) => Number(v ?? 0);

// ---------------------------------------------------------------- detectores

/** Baldes do limitador acima do limiar (inclui e-mails que nem existem). */
async function tentativasRepetidas(): Promise<Alerta[]> {
  const r = await db.execute<{ chave: string; contagem: number }>(sql`
    select chave, contagem from auth_limites
    where expira_em > now() and contagem >= 3 and chave ~ '^[a-z0-9-]+:'`);
  const out: Alerta[] = [];
  for (const { chave, contagem } of r as unknown as { chave: string; contagem: number }[]) {
    const prefixo = chave.slice(0, chave.indexOf(":"));
    const regra = LIMIARES_DE_TENTATIVAS[prefixo];
    if (!regra || num(contagem) < regra.limiar) continue;
    // o e-mail não vai para o alerta: o balde dele já diz o bastante
    const alvo = prefixo === "reset-email" ? "" : ` ${chave.slice(prefixo.length + 1, prefixo.length + 61)}`;
    out.push({
      tipo: "autenticacao-repetida", gravidade: prefixo === "2fa" || prefixo === "senha-atual" ? "alta" : "media",
      chave: `tentativas:${chave}`, organizacao: null,
      resumo: `${num(contagem)} ${regra.oque}${alvo} em até ${JANELA_MIN} min.`,
    });
  }
  return out;
}

/** Recusas de autorização acumuladas por pessoa (`contarRecusa`). */
async function recusasRepetidas(): Promise<Alerta[]> {
  const r = await db.execute<{ chave: string; contagem: number }>(sql`
    select chave, contagem from auth_limites
    where expira_em > now() and chave like 'recusa:%' and contagem >= ${LIMIAR_RECUSAS}`);
  return (r as unknown as { chave: string; contagem: number }[]).map(({ chave, contagem }) => {
    const [, org, usuario] = chave.split(":");
    return {
      tipo: "recusa-recorrente" as const, gravidade: "media" as const, chave: `recusas:${chave}`,
      organizacao: Number(org) || null,
      resumo: `A conta nº ${usuario} teve ${num(contagem)} acessos negados em até ${JANELA_MIN} min.`,
    };
  });
}

/** Erros internos acumulados no processo (`contarErro`). */
async function errosRepetidos(): Promise<Alerta[]> {
  const r = await db.execute<{ contagem: number; desde: string }>(sql`
    select contagem, to_char(expira_em - interval '15 minutes', 'YYYY-MM-DD"T"HH24:MI') as desde
    from auth_limites where expira_em > now() and chave = 'erro-app' and contagem >= ${LIMIAR_ERROS}`);
  return (r as unknown as { contagem: number; desde: string }[]).map(({ contagem, desde }) => ({
    tipo: "erros-recorrentes" as const, gravidade: "media" as const, chave: `erros:${desde}`, organizacao: null,
    resumo: `${num(contagem)} erros internos em até ${JANELA_MIN} min. Veja o log do contêiner (linhas "[erro interno]").`,
  }));
}

/** Contas da plataforma (as que recebem os alertas e cujo acesso é vigiado). */
async function contasDaPlataforma() {
  return db.select({ id: users.id, org: users.organizationId }).from(users)
    .where(and(eq(users.isSuperAdmin, true), isNull(users.deletedAt)));
}

/** Detectores que leem a trilha, no banco de auditoria. */
async function daTrilha(plataforma: number[]): Promise<Alerta[]> {
  const aud = clienteAuditoria();
  const out: Alerta[] = [];

  // falhas de entrada por conta (contas que existem)
  for (const l of await aud<Linha[]>`
    select record_id, organization_id, count(*)::int as n from audit_log
    where action = 'LOGIN_FAIL' and table_name = 'users' and occurred_at > now() - make_interval(mins => ${JANELA_MIN})
    group by 1, 2 having count(*) >= ${LIMIAR_FALHAS_POR_CONTA}`) {
    out.push({
      tipo: "autenticacao-repetida", gravidade: "alta", chave: `falhas-conta:${l.record_id}`,
      organizacao: num(l.organization_id) || null,
      resumo: `${l.n} senhas erradas para a conta nº ${l.record_id} em ${JANELA_MIN} min.`,
    });
  }

  // entrada de conta da plataforma por endereço que ela não usou nos 30 dias anteriores
  if (plataforma.length) {
    for (const l of await aud<Linha[]>`
      select a.id, a.record_id, a.actor_ip, a.organization_id from audit_log a
      where a.action = 'LOGIN' and a.table_name = 'users' and a.record_id = any(${plataforma})
        and a.recebido_em > now() - make_interval(mins => ${JANELA_MIN})
        and not exists (
          select 1 from audit_log b
          where b.action = 'LOGIN' and b.table_name = 'users' and b.record_id = a.record_id
            and b.actor_ip is not distinct from a.actor_ip
            and b.occurred_at < a.occurred_at and b.occurred_at > a.occurred_at - interval '30 days')`) {
      out.push({
        tipo: "acesso-administrativo", gravidade: "alta", chave: `admin-ip:${l.id}`,
        organizacao: num(l.organization_id) || null,
        resumo: `A conta da plataforma nº ${l.record_id} entrou do endereço ${l.actor_ip ?? "desconhecido"}, `
          + "que ela não usou nos 30 dias anteriores.",
      });
    }
  }

  // exportações: backup global sempre; relatório grande; muitas por pessoa
  for (const l of await aud<Linha[]>`
    select id, organization_id, actor_id, table_name, new_data->>'relatorio' as relatorio,
           case when new_data->>'linhas' ~ '^[0-9]{1,12}$' then (new_data->>'linhas')::bigint end as linhas
    from audit_log
    where action = 'EXPORT' and recebido_em > now() - make_interval(mins => ${JANELA_MIN})
      and (table_name = 'backups'
        or (case when new_data->>'linhas' ~ '^[0-9]{1,12}$' then (new_data->>'linhas')::bigint end) >= ${LIMIAR_LINHAS_EXPORTADAS})`) {
    out.push(l.table_name === "backups"
      ? { tipo: "exportacao-volumosa", gravidade: "alta", chave: `export:${l.id}`, organizacao: num(l.organization_id) || null,
          resumo: `A conta nº ${l.actor_id} baixou um backup global.` }
      : { tipo: "exportacao-volumosa", gravidade: "media", chave: `export:${l.id}`, organizacao: num(l.organization_id) || null,
          resumo: `Exportação de ${l.linhas} linhas do relatório "${String(l.relatorio).slice(0, 60)}" pela conta nº ${l.actor_id ?? "(token de API)"}.` });
  }
  for (const l of await aud<Linha[]>`
    select organization_id, actor_id, count(*)::int as n, max(id)::text as ultimo from audit_log
    where action = 'EXPORT' and table_name = 'relatorios'
      and recebido_em > now() - make_interval(mins => ${JANELA_EXPORTACAO_MIN})
    group by 1, 2 having count(*) >= ${LIMIAR_EXPORTACOES}`) {
    out.push({
      tipo: "exportacao-volumosa", gravidade: "media", chave: `exports:${l.organization_id}:${l.actor_id}:${l.ultimo}`,
      organizacao: num(l.organization_id) || null,
      resumo: `${l.n} exportações de relatório em ${JANELA_EXPORTACAO_MIN} min pela conta nº ${l.actor_id ?? "(token de API)"}.`,
    });
  }

  // permissões e organizações
  for (const l of await aud<Linha[]>`
    -- a linha de organizations não tem organization_id: a organização é o próprio registro
    select coalesce(organization_id, case when table_name = 'organizations' then record_id end) as organization_id,
           actor_id, table_name, count(*)::int as n, max(id)::text as ultimo from audit_log
    where recebido_em > now() - make_interval(mins => ${JANELA_MIN})
      and (table_name = any(${TABELAS_DE_PERMISSAO}) or table_name = 'organizations'
        or (table_name = 'users' and 'is_super_admin' = any(coalesce(changed_fields, '{}'))))
      and action <> 'AUDIT_VIEW'
    group by 1, 2, 3`) {
    const org = l.table_name === "organizations";
    const superadmin = l.table_name === "users";
    out.push({
      tipo: org ? "organizacao-alterada" : "permissoes-alteradas",
      gravidade: org || superadmin ? "alta" : "media",
      chave: `mudanca:${l.table_name}:${l.organization_id}:${l.actor_id}:${l.ultimo}`,
      organizacao: num(l.organization_id) || null,
      resumo: superadmin
        ? `A marca de conta da plataforma mudou (${l.n} alteração(ões)) pela conta nº ${l.actor_id ?? "(sistema)"}.`
        : `${l.n} alteração(ões) em ${l.table_name} pela conta nº ${l.actor_id ?? "(sistema)"}`
          + `${l.organization_id ? ` na organização nº ${l.organization_id}` : ""}.`,
    });
  }
  return out;
}

// ------------------------------------------------------------------ execução

export type ResultadoDosAlertas = { novos: Alerta[]; repetidos: number; email: string };

/** Roda os detectores e emite o que for novo. */
export async function verificarAlertasDeSeguranca(): Promise<ResultadoDosAlertas> {
  const plataforma = await contasDaPlataforma();
  const achados: Alerta[] = [
    ...await tentativasRepetidas(),
    ...await recusasRepetidas(),
    ...await errosRepetidos(),
  ];
  try {
    achados.push(...await daTrilha(plataforma.map((p) => p.id)));
  } catch (e) {
    achados.push({
      tipo: "falha-de-auditoria", gravidade: "alta", chave: `trilha-inacessivel:${new Date().toISOString().slice(0, 13)}`,
      organizacao: null,
      resumo: "Não foi possível ler a trilha no banco de auditoria: os alertas que dependem dela estão parados. "
        + "Confira o contêiner do PostgreSQL e o AUDIT_DATABASE_URL.",
    });
    console.error("[SIGPAT][alerta-seguranca] trilha inacessível:", erroParaLog(e));
  }

  const novos: Alerta[] = [];
  for (const a of achados) {
    if (await usarUmaVez(`alerta:${a.chave}`, NAO_REPETIR_MS)) novos.push(a);
  }
  for (const a of novos) {
    console.error(`[SIGPAT][alerta-seguranca] ${a.tipo} (${a.gravidade}): ${a.resumo}`);
  }

  if (novos.length) {
    for (const p of plataforma) {
      if (!p.org) continue;
      await withAudit({ orgId: p.org, requestId: "job:alertas-seguranca" }, async (tx) => {
        await tx.insert(notifications).values(novos.map((a) => ({
          organizationId: p.org!, userId: p.id, type: TIPO_NOTIFICACAO, channel: "inapp",
          title: `Alerta de segurança: ${a.tipo.replace(/-/g, " ")}`,
          body: a.resumo,
          data: { tipo: a.tipo, gravidade: a.gravidade, organizacao: a.organizacao },
        })));
      });
    }
  }

  let email = "sem alerta novo";
  const destino = (process.env.SECURITY_ALARM_EMAIL ?? process.env.AUDIT_ALARM_EMAIL)?.trim();
  if (novos.length && !destino) email = "SECURITY_ALARM_EMAIL não definido";
  if (novos.length && destino) {
    try {
      const r = await sendMail({
        to: destino,
        subject: `[SIGPAT] ${novos.length} alerta(s) de segurança`,
        html: `<ul>${novos.map((a) => `<li><b>${a.tipo}</b> (${a.gravidade}): ${escapar(a.resumo)}</li>`).join("")}</ul>`,
      });
      email = r.sent ? "enviado" : `não enviado (${r.mode})`;
    } catch (e) {
      email = `falhou: ${erroParaLog(e).split("\n")[0]}`;
    }
  }
  return { novos, repetidos: achados.length - novos.length, email };
}

function escapar(t: string) {
  return t.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
}
