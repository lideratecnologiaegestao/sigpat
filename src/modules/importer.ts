import "server-only";
import { and, eq, isNull } from "drizzle-orm";
import { db } from "@/db";
import { assets, people, consumables, licenses, locations, departments, suppliers, manufacturers, categories } from "@/db/schema";
import { withAudit, type AuditContext } from "@/db/context";
import { createAsset } from "@/modules/assets";

/** Um campo importável: chave interna, rótulo e apelidos aceitos no cabeçalho do CSV. */
type Campo = { chave: string; rotulo: string; apelidos: string[]; obrigatorio?: boolean };

export type TipoImportacao = "ativos" | "pessoas" | "almoxarifado" | "licencas" | "locais" | "departamentos" | "fornecedores" | "fabricantes" | "categorias";

/**
 * O recurso de permissão de cada planilha. Até 16/12/2026 toda importação
 * pedia `asset:create` — quem cadastra bens importava pessoas, com CPF,
 * e-mail e telefone, sem ter `person:create` (SEC-27). O almoxarifado segue a
 * tela dele, que pede `asset:create`.
 */
export const RECURSO_DA_IMPORTACAO: Record<TipoImportacao, string> = {
  ativos: "asset", pessoas: "person", almoxarifado: "asset", licencas: "license",
  locais: "location", departamentos: "department", fornecedores: "supplier",
  fabricantes: "manufacturer", categorias: "category",
};

export const TIPOS: Record<TipoImportacao, { rotulo: string; campos: Campo[] }> = {
  ativos: {
    rotulo: "Ativos",
    campos: [
      { chave: "name", rotulo: "Nome", apelidos: ["nome", "bem", "descricao", "descrição", "item"], obrigatorio: true },
      { chave: "assetTag", rotulo: "Etiqueta", apelidos: ["etiqueta", "tag", "patrimonio", "patrimônio", "tombo", "asset tag"] },
      { chave: "serial", rotulo: "Série", apelidos: ["serie", "série", "numero de serie", "número de série", "serial", "sn"] },
      { chave: "notes", rotulo: "Observações", apelidos: ["observacoes", "observações", "obs", "notas"] },
    ],
  },
  pessoas: {
    rotulo: "Pessoas",
    campos: [
      { chave: "name", rotulo: "Nome", apelidos: ["nome", "nome completo"], obrigatorio: true },
      { chave: "document", rotulo: "Documento", apelidos: ["documento", "cpf", "rg", "doc"] },
      { chave: "email", rotulo: "E-mail", apelidos: ["email", "e-mail"] },
      { chave: "phone", rotulo: "Telefone", apelidos: ["telefone", "fone", "celular", "whatsapp"] },
    ],
  },
  almoxarifado: {
    rotulo: "Almoxarifado (consumíveis)",
    campos: [
      { chave: "name", rotulo: "Item", apelidos: ["nome", "item", "produto", "descricao", "descrição"], obrigatorio: true },
      { chave: "unit", rotulo: "Unidade", apelidos: ["unidade", "un", "medida"] },
      { chave: "qty", rotulo: "Quantidade", apelidos: ["quantidade", "qtd", "qtde", "saldo", "estoque"] },
      { chave: "minQty", rotulo: "Mínimo", apelidos: ["minimo", "mínimo", "estoque minimo", "estoque mínimo"] },
    ],
  },
  licencas: {
    rotulo: "Licenças",
    campos: [
      { chave: "name", rotulo: "Nome", apelidos: ["nome", "licenca", "licença", "software"], obrigatorio: true },
      { chave: "seats", rotulo: "Assentos", apelidos: ["assentos", "seats", "quantidade", "qtd", "licencas", "licenças"] },
      { chave: "productKey", rotulo: "Chave", apelidos: ["chave", "product key", "serial", "key"] },
    ],
  },
  locais: {
    rotulo: "Locais",
    campos: [{ chave: "name", rotulo: "Nome", apelidos: ["nome", "local", "sala", "setor"], obrigatorio: true }],
  },
  departamentos: {
    rotulo: "Departamentos",
    campos: [{ chave: "name", rotulo: "Nome", apelidos: ["nome", "departamento", "setor"], obrigatorio: true }],
  },
  fornecedores: {
    rotulo: "Fornecedores",
    campos: [{ chave: "name", rotulo: "Nome", apelidos: ["nome", "fornecedor", "razao social", "razão social"], obrigatorio: true }],
  },
  fabricantes: {
    rotulo: "Fabricantes",
    campos: [{ chave: "name", rotulo: "Nome", apelidos: ["nome", "fabricante", "marca"], obrigatorio: true }],
  },
  categorias: {
    rotulo: "Categorias",
    campos: [{ chave: "name", rotulo: "Nome", apelidos: ["nome", "categoria", "tipo"], obrigatorio: true }],
  },
};

