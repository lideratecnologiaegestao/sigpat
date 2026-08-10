import "server-only";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import { organizations } from "@/db/schema";
import { withAudit, type AuditContext } from "@/db/context";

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
};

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
  };
}

export async function updateOrgSettings(ctx: AuditContext, patch: Record<string, unknown>) {
  return withAudit(ctx, async (tx) => {
    const [o] = await tx.select({ settings: organizations.settings }).from(organizations).where(eq(organizations.id, ctx.orgId!));
    const settings = { ...((o?.settings as Record<string, unknown>) ?? {}), ...patch };
    await tx.update(organizations).set({ settings, updatedAt: new Date(), updatedBy: ctx.userId ?? null }).where(eq(organizations.id, ctx.orgId!));
  });
}
