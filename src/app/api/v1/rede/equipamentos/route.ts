import type { NextRequest } from "next/server";
import { autenticar, erro, ok } from "@/lib/rede/rota-app";
import { can } from "@/lib/rbac";
import { equipamentosDoApp } from "@/modules/rede-app";

/**
 * GET /api/v1/rede/equipamentos — os equipamentos com perfil de rede na área da
 * pessoa. Nunca leva senha: só o nome da entrada no cofre local (`credencial`).
 */
export async function GET(req: NextRequest) {
  const a = await autenticar(req);
  if (!a.ok) return a.resposta;
  if (!(await can(a.inst.sessao, "network:view"))) {
    return erro(403, "sem-permissao", "Sua conta não tem acesso à Rede no SIGPAT.");
  }
  const { itens, cortado } = await equipamentosDoApp(a.inst);
  return ok({ equipamentos: itens, cortado });
}
