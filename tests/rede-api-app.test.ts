import { describe, it, expect } from "vitest";
import { NextRequest } from "next/server";
import {
  BackupSchema, CodigoSchema, ComandoSchema, DiagnosticoSchema, EntradaSchema, LoteDeComandosSchema,
  MAX_COMANDOS_POR_LOTE, TETO_DA_CONFIGURACAO, piorSituacao, primeiroErro, tipoPelaPlataforma,
} from "@/lib/rede/api-app";
import { lerCorpo } from "@/lib/rede/rota-app";

/**
 * Contrato da API do app SIGPAT Rede (FR-07): o que vem do notebook é dado de
 * fora, e cada campo tem tipo, tamanho e teto.
 */
const agora = () => new Date().toISOString();
const comando = (extra: Record<string, unknown> = {}) => ({ bem: 1, comando: "show vlan", executadoEm: agora(), ...extra });

describe("contrato da API do app", () => {
  it("entrada: e-mail válido e senha; a organização é opcional", () => {
    expect(EntradaSchema.safeParse({ email: "ti@pref.local", senha: "x" }).success).toBe(true);
    expect(EntradaSchema.safeParse({ email: "ti@pref.local", senha: "x", organizacao: 3 }).success).toBe(true);
    expect(EntradaSchema.safeParse({ email: "não-é-email", senha: "x" }).success).toBe(false);
    expect(EntradaSchema.safeParse({ email: "ti@pref.local", senha: "" }).success).toBe(false);
  });

  it("código: pede o nome da máquina e recusa versão com caractere estranho", () => {
    const base = { desafio: "x".repeat(40), codigo: "123456", maquina: "NOTE-TI-01" };
    expect(CodigoSchema.safeParse(base).success).toBe(true);
    expect(CodigoSchema.safeParse({ ...base, sistema: "windows", versao: "1.0.0-beta+2" }).success).toBe(true);
    expect(CodigoSchema.safeParse({ ...base, maquina: "  " }).success).toBe(false);
    expect(CodigoSchema.safeParse({ ...base, versao: "1.0<script>" }).success).toBe(false);
    expect(CodigoSchema.safeParse({ ...base, sistema: "android" }).success).toBe(false);
  });

  it("comando: origem padrão é 'digitado'; data no futuro é recusada", () => {
    const r = ComandoSchema.parse(comando());
    expect(r.origem).toBe("digitado");
    const amanha = new Date(Date.now() + 86_400_000).toISOString();
    expect(ComandoSchema.safeParse(comando({ executadoEm: amanha })).success).toBe(false);
    expect(ComandoSchema.safeParse(comando({ executadoEm: "ontem" })).success).toBe(false);
    expect(ComandoSchema.safeParse(comando({ risco: "baixo" })).success).toBe(false);
    expect(ComandoSchema.safeParse(comando({ chave: "switch:cisco-ios:show-vlan" })).success).toBe(true);
    expect(ComandoSchema.safeParse(comando({ chave: "a b" })).success).toBe(false);
  });

  it("lote de comandos: de 1 até o teto", () => {
    expect(LoteDeComandosSchema.safeParse({ comandos: [] }).success).toBe(false);
    const muitos = Array.from({ length: MAX_COMANDOS_POR_LOTE + 1 }, () => comando());
    expect(LoteDeComandosSchema.safeParse({ comandos: muitos }).success).toBe(false);
    expect(LoteDeComandosSchema.safeParse({ comandos: muitos.slice(1) }).success).toBe(true);
  });

  it("backup: recusa configuração acima do teto", () => {
    expect(BackupSchema.safeParse({ bem: 1, conteudo: "hostname SW", capturadoEm: agora() }).success).toBe(true);
    const grande = "a".repeat(TETO_DA_CONFIGURACAO + 1);
    expect(BackupSchema.safeParse({ bem: 1, conteudo: grande, capturadoEm: agora() }).success).toBe(false);
  });

  it("diagnóstico: tipo em minúsculas e situação conhecida; vale a pior situação", () => {
    const d = { bem: 1, tipo: "switch-saude", executadoEm: agora(),
      achados: [{ item: "CPU", valor: "12%", situacao: "ok" }, { item: "Ventoinha", situacao: "atencao" }] };
    expect(DiagnosticoSchema.safeParse(d).success).toBe(true);
    expect(DiagnosticoSchema.safeParse({ ...d, tipo: "Switch Saúde" }).success).toBe(false);
    expect(DiagnosticoSchema.safeParse({ ...d, achados: [{ item: "x", situacao: "grave" }] }).success).toBe(false);
    expect(piorSituacao(d.achados as never)).toBe("atencao");
    expect(piorSituacao([{ situacao: "ok" }, { situacao: "falha" }, { situacao: "atencao" }])).toBe("falha");
    expect(piorSituacao([])).toBe("ok");
  });

  it("o tipo de comando sai da plataforma do perfil", () => {
    expect(tipoPelaPlataforma("linux")).toBe("linux");
    expect(tipoPelaPlataforma("cisco-ios")).toBe("switch");
    expect(tipoPelaPlataforma(null)).toBe("switch");
  });

  it("o erro diz o campo", () => {
    const r = ComandoSchema.safeParse({ ...comando(), bem: -1 });
    expect(r.success).toBe(false);
    if (!r.success) expect(primeiroErro(r.error)).toMatch(/^bem: /);
  });
});

describe("leitura do corpo", () => {
  const pedido = (corpo: string, cabecalhos: Record<string, string> = {}) =>
    new NextRequest("http://localhost/api/v1/rede/comandos", { method: "POST", body: corpo, headers: cabecalhos });

  it("recusa corpo acima do teto antes de interpretar", async () => {
    const r = await lerCorpo(pedido(JSON.stringify({ comandos: [comando()] })), LoteDeComandosSchema, 10);
    expect(r.ok).toBe(false);
    if (!r.ok) expect(r.resposta.status).toBe(413);
  });

  it("recusa JSON quebrado (400) e dado inválido (422)", async () => {
    const quebrado = await lerCorpo(pedido("{"), LoteDeComandosSchema, 1024);
    expect(!quebrado.ok && quebrado.resposta.status).toBe(400);
    const invalido = await lerCorpo(pedido(JSON.stringify({ comandos: [] })), LoteDeComandosSchema, 1024);
    expect(!invalido.ok && invalido.resposta.status).toBe(422);
    if (!invalido.ok) {
      const corpo = await invalido.resposta.json();
      expect(corpo.error.code).toBe("dados-invalidos");
      expect(invalido.resposta.headers.get("cache-control")).toBe("no-store");
    }
  });

  it("aceita o corpo válido", async () => {
    const r = await lerCorpo(pedido(JSON.stringify({ comandos: [comando()] })), LoteDeComandosSchema, 4096);
    expect(r.ok).toBe(true);
  });
});
