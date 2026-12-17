import "server-only";
import { and, eq, isNull } from "drizzle-orm";
import { db } from "@/db";
import { roles, userRoles } from "@/db/schema";
import { sessaoDoToken } from "./session";
import { loadPermissions } from "./rbac";
import { PERMISSAO_DE_PLATAFORMA, permissaoDaRota, podeAbrir } from "./rotas";
import { PERFIL_TV, rotaLiberadaParaTv } from "./modo-tv";

/**
 * Porteiro das TELAS, chamado pelo middleware em TODA requisição — a carga
 * da página, a navegação dentro do app (requisição RSC) e o envio de Server
 * Action.
 *
 * Até 16/12/2026 a permissão da tela era conferida só no `(app)/layout.tsx`.
 * O Next não executa de novo o layout numa navegação dentro do app (só o
 * segmento que muda), então um clique num link — ou um `router.push` — abria
 * a tela sem a conferência; e um caminho com ponto (`/config/usuarios/5.0`)
 * escapava do middleware e caía na regra do `/dashboard` (SEC-20).
 *
 * O layout continua conferindo (defesa em profundidade); a decisão que vale
 * é esta.
 */
export type Decisao =
  | { tipo: "login" }
  | { tipo: "seguir" }
  | { tipo: "tv" }
  | { tipo: "cadastrar-mfa" }
  | { tipo: "sem-permissao"; exigida: string };

async function ehContaDeTv(userId: number, orgId: number): Promise<boolean> {
  const [linha] = await db.select({ id: userRoles.id }).from(userRoles)
    .innerJoin(roles, eq(roles.id, userRoles.roleId))
    .where(and(
      eq(userRoles.userId, userId), isNull(userRoles.deletedAt), eq(roles.organizationId, orgId),
      eq(roles.slug, PERFIL_TV), isNull(roles.deletedAt),
    ))
    .limit(1);
  return !!linha;
}

export async function decidirTela(caminho: string, token: string | undefined): Promise<Decisao> {
  const s = await sessaoDoToken(token);
  if (!s) return { tipo: "login" };
  if (s.isSuperAdmin) return { tipo: "seguir" };
  // conta da plataforma sem autenticador pedindo tela da plataforma: vai
  // cadastrá-lo, em vez de ler um "sem permissão" que não explica (V2-MFA-01)
  if (s.superAdminSemMfa && permissaoDaRota(caminho) === PERMISSAO_DE_PLATAFORMA) return { tipo: "cadastrar-mfa" };

  if (!rotaLiberadaParaTv(caminho) && (await ehContaDeTv(s.userId, s.orgId))) return { tipo: "tv" };

  const permissoes = await loadPermissions(s.userId);
  if (podeAbrir(caminho, permissoes, false)) return { tipo: "seguir" };
  return { tipo: "sem-permissao", exigida: permissaoDaRota(caminho) ?? "—" };
}
