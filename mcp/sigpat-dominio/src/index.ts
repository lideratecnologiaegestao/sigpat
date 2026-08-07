/**
 * SIGPAT — MCP de Domínio (esqueleto)
 * Expõe o patrimônio como ferramentas de IA. Escrita SEMPRE via API oficial (RBAC + auditoria).
 *
 * Este é um scaffold do plano: implementar os TODOs na Fase 4.
 */
import { Server } from "@modelcontextprotocol/sdk/server/index.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import {
  CallToolRequestSchema,
  ListToolsRequestSchema,
} from "@modelcontextprotocol/sdk/types.js";
import { z } from "zod";

const API_URL = process.env.SIGPAT_API_URL ?? "http://localhost:3000";
const API_TOKEN = process.env.SIGPAT_API_TOKEN ?? "";

async function api(path: string, init?: RequestInit) {
  const res = await fetch(`${API_URL}/api/v1${path}`, {
    ...init,
    headers: {
      "Authorization": `Bearer ${API_TOKEN}`,
      "Content-Type": "application/json",
      ...(init?.headers ?? {}),
    },
  });
  if (!res.ok) throw new Error(`SIGPAT API ${res.status}: ${await res.text()}`);
  return res.json();
}

// ---- Definição das ferramentas ----
const TOOLS = [
  { name: "buscar_item", description: "Localiza item por nome/tag/serial/código",
    inputSchema: { type: "object", properties: { query: { type: "string" }, tipo: { type: "string" } }, required: ["query"] } },
  { name: "onde_esta", description: "Local e responsável atual de um item",
    inputSchema: { type: "object", properties: { code: { type: "string" }, itemId: { type: "number" } } } },
  { name: "listar_ativos", description: "Lista ativos com filtros",
    inputSchema: { type: "object", properties: { filtros: { type: "object" }, page: { type: "number" } } } },
  { name: "historico_item", description: "Trilha/auditoria de um item",
    inputSchema: { type: "object", properties: { itemId: { type: "number" }, tipo: { type: "string" } }, required: ["itemId", "tipo"] } },
  { name: "checkout_item", description: "Entrega item (RBAC + termo)",
    inputSchema: { type: "object", properties: { itemId: { type: "number" }, destino: { type: "object" } }, required: ["itemId", "destino"] } },
  { name: "checkin_item", description: "Devolve item",
    inputSchema: { type: "object", properties: { itemId: { type: "number" }, localRetorno: { type: "number" }, nota: { type: "string" } }, required: ["itemId"] } },
  { name: "estoque_baixo", description: "Consumíveis abaixo do mínimo",
    inputSchema: { type: "object", properties: { organizationId: { type: "number" } } } },
  { name: "garantias_vencendo", description: "Itens com garantia a vencer em N dias",
    inputSchema: { type: "object", properties: { dias: { type: "number" } }, required: ["dias"] } },
  { name: "manutencoes_devidas", description: "Preventivas/documentos vencendo",
    inputSchema: { type: "object", properties: { dias: { type: "number" } }, required: ["dias"] } },
  { name: "gerar_inventario", description: "Lista esperada de um local/categoria",
    inputSchema: { type: "object", properties: { escopo: { type: "object" } }, required: ["escopo"] } },
  { name: "relatorio", description: "Executa relatório do catálogo",
    inputSchema: { type: "object", properties: { chave: { type: "string" }, filtros: { type: "object" }, formato: { type: "string" } }, required: ["chave"] } },
  { name: "resumo_organizacao", description: "KPIs de uma organização",
    inputSchema: { type: "object", properties: { organizationId: { type: "number" } }, required: ["organizationId"] } },
] as const;

const server = new Server(
  { name: "sigpat-dominio", version: "0.1.0" },
  { capabilities: { tools: {} } }
);

server.setRequestHandler(ListToolsRequestSchema, async () => ({ tools: TOOLS as any }));

server.setRequestHandler(CallToolRequestSchema, async (req) => {
  const { name, arguments: args = {} } = req.params;
  let result: unknown;
  switch (name) {
    case "buscar_item":       result = await api(`/assets?q=${encodeURIComponent((args as any).query ?? "")}`); break;
    case "onde_esta":         result = await api(`/tags/${encodeURIComponent((args as any).code ?? (args as any).query ?? "")}/resolve`); break;
    case "listar_ativos":     result = await api(`/assets?${new URLSearchParams((args as any).filtros ?? {})}`); break;
    case "estoque_baixo":     result = await api(`/reports/estoque-baixo`); break;
    case "garantias_vencendo":result = await api(`/summary`); break;
    case "manutencoes_devidas":result = await api(`/reports/manutencoes`); break;
    case "relatorio":         result = await api(`/reports/${(args as any).chave}`); break;
    case "resumo_organizacao":result = await api(`/summary`); break;
    default: throw new Error(`Ferramenta desconhecida: ${name}`);
  }
  return { content: [{ type: "text", text: JSON.stringify(result, null, 2) }] };
});

const transport = new StdioServerTransport();
await server.connect(transport);
console.error("SIGPAT MCP domínio pronto (stdio).");
