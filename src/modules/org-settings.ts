import "server-only";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import { organizations } from "@/db/schema";
import { withAudit, type AuditContext } from "@/db/context";
import { normalizarPrefixo, PREFIXO_PADRAO } from "./assets";

export type OrgSettings = {
  showValues: boolean;      // exibir valores/custos dos bens
  twoFactorMath: boolean;   // exigir conferência por conta simples ao entrar
  alertsEnabled: boolean;   // enviar o resumo de pendências por e-mail
  alertEmails: string | null;      // destinatários, separados por vírgula
  lastAlertDigestAt: string | null; // ISO do último envio, para não repetir no mesmo dia
  termText: string | null;
  /**
   * Interruptor mestre da contabilidade. Desligado (padrão), o sistema se
   * comporta exatamente como antes: nenhum menu, cálculo ou campo contábil
   * aparece. Ligado, habilita plano de contas, fechamento mensal,
   * depreciação, reavaliação e prestação de contas.
   */
  contabilAtivo: boolean;
  /** Reavaliar pelos índices junto com a depreciação no fechamento. */
  reavaliacaoAutomatica: boolean;
  /**
   * Nomes que a organização deu aos menus. Chaves: `href` do item e `chave` do
   * grupo. O que não estiver aqui usa o nome padrão.
   */
  menuRotulos: { itens?: Record<string, string>; grupos?: Record<string, string> };

  /**
   * Como a entidade numera os bens. Muita organização tomba só com número — a
   * plaqueta diz `000123` e ponto — enquanto outra separa séries por sigla.
   * Desligar o prefixo é escolha legítima, e o sistema não deve impor a dele.
   */
  tombamentoUsaPrefixo: boolean;
  tombamentoPrefixo: string;
  tombamentoDigitos: number;
};

/** O prefixo que vale para a organização — string vazia quando ela não usa. */
export const prefixoDaOrg = (s: Pick<OrgSettings, "tombamentoUsaPrefixo" | "tombamentoPrefixo">) =>
  s.tombamentoUsaPrefixo ? s.tombamentoPrefixo : "";

export async function getOrgSettings(orgId: number): Promise<OrgSettings> {
  const [o] = await db.select({ settings: organizations.settings }).from(organizations).where(eq(organizations.id, orgId));
  const st = (o?.settings as Record<string, unknown>) ?? {};
  return {
    showValues: st.showValues !== false,   // padrão: exibir
    twoFactorMath: st.twoFactorMath === true, // padrão: desligado
    alertsEnabled: st.alertsEnabled === true, // padrão: desligado
    alertEmails: (st.alertEmails as string) ?? null,
    lastAlertDigestAt: (st.lastAlertDigestAt as string) ?? null,
    termText: (st.termText as string) ?? null,
    contabilAtivo: st.contabilAtivo === true,            // padrão: desligado
    reavaliacaoAutomatica: st.reavaliacaoAutomatica !== false, // só importa se contabilAtivo
    menuRotulos: (st.menuRotulos as OrgSettings["menuRotulos"]) ?? {},
    // padrão: com prefixo, como sempre foi — quem já numerou SIGPAT-0001 não
    // pode ver a série trocar debaixo do pé por causa de uma atualização
    tombamentoUsaPrefixo: st.tombamentoUsaPrefixo !== false,
    tombamentoPrefixo: normalizarPrefixo(st.tombamentoPrefixo as string) || PREFIXO_PADRAO,
    tombamentoDigitos: digitosValidos(st.tombamentoDigitos),
  };
}

const digitosValidos = (v: unknown) => {
  const n = Math.trunc(Number(v));
  return Number.isFinite(n) && n >= 1 && n <= 8 ? n : 4;
};

export async function updateOrgSettings(ctx: AuditContext, patch: Record<string, unknown>) {
  return withAudit(ctx, async (tx) => {
    const [o] = await tx.select({ settings: organizations.settings }).from(organizations).where(eq(organizations.id, ctx.orgId!));
    const settings = { ...((o?.settings as Record<string, unknown>) ?? {}), ...patch };
    await tx.update(organizations).set({ settings, updatedAt: new Date(), updatedBy: ctx.userId ?? null }).where(eq(organizations.id, ctx.orgId!));
  });
}
