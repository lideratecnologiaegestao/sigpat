import type { NextRequest } from "next/server";
import { EntradaSchema, TETO_DO_CORPO } from "@/lib/rede/api-app";
import { agenteDe, deFalha, ipDe, lerCorpo, ok } from "@/lib/rede/rota-app";
import { entrarNoApp } from "@/modules/rede-app";

/**
 * 1ª etapa do login do app SIGPAT Rede (FR-07).
 *
 * POST /api/v1/rede/entrar   { email, senha, organizacao? }
 * → 200 { data: { etapa: "codigo", desafio, validadeMin } }
 * → 200 { data: { etapa: "organizacao", organizacoes: [{ id, nome }] } }  (reenvie com `organizacao`)
 * → 401 / 403 / 429 { error: { code, message } }
 */
export async function POST(req: NextRequest) {
  const corpo = await lerCorpo(req, EntradaSchema, TETO_DO_CORPO);
  if (!corpo.ok) return corpo.resposta;
  const r = await entrarNoApp(corpo.dados, ipDe(req), agenteDe(req));
  if (r.tipo === "erro") return deFalha(r);
  if (r.tipo === "organizacao") return ok({ etapa: "organizacao", organizacoes: r.organizacoes });
  return ok({ etapa: "codigo", desafio: r.desafio, validadeMin: r.validadeMin });
}
