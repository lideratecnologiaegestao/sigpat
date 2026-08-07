/**
 * SIGPAT — MCP de Desenvolvimento (esqueleto)
 * Gera código seguindo os padrões do plano: Drizzle + auditoria + soft-delete + RBAC + shadcn + testes.
 * Escreve apenas dentro de PROJECT_ROOT.
 */
import { Server } from "@modelcontextprotocol/sdk/server/index.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import {
  CallToolRequestSchema,
  ListToolsRequestSchema,
} from "@modelcontextprotocol/sdk/types.js";
import { promises as fs } from "node:fs";
import path from "node:path";

const ROOT = path.resolve(process.env.PROJECT_ROOT ?? ".");

/** Impede escrita fora do PROJECT_ROOT. */
function safe(p: string) {
  const abs = path.resolve(ROOT, p);
  if (!abs.startsWith(ROOT)) throw new Error("Caminho fora do PROJECT_ROOT");
  return abs;
}

const TOOLS = [
  { name: "scaffold_entidade", description: "Gera schema Drizzle + migration + service para uma entidade (com trilha + auditoria + soft-delete)",
    inputSchema: { type: "object", properties: { nome: { type: "string" }, campos: { type: "array" }, orgScoped: { type: "boolean" } }, required: ["nome", "campos"] } },
  { name: "scaffold_tela", description: "Gera listagem/ficha/formulário shadcn para uma entidade",
    inputSchema: { type: "object", properties: { entidade: { type: "string" }, telas: { type: "array" } }, required: ["entidade"] } },
  { name: "gerar_migration", description: "Cria migration Drizzle do diff do schema",
    inputSchema: { type: "object", properties: { nome: { type: "string" } }, required: ["nome"] } },
  { name: "aplicar_auditoria", description: "Anexa triggers de auditoria/soft-delete a uma tabela",
    inputSchema: { type: "object", properties: { tabela: { type: "string" } }, required: ["tabela"] } },
  { name: "gerar_permissoes", description: "Cria permissões recurso×ação e adiciona ao RBAC",
    inputSchema: { type: "object", properties: { recurso: { type: "string" } }, required: ["recurso"] } },
  { name: "gerar_seed", description: "Cria dados de exemplo",
    inputSchema: { type: "object", properties: { entidade: { type: "string" }, quantidade: { type: "number" } }, required: ["entidade"] } },
  { name: "gerar_teste", description: "Cria testes Vitest/Playwright de um fluxo",
    inputSchema: { type: "object", properties: { entidade: { type: "string" }, fluxo: { type: "string" } }, required: ["entidade", "fluxo"] } },
  { name: "checar_padroes", description: "Lint arquitetural: trilha, soft-delete, RBAC, i18n",
    inputSchema: { type: "object", properties: { caminho: { type: "string" } }, required: ["caminho"] } },
] as const;

const server = new Server({ name: "sigpat-dev", version: "0.1.0" }, { capabilities: { tools: {} } });

server.setRequestHandler(ListToolsRequestSchema, async () => ({ tools: TOOLS as any }));

server.setRequestHandler(CallToolRequestSchema, async (req) => {
  const { name, arguments: args = {} } = req.params;
  // TODO (Fase 1): implementar geradores reais usando os templates de src/db/schema, modules, components.
  // Este esqueleto registra a intenção e valida o sandbox de escrita.
  const plano = {
    ferramenta: name,
    args,
    observacao: "Scaffold planejado — gerar arquivos dentro de PROJECT_ROOT seguindo docs/02 e docs/04.",
    root: ROOT,
  };
  // Exemplo de escrita segura (desabilitado até implementação):
  // await fs.writeFile(safe(`src/db/schema/${(args as any).nome}.ts`), template, "utf8");
  void fs; void safe;
  return { content: [{ type: "text", text: JSON.stringify(plano, null, 2) }] };
});

const transport = new StdioServerTransport();
await server.connect(transport);
console.error(`SIGPAT MCP dev pronto (stdio). ROOT=${ROOT}`);