const normalizar = (s: string) =>
  s.trim().toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^a-z0-9]+/g, " ").trim();

/** Divide uma linha de CSV respeitando aspas e aceitando ; ou , como separador. */
export function separarLinha(linha: string, sep: string): string[] {
  const saida: string[] = [];
  let atual = "", dentroDeAspas = false;
  for (let i = 0; i < linha.length; i++) {
    const c = linha[i];
    if (c === '"') {
      if (dentroDeAspas && linha[i + 1] === '"') { atual += '"'; i++; }
      else dentroDeAspas = !dentroDeAspas;
    } else if (c === sep && !dentroDeAspas) { saida.push(atual); atual = ""; }
    else atual += c;
  }
  saida.push(atual);
  return saida.map((v) => v.trim());
}

/** Descobre o separador pela primeira linha (o ponto-e-vírgula é o padrão do Excel em pt-BR). */
export function detectarSeparador(cabecalho: string): string {
  return (cabecalho.match(/;/g)?.length ?? 0) >= (cabecalho.match(/,/g)?.length ?? 0) ? ";" : ",";
}

/** Casa cada coluna do cabeçalho com um campo do tipo escolhido. */
export function mapearColunas(cabecalho: string[], tipo: TipoImportacao): (string | null)[] {
  const campos = TIPOS[tipo].campos;
  return cabecalho.map((col) => {
    const n = normalizar(col);
    const achado = campos.find((f) => normalizar(f.rotulo) === n || normalizar(f.chave) === n || f.apelidos.some((a) => normalizar(a) === n));
    return achado?.chave ?? null;
  });
}

export type ResultadoImportacao = {
  criados: number; atualizados: number; ignorados: number;
  erros: { linha: number; motivo: string }[];
  mapeamento: { coluna: string; campo: string | null }[];
};

/**
 * Importa um CSV. Quando `atualizar` está ligado, registros já existentes
 * (mesmo nome, ou mesma etiqueta no caso de ativos) são atualizados em vez de ignorados.
 */
export async function importarCsv(
  ctx: AuditContext,
  tipo: TipoImportacao,
  conteudo: string,
  atualizar: boolean,
): Promise<ResultadoImportacao> {
  const linhas = conteudo.split(/\r?\n/).filter((l) => l.trim() && !/^[;,\s]*$/.test(l));
  if (linhas.length < 2) throw new Error("O arquivo precisa ter o cabeçalho e ao menos uma linha de dados.");

  const sep = detectarSeparador(linhas[0]);
  const cabecalho = separarLinha(linhas[0], sep);
  const mapa = mapearColunas(cabecalho, tipo);
  const mapeamento = cabecalho.map((c, i) => ({ coluna: c, campo: mapa[i] }));

  const obrigatorios = TIPOS[tipo].campos.filter((f) => f.obrigatorio);
  for (const f of obrigatorios) {
    if (!mapa.includes(f.chave)) {
      throw new Error(`Não encontrei a coluna obrigatória "${f.rotulo}". Cabeçalho lido: ${cabecalho.join(", ")}`);
    }
  }

  const res: ResultadoImportacao = { criados: 0, atualizados: 0, ignorados: 0, erros: [], mapeamento };

  for (let i = 1; i < linhas.length; i++) {
    const cols = separarLinha(linhas[i], sep);
    const reg: Record<string, string> = {};
    mapa.forEach((campo, idx) => { if (campo) reg[campo] = cols[idx] ?? ""; });

    if (!reg.name) { res.ignorados++; continue; }

    try {
      const r = await gravarLinha(ctx, tipo, reg, atualizar);
      if (r === "criado") res.criados++;
      else if (r === "atualizado") res.atualizados++;
      else res.ignorados++;
    } catch (e) {
      res.erros.push({ linha: i + 1, motivo: (e as Error).message });
    }
  }
  return res;
}

const num = (v: string | undefined) => {
  const n = Number(String(v ?? "").replace(/\./g, "").replace(",", "."));
  return Number.isFinite(n) ? n : 0;
};

