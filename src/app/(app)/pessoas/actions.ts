"use server";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireUser, auditContextFrom } from "@/lib/auth";
import { autorizar, autorizarCriacao, recusaDeDestino } from "@/lib/guarda";
import { contextoAtivo } from "@/modules/contexto";
import { createPerson, updatePerson, softDeletePerson, type PersonInput } from "@/modules/people";

const num = (v: FormDataEntryValue | null) => {
  const n = Number(v);
  return v == null || v === "" || Number.isNaN(n) ? null : n;
};

function parse(formData: FormData): PersonInput {
  return {
    name: String(formData.get("name") ?? "").trim(),
    type: String(formData.get("type") ?? "member"),
    document: String(formData.get("document") ?? "").trim() || null,
    rg: String(formData.get("rg") ?? "").trim() || null,
    email: String(formData.get("email") ?? "").trim() || null,
    phone: String(formData.get("phone") ?? "").trim() || null,
    registration: String(formData.get("registration") ?? "").trim() || null,
    departmentId: num(formData.get("departmentId")),
    notes: String(formData.get("notes") ?? "").trim() || null,
    cnh: String(formData.get("cnh") ?? "").trim() || null,
    cnhCategoria: String(formData.get("cnhCategoria") ?? "").trim() || null,
    cnhValidade: (() => {
      const v = String(formData.get("cnhValidade") ?? "").trim();
      return v ? new Date(`${v}T12:00:00`) : null;
    })(),
  };
}

export async function createPersonAction(formData: FormData) {
  const s = await requireUser();
  const bruto = parse(formData);
  if (!bruto.name) return;
  // A pessoa entra no departamento em que quem cadastra está trabalhando.
  // Ela não tem local: o vínculo organizacional aqui é o departamento.
  const ctxTrabalho = await contextoAtivo(s);
  const data = { ...bruto, departmentId: bruto.departmentId ?? ctxTrabalho.departmentId };
  await autorizarCriacao("person:create", { departmentId: data.departmentId });
  const ctx = await auditContextFrom(s);
  const id = await createPerson(ctx, data);
  revalidatePath("/pessoas");
  redirect(`/pessoas/${id}`);
}

export async function updatePersonAction(formData: FormData) {
  const id = Number(formData.get("id"));
  if (!id) return;
  const { s, escopo } = await autorizar("person:update", { tipo: "person", id });
  const data = parse(formData);
  if (!data.name) return;
  // levar a pessoa para outro departamento é tirá-la da sua área (SEC-41)
  const recusa = recusaDeDestino(escopo, { departmentId: data.departmentId });
  if (recusa) throw new Error(recusa);
  const ctx = await auditContextFrom(s);
  await updatePerson(ctx, id, data);
  revalidatePath(`/pessoas/${id}`); revalidatePath("/pessoas");
  redirect(`/pessoas/${id}`);
}

export async function deactivatePersonAction(formData: FormData) {
  const id = Number(formData.get("id"));
  if (!id) return;
  const { s } = await autorizar("person:delete", { tipo: "person", id });
  const ctx = await auditContextFrom(s);
  await softDeletePerson(ctx, id);
  revalidatePath("/pessoas");
}
