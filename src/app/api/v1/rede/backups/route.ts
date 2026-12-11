import type { NextRequest } from "next/server";
import { BackupSchema, TETO_DO_CORPO_DO_BACKUP } from "@/lib/rede/api-app";
import { agenteDe, autenticar, deFalha, ipDe, lerCorpo, ok } from "@/lib/rede/rota-app";
import { contextoDa, registrarBackup } from "@/modules/rede-app";

/**
 * POST /api/v1/rede/backups   { bem, conteudo, capturadoEm }
 * Cópia da configuração, já com os segredos mascarados pelo app. O SIGPAT
 * mascara de novo e não grava a cópia igual à última.
 */
export async function POST(req: NextRequest) {
  const a = await autenticar(req);
  if (!a.ok) return a.resposta;
  const corpo = await lerCorpo(req, BackupSchema, TETO_DO_CORPO_DO_BACKUP);
  if (!corpo.ok) return corpo.resposta;
  const r = await registrarBackup(a.inst, corpo.dados, contextoDa(a.inst, ipDe(req), agenteDe(req)));
  if (r.tipo === "erro") return deFalha(r);
  const { tipo: _tipo, ...resto } = r;
  return ok(resto, r.igualAnterior ? 200 : 201);
}
