import type { NextRequest } from "next/server";
import { autenticar, ok } from "@/lib/rede/rota-app";
import { can } from "@/lib/rbac";

/**
 * GET /api/v1/rede/sessao — quem é, de qual organização e o que pode pelo app.
 * O app consulta ao abrir: a permissão pode ter mudado desde o login.
 */
export async function GET(req: NextRequest) {
  const a = await autenticar(req);
  if (!a.ok) return a.resposta;
  const { inst } = a;
  const [ver, executar, gerir] = await Promise.all([
    can(inst.sessao, "network:view"), can(inst.sessao, "network:execute"), can(inst.sessao, "network:manage"),
  ]);
  return ok({
    instalacao: { id: inst.id, maquina: inst.maquina },
    usuario: { id: inst.userId, nome: inst.sessao.name, email: inst.sessao.email },
    organizacao: { id: inst.orgId },
    permissoes: { ver, executar, gerir },
  });
}
