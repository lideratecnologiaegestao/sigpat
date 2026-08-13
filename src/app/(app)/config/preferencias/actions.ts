"use server";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { eq } from "drizzle-orm";
import { requireUser, auditContextFrom } from "@/lib/auth";
import { assertCan } from "@/lib/rbac";
import { updateOrgSettings, getOrgSettings } from "@/modules/org-settings";
import { normalizarPrefixo, PREFIXO_PADRAO } from "@/modules/assets";
import { instalarPlanoDeContas, vincularCategoriasPadrao } from "@/modules/contabil";
import { withAudit } from "@/db/context";
import { organizations } from "@/db/schema";
import { PLANOS } from "@/db/planos-de-contas";

export async function savePreferencesAction(formData: FormData) {
  const s = await requireUser();
  await assertCan(s, "org:manage");
  const showValues = formData.get("showValues") != null;
  const twoFactorMath = formData.get("twoFactorMath") != null;
  const alertsEnabled = formData.get("alertsEnabled") != null;
  const alertEmails = String(formData.get("alertEmails") ?? "").trim() || null;
  const contabilAtivo = formData.get("contabilAtivo") != null;
  const reavaliacaoAutomatica = formData.get("reavaliacaoAutomatica") != null;
  const natureza = String(formData.get("naturezaJuridica") ?? "outra");
  const regime = String(formData.get("regimeTributario") ?? "simples");

  const tombamentoUsaPrefixo = formData.get("tombamentoUsaPrefixo") != null;
  // guarda o prefixo mesmo com a opção desligada: quem religar não precisa
  // lembrar qual era a sigla da casa
  const tombamentoPrefixo = normalizarPrefixo(formData.get("tombamentoPrefixo") as string) || PREFIXO_PADRAO;
  const digitos = Math.trunc(Number(formData.get("tombamentoDigitos")));
  const tombamentoDigitos = Number.isFinite(digitos) && digitos >= 1 && digitos <= 8 ? digitos : 4;

  const ctx = await auditContextFrom(s);
  const antes = await getOrgSettings(s.orgId);
  let aviso = "Preferências salvas.";

  if (PLANOS[natureza]) {
    await withAudit(ctx, async (tx) => {
      await tx.update(organizations)
        .set({
          naturezaJuridica: natureza as typeof organizations.$inferInsert.naturezaJuridica,
          regimeTributario: regime as typeof organizations.$inferInsert.regimeTributario,
          updatedAt: new Date(), updatedBy: s.userId,
        })
        .where(eq(organizations.id, s.orgId));
    });
  }

  await updateOrgSettings(ctx, {
    showValues, twoFactorMath, alertsEnabled, alertEmails, contabilAtivo, reavaliacaoAutomatica,
    tombamentoUsaPrefixo, tombamentoPrefixo, tombamentoDigitos,
  });

  // Ao ligar a contabilidade, garante o plano de contas e liga as categorias
  // já cadastradas às contas — sem isso o primeiro fechamento sairia vazio.
  if (contabilAtivo) {
    const r = await instalarPlanoDeContas(ctx, natureza);
    const vinculadas = await vincularCategoriasPadrao(ctx);
    if (!antes.contabilAtivo) {
      aviso = `Módulo contábil habilitado. Plano "${r.plano}": ${r.criadas} conta(s) criada(s), `
        + `${r.indices} índice(s) disponíveis, ${vinculadas} categoria(s) vinculada(s) automaticamente.`;
    }
  } else if (antes.contabilAtivo) {
    aviso = "Módulo contábil desabilitado. O plano de contas e os fechamentos foram preservados.";
  }

  for (const p of ["/config/preferencias", "/analytics", "/ativos", "/almoxarifado", "/imoveis", "/manutencao", "/contabil"]) revalidatePath(p);
  redirect(`/config/preferencias?ok=${encodeURIComponent(aviso)}`);
}
