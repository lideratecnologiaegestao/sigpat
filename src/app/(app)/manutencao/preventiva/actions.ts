"use server";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { and, eq } from "drizzle-orm";
import { db } from "@/db";
import { maintenanceSchedules } from "@/db/schema";
import { auditContextFrom, requireUser } from "@/lib/auth";
import { autorizar } from "@/lib/guarda";
import { createSchedule, completeSchedule, softDeleteSchedule, type TipoIntervalo } from "@/modules/maintenance";

/**
 * A permissão segue o tipo do item do plano: veículo pede `vehicle:*`, bem pede
 * `asset:*`. Até 16/12/2026 tudo pedia `asset:*` — quem cuidava só dos bens
 * mexia na preventiva da frota, e quem cuidava da frota não conseguia (SEC-43).
 */
const recursoDo = (tipo: string) => (tipo === "vehicle" ? "vehicle" : "asset");

/** Tipo do item de um plano já cadastrado, na organização de quem pede. */
async function tipoDoPlano(id: number): Promise<string> {
  const s = await requireUser();
  const [p] = await db.select({ t: maintenanceSchedules.itemType }).from(maintenanceSchedules)
    .where(and(eq(maintenanceSchedules.id, id), eq(maintenanceSchedules.organizationId, s.orgId)));
  // não achado: o `autorizar` logo adiante recusa com "Registro não encontrado"
  return p?.t ?? "asset";
}

/** Para onde voltar depois de salvar — a ficha do bem ou a lista de planos. */
function destino(formData: FormData) {
  const v = String(formData.get("voltarPara") ?? "").trim();
  // só caminho interno: `voltarPara` vem do formulário e não merece confiança
  return /^\/[a-z0-9/_-]*$/i.test(v) ? v : "/manutencao/preventiva";
}

export async function createScheduleAction(formData: FormData) {
  const itemId = Number(formData.get("itemId"));
  const itemType = String(formData.get("itemType") ?? "asset");
  const title = String(formData.get("title") ?? "").trim();
  const volta = destino(formData);
  if (!itemId || !title || (itemType !== "asset" && itemType !== "vehicle")) return redirect(volta);
  const { s } = await autorizar(`${recursoDo(itemType)}:update`, { tipo: itemType, id: itemId });

  // Os botões de atalho ("Semestral") mandam `preset=months:6` e mandam junto o
  // resto do formulário; o atalho tem precedência sobre os campos.
  const preset = String(formData.get("preset") ?? "");
  const [tipoPreset, valorPreset] = preset.includes(":") ? preset.split(":") : [null, null];

  const due = String(formData.get("nextDueAt") ?? "");
  const ctx = await auditContextFrom(s);
  await createSchedule(ctx, {
    itemId,
    itemType,
    title,
    maintenanceType: String(formData.get("maintenanceType") ?? "preventive"),
    intervalType: (tipoPreset ?? String(formData.get("intervalType") ?? "months")) as TipoIntervalo,
    intervalValue: Number(valorPreset ?? formData.get("intervalValue") ?? 6),
    nextDueAt: due ? new Date(`${due}T12:00:00`) : null,
  });
  revalidatePath("/manutencao/preventiva");
  revalidatePath(volta);
  redirect(volta);
}

export async function completeScheduleAction(formData: FormData) {
  const id = Number(formData.get("id"));
  if (!id) return;
  const { s } = await autorizar(`${recursoDo(await tipoDoPlano(id))}:update`, { tipo: "schedule", id });
  const ctx = await auditContextFrom(s);
  await completeSchedule(ctx, id);
  const volta = destino(formData);
  revalidatePath("/manutencao/preventiva"); revalidatePath("/manutencao"); revalidatePath(volta);
  redirect(volta);
}

export async function deleteScheduleAction(formData: FormData) {
  const id = Number(formData.get("id"));
  if (!id) return;
  const { s } = await autorizar(`${recursoDo(await tipoDoPlano(id))}:delete`, { tipo: "schedule", id });
  const ctx = await auditContextFrom(s);
  await softDeleteSchedule(ctx, id);
  const volta = destino(formData);
  revalidatePath("/manutencao/preventiva"); revalidatePath(volta);
  redirect(volta);
}
