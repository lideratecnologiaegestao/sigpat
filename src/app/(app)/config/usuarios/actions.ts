"use server";
import { z } from "zod";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { auditContextFrom } from "@/lib/auth";
import { permissoesQueFaltam, recusaDeAlvoMaisForte } from "@/lib/rbac";
import { autorizarGeral } from "@/lib/guarda";
import { createUser, setUserActivated, softDeleteUser, salvarVinculo, removerVinculo } from "@/modules/users";
import { destinoDe } from "@/lib/acao";

const Schema = z.object({
  name: z.string().min(1),
  email: z.string().email(),
  username: z.string().optional(),
  // a política inteira (V2-AUTH-01) é conferida no createUser, com o e-mail
  password: z.string().min(1).max(256),
  roleId: z.string().optional(),
  locationId: z.string().optional(),
  departmentId: z.string().optional(),
});

const idOuNulo = (v: FormDataEntryValue | null) => {
  const n = Number(v);
  return v != null && v !== "" && Number.isInteger(n) && n > 0 ? n : null;
};

/**
 * Contas e vínculos só por quem alcança a organização inteira (achado 7): o
 * vínculo sem unidade e o papel sem recorte dão a conta IRRESTRITA, e o
 * administrador de uma filial criava assim um usuário que via a rede toda.
 */
export async function createUserAction(formData: FormData) {
  const { s } = await autorizarGeral("user:create");
  const parsed = Schema.safeParse({
    name: formData.get("name"), email: formData.get("email"),
    username: formData.get("username") || undefined, password: formData.get("password"),
    roleId: formData.get("roleId") || undefined,
    locationId: formData.get("locationId") || undefined,
    departmentId: formData.get("departmentId") || undefined,
  });
  if (!parsed.success) return;
  const ctx = await auditContextFrom(s);
  // E-mail repetido na mesma organização volta como mensagem, não como tela de erro.
  const destino = await destinoDe(
    async () => {
      if (parsed.data.roleId) await naoAmplia(s, Number(parsed.data.roleId));
      await createUser(ctx, {
        name: parsed.data.name, email: parsed.data.email, username: parsed.data.username ?? null,
        password: parsed.data.password, roleId: parsed.data.roleId ? Number(parsed.data.roleId) : null,
        locationId: idOuNulo(parsed.data.locationId ?? null),
        departmentId: idOuNulo(parsed.data.departmentId ?? null),
      });
      return "/config/usuarios";
    },
    (m) => `/config/usuarios/novo?erro=${encodeURIComponent(m)}`,
  );
  revalidatePath("/config/usuarios");
  redirect(destino);
}

export async function toggleActivatedAction(formData: FormData) {
  const { s } = await autorizarGeral("user:update");
  const id = Number(formData.get("id"));
  const activated = formData.get("activated") === "1";
  if (!id) return;
  const recusa = await recusaDeAlvoMaisForte(s, id);
  if (recusa) throw new Error(recusa);
  const ctx = await auditContextFrom(s);
  await setUserActivated(ctx, id, activated);
  revalidatePath("/config/usuarios");
}

export async function deactivateUserAction(formData: FormData) {
  const { s } = await autorizarGeral("user:delete");
  const id = Number(formData.get("id"));
  if (!id || id === s.userId) return; // não desativar a si mesmo
  const recusa = await recusaDeAlvoMaisForte(s, id);
  if (recusa) throw new Error(recusa);
  const ctx = await auditContextFrom(s);
  await softDeleteUser(ctx, id);
  revalidatePath("/config/usuarios");
}

// ------------------------------------------------------------ vínculos

/**
 * Ninguém mexe nos próprios papéis (salvo o super-admin): é como alguém se
 * daria mais acesso, ou se trancaria do lado de fora sem querer.
 */
/** O papel não pode dar mais do que quem o atribui já tem (PERF-05). */
async function naoAmplia(s: Parameters<typeof permissoesQueFaltam>[0], roleId: number) {
  const faltam = await permissoesQueFaltam(s, roleId);
  if (faltam.length) {
    throw new Error(`Este papel dá permissões que você não tem (${faltam.slice(0, 5).join(", ")}`
      + `${faltam.length > 5 ? ` e mais ${faltam.length - 5}` : ""}). Peça a quem tem esse acesso para atribuí-lo.`);
  }
}

function naoEhOProprio(alvo: number, s: { userId: number; isSuperAdmin: boolean }) {
  if (alvo === s.userId && !s.isSuperAdmin) {
    throw new Error("Seus próprios papéis são alterados por outro administrador.");
  }
}

export async function salvarVinculoAction(formData: FormData) {
  const { s } = await autorizarGeral("user:update");
  const userId = idOuNulo(formData.get("userId"));
  const roleId = idOuNulo(formData.get("roleId"));
  if (!userId) return;
  const ctx = await auditContextFrom(s);
  const destino = await destinoDe(
    async () => {
      if (!roleId) throw new Error("Escolha o papel.");
      naoEhOProprio(userId, s);
      await naoAmplia(s, roleId);
      const recusa = await recusaDeAlvoMaisForte(s, userId);
      if (recusa) throw new Error(recusa);
      await salvarVinculo(ctx, userId, {
        roleId, locationId: idOuNulo(formData.get("locationId")), departmentId: idOuNulo(formData.get("departmentId")),
      });
      return `/config/usuarios/${userId}?ok=${encodeURIComponent("Papel salvo.")}`;
    },
    (m) => `/config/usuarios/${userId}?erro=${encodeURIComponent(m)}`,
  );
  revalidatePath(`/config/usuarios/${userId}`);
  revalidatePath("/config/usuarios");
  redirect(destino);
}

export async function removerVinculoAction(formData: FormData) {
  const { s } = await autorizarGeral("user:update");
  const userId = idOuNulo(formData.get("userId"));
  const roleId = idOuNulo(formData.get("roleId"));
  if (!userId || !roleId) return;
  const ctx = await auditContextFrom(s);
  const destino = await destinoDe(
    async () => {
      naoEhOProprio(userId, s);
      const recusa = await recusaDeAlvoMaisForte(s, userId);
      if (recusa) throw new Error(recusa);
      await removerVinculo(ctx, userId, roleId);
      return `/config/usuarios/${userId}?ok=${encodeURIComponent("Papel retirado.")}`;
    },
    (m) => `/config/usuarios/${userId}?erro=${encodeURIComponent(m)}`,
  );
  revalidatePath(`/config/usuarios/${userId}`);
  revalidatePath("/config/usuarios");
  redirect(destino);
}
