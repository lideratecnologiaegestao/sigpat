"use server";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireUser, auditContextFrom } from "@/lib/auth";
import { assertCan } from "@/lib/rbac";
import { destinoDe } from "@/lib/acao";
import { db } from "@/db";
import { registrarEvento } from "@/db/evento";
import { gerarBackup, apagarBackup, podarBackups } from "@/modules/backup";

/** Registra a operação na trilha — o módulo de backup não fala com o banco. */
async function registrar(orgId: number, userId: number, ip: string | null, acao: "INSERT" | "DELETE", dados: object) {
  await registrarEvento(db, {
    organizationId: orgId, tableName: "backups", action: acao,
    ...(acao === "INSERT" ? { newData: dados } : { oldData: dados }),
    actorId: userId, actorIp: ip,
  });
}

const falha = (erro: string) => `/config/backups?erro=${encodeURIComponent(erro)}`;

export async function gerarBackupAction() {
  const s = await requireUser();
  await assertCan(s, "org:manage");
  const ctx = await auditContextFrom(s);

  const destino = await destinoDe(async () => {
    const { nome, bytes } = await gerarBackup();
    await registrar(s.orgId, s.userId, ctx.ip ?? null, "INSERT", { arquivo: nome, bytes });
    revalidatePath("/config/backups");
    return `/config/backups?ok=${encodeURIComponent(`Backup gerado: ${nome}`)}`;
  }, falha);

  redirect(destino); // fora do try: o sinal do Next precisa subir
}

export async function apagarBackupAction(formData: FormData) {
  const s = await requireUser();
  await assertCan(s, "org:manage");
  const ctx = await auditContextFrom(s);
  const nome = String(formData.get("nome") ?? "");

  const destino = await destinoDe(async () => {
    await apagarBackup(nome);
    await registrar(s.orgId, s.userId, ctx.ip ?? null, "DELETE", { arquivo: nome });
    revalidatePath("/config/backups");
    return `/config/backups?ok=${encodeURIComponent("Backup removido.")}`;
  }, falha);

  redirect(destino);
}

export async function podarBackupsAction(formData: FormData) {
  const s = await requireUser();
  await assertCan(s, "org:manage");
  const manter = Math.max(1, Number(formData.get("manter") ?? 10));

  const destino = await destinoDe(async () => {
    const n = await podarBackups(manter);
    revalidatePath("/config/backups");
    return `/config/backups?ok=${encodeURIComponent(n ? `${n} backup(s) antigo(s) removido(s).` : "Nada a remover.")}`;
  }, falha);

  redirect(destino);
}
