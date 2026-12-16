import {
  locations, departments, categories, manufacturers, suppliers, statusLabels, assetModels,
  depreciations, customFields, webhooks,
} from "@/db/schema";

export type FieldType = "text" | "number" | "textarea" | "color" | "checkbox" | "enum" | "ref";

export type FieldDef = {
  name: string;
  label: string;
  type: FieldType;
  required?: boolean;
  options?: { value: string; label: string }[]; // enum
  /**
   * Domínio do cadastro de tipos. Quando presente, as opções são buscadas
   * no banco em vez de virem daqui — é o que deixa a lista editável.
   */
  dominio?: string;
  ref?: string;                                  // chave do recurso referenciado
  placeholder?: string;
  hint?: string;
  default?: string;
};

export type ResourceDef = {
  key: string;
  label: string;         // plural
  labelSingular: string;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  table: any;            // tabela drizzle (acesso dinâmico por coluna)
  perm: string;          // recurso de permissão (RBAC)
  orderColumn: string;
  listColumns: { key: string; label: string }[];
  fields: FieldDef[];
};

// Estes dois o programa consulta para decidir: a espécie da categoria diz a
// que cadastro ela serve, e o tipo do rótulo diz se o bem pode ser entregue.
// Ficam fixos, mas com nome legível.
const CATEGORY_KINDS: [string, string][] = [
  ["asset", "Bem móvel"], ["consumable", "Consumível"], ["accessory", "Acessório"],
  ["component", "Componente"], ["vehicle", "Veículo"], ["real_estate", "Imóvel"], ["license", "Licença"],
];
const STATUS_TYPES: [string, string][] = [
  ["deployable", "Disponível para entrega"], ["pending", "Pendente"],
  ["archived", "Arquivado"], ["undeployable", "Indisponível"],
];
const opt = (arr: [string, string][]) => arr.map(([value, label]) => ({ value, label }));

