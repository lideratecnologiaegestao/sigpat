"use server";
import { z } from "zod";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireUser, auditContextFrom } from "@/lib/auth";
import { assertCan } from "@/lib/rbac";
import { createUser, setUserActivated, softDeleteUser } from "@/modules/users";
import { destinoDe } from "@/lib/acao";

const Schema = z.object({
  name: z.string().min(1),
  email: z.string().email(),
  username: z.string().optional(),
  password: z.string().min(6),
  roleId: z.string().optional(),
});

export async function createUserAction(formData: FormData) {
  const s = await requireUser();
  await assertCan(s, "user:create");
  const parsed = Schema.safeParse({
    name: formData.get("name"), email: formData.get("email"),
    username: formData.get("username") || undefined, password: formData.get("password"),
    roleId: formData.get("roleId") || undefined,
  });
  if (!parsed.success) return;
  const ctx = await auditContextFrom(s);
  // E-mail repetido na mesma organização volta como mensagem, não como tela de erro.
  const destino = await destinoDe(
    async () => {
      await createUser(ctx, {
        name: parsed.data.name, email: parsed.data.email, username: parsed.data.username ?? null,
        password: parsed.data.password, roleId: parsed.data.roleId ? Number(parsed.data.roleId) : null,
      });
      return "/config/usuarios";
    },
    (m) => `/config/usuarios/novo?erro=${encodeURIComponent(m)}`,
  );
  revalidatePath("/config/usuarios");
  redirect(destino);
}

export async function toggleActivatedAction(formData: FormData) {
  const s = await requireUser();
  await assertCan(s, "user:update");
  const id = Number(formData.get("id"));
  const activated = formData.get("activated") === "1";
  if (!id) return;
  const ctx = await auditContextFrom(s);
  await setUserActivated(ctx, id, activated);
  revalidatePath("/config/usuarios");
}

export async function deactivateUserAction(formData: FormData) {
  const s = await requireUser();
  await assertCan(s, "user:delete");
  const id = Number(formData.get("id"));
  if (!id || id === s.userId) return; // não desativar a si mesmo
  const ctx = await auditContextFrom(s);
  await softDeleteUser(ctx, id);
  revalidatePath("/config/usuarios");
}
