import type { NextRequest } from "next/server";
import { DiagnosticoSchema, TETO_DO_CORPO } from "@/lib/rede/api-app";
import { agenteDe, autenticar, deFalha, ipDe, lerCorpo, ok } from "@/lib/rede/rota-app";
import { contextoDa, registrarDiagnostico } from "@/modules/rede-app";

/**
 * POST /api/v1/rede/diagnosticos   { bem, tipo, achados: [{ item, valor?, situacao }], executadoEm }
 * Resultado de um diagnóstico só de leitura, feito pelo app no equipamento.
 */
export async function POST(req: NextRequest) {
  const a = await autenticar(req);
  if (!a.ok) return a.resposta;
  const corpo = await lerCorpo(req, DiagnosticoSchema, TETO_DO_CORPO);
  if (!corpo.ok) return corpo.resposta;
  const r = await registrarDiagnostico(a.inst, corpo.dados, contextoDa(a.inst, ipDe(req), agenteDe(req)));
  if (r.tipo === "erro") return deFalha(r);
  return ok({ id: r.id, situacao: r.situacao }, 201);
}
