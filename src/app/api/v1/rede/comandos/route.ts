import type { NextRequest } from "next/server";
import { LoteDeComandosSchema, TETO_DO_CORPO } from "@/lib/rede/api-app";
import { agenteDe, autenticar, deFalha, ipDe, lerCorpo, ok } from "@/lib/rede/rota-app";
import { contextoDa, registrarComandos } from "@/modules/rede-app";

/**
 * POST /api/v1/rede/comandos   { comandos: [{ bem, comando, risco?, origem, chave?, codigoDeSaida?, executadoEm }] }
 * Registra o que o app executou. A saída do comando não sobe (pode ter segredo).
 */
export async function POST(req: NextRequest) {
  const a = await autenticar(req);
  if (!a.ok) return a.resposta;
  const corpo = await lerCorpo(req, LoteDeComandosSchema, TETO_DO_CORPO);
  if (!corpo.ok) return corpo.resposta;
  const r = await registrarComandos(a.inst, corpo.dados.comandos, contextoDa(a.inst, ipDe(req), agenteDe(req)));
  if (r.tipo === "erro") return deFalha(r);
  return ok({ ids: r.ids }, 201);
}