async function gravarLinha(
  ctx: AuditContext, tipo: TipoImportacao, reg: Record<string, string>, atualizar: boolean,
): Promise<"criado" | "atualizado" | "ignorado"> {
  const org = ctx.orgId!;
  const trilha = { createdBy: ctx.userId ?? null, updatedBy: ctx.userId ?? null };

  // tabelas que só têm nome seguem o mesmo caminho
  const simples = {
    locais: locations, departamentos: departments, fornecedores: suppliers,
    fabricantes: manufacturers, categorias: categories,
  } as const;

  if (tipo in simples) {
    const tabela = simples[tipo as keyof typeof simples];
    return withAudit(ctx, async (tx) => {
      const [existe] = await tx.select({ id: tabela.id }).from(tabela)
        .where(and(eq(tabela.organizationId, org), eq(tabela.name, reg.name), isNull(tabela.deletedAt)));
      if (existe) {
        if (!atualizar) return "ignorado";
        await tx.update(tabela).set({ updatedAt: new Date(), updatedBy: ctx.userId ?? null }).where(and(eq(tabela.organizationId, org), eq(tabela.id, existe.id)));
        return "atualizado";
      }
      await tx.insert(tabela).values({ organizationId: org, name: reg.name, ...trilha } as never);
      return "criado";
    });
  }

  if (tipo === "ativos") {
    const etiqueta = reg.assetTag?.trim();
    if (etiqueta) {
      const [existe] = await db.select({ id: assets.id }).from(assets)
        .where(and(eq(assets.organizationId, org), eq(assets.assetTag, etiqueta), isNull(assets.deletedAt)));
      if (existe) {
        if (!atualizar) return "ignorado";
        await withAudit(ctx, async (tx) => {
          await tx.update(assets).set({
            name: reg.name, serial: reg.serial || null, notes: reg.notes || null,
            updatedAt: new Date(), updatedBy: ctx.userId ?? null,
          }).where(and(eq(assets.organizationId, org), eq(assets.id, existe.id)));
        });
        return "atualizado";
      }
    }
    // sem etiqueta na planilha, createAsset gera a próxima da organização
    await createAsset(ctx, {
      name: reg.name, assetTag: etiqueta || null,
      serial: reg.serial || null, notes: reg.notes || null,
    });
    return "criado";
  }

  if (tipo === "pessoas") {
    return withAudit(ctx, async (tx) => {
      const [existe] = await tx.select({ id: people.id }).from(people)
        .where(and(eq(people.organizationId, org), eq(people.name, reg.name), isNull(people.deletedAt)));
      if (existe) {
        if (!atualizar) return "ignorado";
        await tx.update(people).set({
          document: reg.document || null, email: reg.email || null, phone: reg.phone || null,
          updatedAt: new Date(), updatedBy: ctx.userId ?? null,
        }).where(and(eq(people.organizationId, org), eq(people.id, existe.id)));
        return "atualizado";
      }
      await tx.insert(people).values({
        organizationId: org, name: reg.name,
        document: reg.document || null, email: reg.email || null, phone: reg.phone || null, ...trilha,
      });
      return "criado";
    });
  }

  if (tipo === "almoxarifado") {
    return withAudit(ctx, async (tx) => {
      const [existe] = await tx.select({ id: consumables.id }).from(consumables)
        .where(and(eq(consumables.organizationId, org), eq(consumables.name, reg.name), isNull(consumables.deletedAt)));
      if (existe) {
        if (!atualizar) return "ignorado";
        await tx.update(consumables).set({
          unit: reg.unit || "un", qty: num(reg.qty), minQty: num(reg.minQty),
          updatedAt: new Date(), updatedBy: ctx.userId ?? null,
        }).where(and(eq(consumables.organizationId, org), eq(consumables.id, existe.id)));
        return "atualizado";
      }
      await tx.insert(consumables).values({
        organizationId: org, name: reg.name, unit: reg.unit || "un",
        qty: num(reg.qty), minQty: num(reg.minQty), ...trilha,
      });
      return "criado";
    });
  }

  // licenças
  return withAudit(ctx, async (tx) => {
    const [existe] = await tx.select({ id: licenses.id }).from(licenses)
      .where(and(eq(licenses.organizationId, org), eq(licenses.name, reg.name), isNull(licenses.deletedAt)));
    if (existe) {
      if (!atualizar) return "ignorado";
      await tx.update(licenses).set({
        productKey: reg.productKey || null, updatedAt: new Date(), updatedBy: ctx.userId ?? null,
      }).where(and(eq(licenses.organizationId, org), eq(licenses.id, existe.id)));
      return "atualizado";
    }
    await tx.insert(licenses).values({
      organizationId: org, name: reg.name,
      seats: Math.min(10_000, Math.max(1, Math.trunc(num(reg.seats) || 1))), productKey: reg.productKey || null, ...trilha,
    });
    return "criado";
  });
}