export const RESOURCES: Record<string, ResourceDef> = {
  locais: {
    key: "locais", label: "Locais", labelSingular: "Local", table: locations, perm: "location",
    orderColumn: "name",
    listColumns: [{ key: "name", label: "Nome" }, { key: "type", label: "Tipo" }, { key: "code", label: "Código" }],
    fields: [
      { name: "name", label: "Nome", type: "text", required: true },
      { name: "type", label: "Tipo", type: "enum", dominio: "location_type", default: "room" },
      { name: "code", label: "Código", type: "text" },
      { name: "parentId", label: "Local pai", type: "ref", ref: "locais" },
      { name: "address", label: "Endereço", type: "textarea" },
      { name: "notes", label: "Observações", type: "textarea" },
    ],
  },
  departamentos: {
    key: "departamentos", label: "Departamentos", labelSingular: "Departamento", table: departments, perm: "department",
    orderColumn: "name",
    listColumns: [{ key: "name", label: "Nome" }],
    fields: [
      { name: "name", label: "Nome", type: "text", required: true },
      { name: "parentId", label: "Departamento pai", type: "ref", ref: "departamentos" },
    ],
  },
  categorias: {
    key: "categorias", label: "Categorias", labelSingular: "Categoria", table: categories, perm: "category",
    orderColumn: "name",
    listColumns: [{ key: "name", label: "Nome" }, { key: "kind", label: "Tipo" }],
    fields: [
      { name: "name", label: "Nome", type: "text", required: true },
      { name: "kind", label: "Tipo de item", type: "enum", options: opt(CATEGORY_KINDS), default: "asset" },
      { name: "icon", label: "Ícone", type: "text" },
      { name: "requireAcceptance", label: "Exigir termo de responsabilidade na entrega", type: "checkbox" },
      { name: "eulaText", label: "Texto do termo (opcional)", type: "textarea", hint: "Vazio = usa o termo padrão da organização." },
    ],
  },
  fabricantes: {
    key: "fabricantes", label: "Fabricantes", labelSingular: "Fabricante", table: manufacturers, perm: "manufacturer",
    orderColumn: "name",
    listColumns: [{ key: "name", label: "Nome" }, { key: "url", label: "Site" }],
    fields: [
      { name: "name", label: "Nome", type: "text", required: true },
      { name: "url", label: "Site", type: "text" },
      { name: "supportPhone", label: "Telefone de suporte", type: "text" },
      { name: "warrantyUrl", label: "URL de garantia", type: "text" },
    ],
  },
  fornecedores: {
    key: "fornecedores", label: "Fornecedores", labelSingular: "Fornecedor", table: suppliers, perm: "supplier",
    orderColumn: "name",
    listColumns: [{ key: "name", label: "Nome" }, { key: "phone", label: "Telefone" }, { key: "email", label: "E-mail" }],
    fields: [
      { name: "name", label: "Nome", type: "text", required: true },
      { name: "contact", label: "Contato", type: "text" },
      { name: "phone", label: "Telefone", type: "text" },
      { name: "email", label: "E-mail", type: "text" },
      { name: "document", label: "CNPJ/CPF", type: "text" },
      { name: "address", label: "Endereço", type: "textarea" },
    ],
  },
  status: {
    key: "status", label: "Status", labelSingular: "Status", table: statusLabels, perm: "status",
    orderColumn: "name",
    listColumns: [{ key: "name", label: "Nome" }, { key: "type", label: "Tipo" }],
    fields: [
      { name: "name", label: "Nome", type: "text", required: true },
      { name: "type", label: "Tipo", type: "enum", options: opt(STATUS_TYPES), default: "deployable" },
      { name: "color", label: "Cor", type: "color", default: "#16a34a" },
      { name: "showInNav", label: "Mostrar no menu", type: "checkbox" },
      { name: "defaultLabel", label: "Status padrão", type: "checkbox" },
    ],
  },
  modelos: {
    key: "modelos", label: "Modelos", labelSingular: "Modelo", table: assetModels, perm: "asset_model",
    orderColumn: "name",
    listColumns: [{ key: "name", label: "Nome" }, { key: "modelNumber", label: "Nº do modelo" }],
    fields: [
      { name: "name", label: "Nome", type: "text", required: true },
      { name: "modelNumber", label: "Número do modelo", type: "text" },
      { name: "categoryId", label: "Categoria", type: "ref", ref: "categorias" },
      { name: "manufacturerId", label: "Fabricante", type: "ref", ref: "fabricantes" },
      { name: "requiresSerial", label: "Exige número de série", type: "checkbox" },
    ],
  },
  depreciacoes: {
    key: "depreciacoes", label: "Depreciações", labelSingular: "Depreciação", table: depreciations, perm: "asset_model",
    orderColumn: "name",
    listColumns: [{ key: "name", label: "Nome" }, { key: "months", label: "Meses" }, { key: "method", label: "Método" }],
    fields: [
      { name: "name", label: "Nome", type: "text", required: true },
      { name: "months", label: "Meses de vida útil", type: "number", default: "12" },
      { name: "method", label: "Método", type: "enum", options: opt([["straight", "Linear"], ["declining", "Saldo decrescente"]]), default: "straight" },
      { name: "residualPercent", label: "Valor residual (%)", type: "number", default: "0" },
    ],
  },
  campos: {
    key: "campos", label: "Campos personalizados", labelSingular: "Campo", table: customFields, perm: "asset_model",
    orderColumn: "displayOrder",
    listColumns: [{ key: "name", label: "Nome" }, { key: "type", label: "Tipo" }],
    fields: [
      { name: "name", label: "Nome", type: "text", required: true },
      { name: "type", label: "Tipo", type: "enum", options: opt([["text", "Texto"], ["number", "Número"], ["date", "Data"], ["list", "Lista"], ["checkbox", "Sim/não"]]), default: "text" },
      { name: "options", label: "Opções (para lista)", type: "text", hint: "Separe por vírgula: A, B, C" },
      { name: "required", label: "Obrigatório", type: "checkbox" },
      { name: "showInList", label: "Mostrar na listagem", type: "checkbox" },
      { name: "displayOrder", label: "Ordem", type: "number", default: "0" },
    ],
  },
  webhooks: {
    key: "webhooks", label: "Webhooks", labelSingular: "Webhook", table: webhooks, perm: "webhook",
    orderColumn: "name",
    listColumns: [{ key: "name", label: "Nome" }, { key: "url", label: "URL" }],
    fields: [
      { name: "name", label: "Nome", type: "text", required: true },
      { name: "url", label: "URL de destino", type: "text", required: true, placeholder: "https://…" },
      { name: "events", label: "Eventos", type: "text", hint: "Separe por vírgula: asset.checked_out, stock.low" },
      { name: "secret", label: "Segredo (HMAC)", type: "text" },
      { name: "active", label: "Ativo", type: "checkbox" },
    ],
  },
};

export function getResource(key: string): ResourceDef | null {
  return Object.hasOwn(RESOURCES, key) ? RESOURCES[key] : null;
}
