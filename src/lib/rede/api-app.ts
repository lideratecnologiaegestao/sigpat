/**
 * Contrato da API do app "SIGPAT Rede" (FR-07, docs/08 e docs/16 §17.3).
 *
 * Só validação e regras puras, sem banco — testáveis em `tests/rede-api-app.test.ts`.
 * O que o app manda é dado de fora: cada campo tem tipo, tamanho e teto.
 */
import { z } from "zod";
import { ORDEM_DO_RISCO, type NivelDeRisco } from "./risco";

/** Tetos do corpo da requisição, conferidos ANTES de interpretar o JSON. */
export const TETO_DO_CORPO = 512 * 1024;
/** A cópia de configuração de um switch grande passa de 1 MB; 4 MB cobre com folga. */
export const TETO_DO_CORPO_DO_BACKUP = 4 * 1024 * 1024;
export const TETO_DA_CONFIGURACAO = 3 * 1024 * 1024;
export const MAX_COMANDOS_POR_LOTE = 200;
export const MAX_ACHADOS = 500;

/** O relógio do notebook pode estar adiantado; mais que isto é erro, não fuso. */
const FOLGA_DO_FUTURO_MS = 10 * 60_000;

const texto = (max: number) => z.string().trim().min(1).max(max);
const quando = z.string().datetime({ offset: true })
  .refine((s) => new Date(s).getTime() <= Date.now() + FOLGA_DO_FUTURO_MS, "Data no futuro.");
const idDoBem = z.number().int().positive();

export const EntradaSchema = z.object({
  email: z.string().trim().email().max(254),
  senha: z.string().min(1).max(256),
  /** Só quando a mesma senha vale em mais de uma organização. */
  organizacao: z.number().int().positive().optional(),
});

export const CodigoSchema = z.object({
  desafio: z.string().min(20).max(2048),
  codigo: z.string().trim().min(6).max(32),
  maquina: texto(160),
  sistema: z.enum(["windows", "macos", "linux"]).optional(),
  versao: z.string().trim().max(32).regex(/^[\w.+-]*$/, "Versão inválida.").optional(),
});

export const ORIGENS = ["guia", "roteiro", "digitado"] as const;

export const ComandoSchema = z.object({
  bem: idDoBem,
  comando: texto(8000),
  /** O risco que o app calculou. O servidor recalcula e fica com o maior. */
  risco: z.enum(ORDEM_DO_RISCO as [NivelDeRisco, ...NivelDeRisco[]]).optional(),
  origem: z.enum(ORIGENS).default("digitado"),
  /** Chave da entrada do Manual de TI (ex.: switch:cisco-ios:show-vlan). */
  chave: z.string().trim().max(160).regex(/^[\w:.-]+$/, "Chave inválida.").optional(),
  codigoDeSaida: z.number().int().min(-1_000_000).max(1_000_000).nullable().optional(),
  executadoEm: quando,
});

export const LoteDeComandosSchema = z.object({
  comandos: z.array(ComandoSchema).min(1).max(MAX_COMANDOS_POR_LOTE),
});

export const BackupSchema = z.object({
  bem: idDoBem,
  /** Configuração com os segredos já mascarados pelo app (FR-11). */
  conteudo: z.string().min(1).refine(
    (s) => Buffer.byteLength(s, "utf8") <= TETO_DA_CONFIGURACAO,
    `Configuração maior que ${TETO_DA_CONFIGURACAO / 1024 / 1024} MB.`,
  ),
  capturadoEm: quando,
});

export const SITUACOES = ["ok", "atencao", "falha"] as const;
export type SituacaoDoAchado = (typeof SITUACOES)[number];

export const DiagnosticoSchema = z.object({
  bem: idDoBem,
  /** Perfil de diagnóstico, por exemplo `switch-saude` ou `linux-disco`. */
  tipo: z.string().trim().regex(/^[a-z0-9][a-z0-9-]{0,63}$/, "Tipo de diagnóstico inválido."),
  achados: z.array(z.object({
    item: texto(200),
    valor: z.string().max(2000).optional(),
    situacao: z.enum(SITUACOES),
  })).min(1).max(MAX_ACHADOS),
  executadoEm: quando,
});

/** A pior situação entre os achados: basta uma falha para o diagnóstico ser de falha. */
export function piorSituacao(achados: { situacao: SituacaoDoAchado }[]): SituacaoDoAchado {
  let pior: SituacaoDoAchado = "ok";
  for (const a of achados) {
    if (SITUACOES.indexOf(a.situacao) > SITUACOES.indexOf(pior)) pior = a.situacao;
  }
  return pior;
}

/** Tipo de comando para o classificador de risco, pela plataforma do perfil. */
export function tipoPelaPlataforma(plataforma: string | null | undefined): "switch" | "linux" {
  return plataforma === "linux" ? "linux" : "switch";
}

/** Primeiro erro do Zod, em frase curta, com o caminho do campo. */
export function primeiroErro(e: z.ZodError): string {
  const p = e.issues[0];
  if (!p) return "Dados inválidos.";
  const campo = p.path.length ? `${p.path.join(".")}: ` : "";
  return `${campo}${p.message}`;
}
