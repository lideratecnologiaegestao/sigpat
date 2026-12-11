import type { NextRequest } from "next/server";
import { CodigoSchema, TETO_DO_CORPO } from "@/lib/rede/api-app";
import { agenteDe, deFalha, ipDe, lerCorpo, ok } from "@/lib/rede/rota-app";
import { confirmarCodigoNoApp } from "@/modules/rede-app";

/**
 * 2ª etapa do login do app: o código do aplicativo autenticador.
 *
 * POST /api/v1/rede/entrar/codigo   { desafio, codigo, maquina, sistema?, versao? }
 * → 201 { data: { token, instalacao, usuario, organizacao } }
 *
 * O token aparece só nesta resposta; o SIGPAT guarda o hash.
 */
export async function POST(req: NextRequest) {
  const corpo = await lerCorpo(req, CodigoSchema, TETO_DO_CORPO);
  if (!corpo.ok) return corpo.resposta;
  const r = await confirmarCodigoNoApp(corpo.dados, ipDe(req), agenteDe(req));
  if (r.tipo === "erro") return deFalha(r);
  const { tipo: _tipo, ...conexao } = r;
  return ok(conexao, 201);
}
