import type { NextRequest } from "next/server";
import { agenteDe, autenticar, ipDe, ok } from "@/lib/rede/rota-app";
import { contextoDa, revogarInstalacao } from "@/modules/rede-app";

/** POST /api/v1/rede/sair — o app revoga o próprio token (sair deste computador). */
export async function POST(req: NextRequest) {
  const a = await autenticar(req);
  if (!a.ok) return a.resposta;
  await revogarInstalacao(contextoDa(a.inst, ipDe(req), agenteDe(req)), a.inst.id, { userId: a.inst.userId, gestor: false });
  return ok({ revogada: a.inst.id });
}
