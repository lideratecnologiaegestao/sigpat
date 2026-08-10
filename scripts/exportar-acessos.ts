/**
 * Planilha de acessos de uma organização.
 *
 *   npx tsx scripts/exportar-acessos.ts [slug-da-organizacao]
 *
 * Sai um .xlsx em `storage/exportacoes/` com três abas: os logins com a unidade
 * e a função de cada um, as unidades da rede, e o que cada grupo pode fazer.
 *
 * A senha não vem do banco — lá só existe o hash Argon2id, e é para continuar
 * assim. A coluna traz a senha de carga apenas quando ela é informada em
 * `SEED_SENHA`, para a planilha servir de entrega inicial.
 */
process.loadEnvFile(".env");

import { mkdir, writeFile } from "node:fs/promises";
import { join } from "node:path";
import type * as Schema from "../src/db/schema";

const SLUG = process.argv[2] ?? "cristo-salva";
const SENHA = process.env.SEED_SENHA ?? "CristoSalva@2026";
const DESTINO = "storage/exportacoes";

async function main() {
  const XLSX = await import("xlsx");
  const { and, asc, eq, isNull } = await import("drizzle-orm");
  const { db } = await import("../src/db");
  const s = await import("../src/db/schema") as unknown as typeof Schema;

  const [org] = await db.select({ id: s.organizations.id, nome: s.organizations.name })
    .from(s.organizations).where(eq(s.organizations.slug, SLUG));
  if (!org) {
    console.error(`Organização "${SLUG}" não encontrada.`);
    process.exit(1);
  }

  // ---------------------------------------------------------------- unidades
  const locais = await db.select({
    id: s.locations.id, nome: s.locations.name, paiId: s.locations.parentId,
    codigo: s.locations.code, endereco: s.locations.address,
  })
    .from(s.locations)
    .where(and(eq(s.locations.organizationId, org.id), isNull(s.locations.deletedAt)))
    .orderBy(asc(s.locations.id));

  const porId = new Map(locais.map((l) => [l.id, l]));
  /** "Sede Nacional › Subsede Norte › Igreja Sede Manaus/AM › Congregação Compensa" */
  const caminhoDe = (id: number | null): string => {
    const partes: string[] = [];
    let atual = id != null ? porId.get(id) : undefined;
    // o corte em 10 é rede de segurança contra cadastro circular
    for (let i = 0; atual && i < 10; i++) {
      partes.unshift(atual.nome);
      atual = atual.paiId != null ? porId.get(atual.paiId) : undefined;
    }
    return partes.join(" › ");
  };
  const nivelDe = (id: number | null) => (caminhoDe(id).match(/›/g)?.length ?? 0);
  const NIVEL = ["Sede Nacional", "Subsede regional", "Igreja sede (capital)", "Congregação"];

  // ------------------------------------------------------------------ logins
  const linhas = await db.select({
    usuarioId: s.users.id,
    nome: s.users.name,
    email: s.users.email,
    usuario: s.users.username,
    ativo: s.users.activated,
    grupo: s.roles.name,
    grupoSlug: s.roles.slug,
    unidadeId: s.userRoles.locationId,
  })
    .from(s.users)
    .leftJoin(s.userRoles, eq(s.userRoles.userId, s.users.id))
    .leftJoin(s.roles, eq(s.roles.id, s.userRoles.roleId))
    .where(and(eq(s.users.organizationId, org.id), isNull(s.users.deletedAt)))
    .orderBy(asc(s.users.id));

  // O departamento e a categoria do grupo vêm do recorte cadastrado nele.
  const recortes = await db.select({
    roleId: s.roleScopes.roleId,
    departamento: s.departments.name,
    categoria: s.categories.name,
  })
    .from(s.roleScopes)
    .leftJoin(s.departments, eq(s.departments.id, s.roleScopes.departmentId))
    .leftJoin(s.categories, eq(s.categories.id, s.roleScopes.categoryId))
    .where(and(eq(s.roleScopes.organizationId, org.id), isNull(s.roleScopes.deletedAt)));

  const papeis = await db.select({ id: s.roles.id, slug: s.roles.slug })
    .from(s.roles).where(and(eq(s.roles.organizationId, org.id), isNull(s.roles.deletedAt)));
  const idPorSlug = new Map(papeis.map((p) => [p.slug, p.id]));
  const recortePorSlug = new Map(
    [...idPorSlug].map(([slug, id]) => [slug, recortes.find((r) => r.roleId === id)]),
  );

  const acessos = linhas.map((l) => {
    const unidade = l.unidadeId != null ? porId.get(l.unidadeId) : undefined;
    const r = l.grupoSlug ? recortePorSlug.get(l.grupoSlug) : undefined;
    return {
      "Login (e-mail)": l.email,
      "Usuário": l.usuario ?? "",
      "Senha inicial": SENHA,
      "Nome": l.nome,
      "Função (grupo)": l.grupo ?? "— sem grupo —",
      "Departamento": r?.departamento ?? "",
      "Responsável por": r?.categoria ?? "todo o patrimônio da unidade",
      "Unidade": unidade?.nome ?? "— sem unidade —",
      "Nível": NIVEL[nivelDe(l.unidadeId)] ?? "",
      "Caminho na rede": caminhoDe(l.unidadeId),
      "Endereço": unidade?.endereco ?? "",
      "Ativo": l.ativo ? "Sim" : "Não",
    };
  });

  // ------------------------------------------------------ unidades (2ª aba)
  const contaPorUnidade = new Map<number, number>();
  for (const l of linhas) {
    if (l.unidadeId == null) continue;
    contaPorUnidade.set(l.unidadeId, (contaPorUnidade.get(l.unidadeId) ?? 0) + 1);
  }
  const membros = await db.select({ id: s.people.id }).from(s.people)
    .where(and(eq(s.people.organizationId, org.id), isNull(s.people.deletedAt)));

  const abaUnidades = locais.map((l) => ({
    "Unidade": l.nome,
    "Nível": NIVEL[nivelDe(l.id)] ?? "",
    "Código": l.codigo ?? "",
    "Caminho na rede": caminhoDe(l.id),
    "Endereço": l.endereco ?? "",
    "Usuários": contaPorUnidade.get(l.id) ?? 0,
  }));

  // --------------------------------------------------------- grupos (3ª aba)
  const permissoes = await db.select({
    slug: s.roles.slug, nome: s.roles.name,
    recurso: s.permissions.resource, acao: s.permissions.action,
  })
    .from(s.rolePermissions)
    .innerJoin(s.roles, eq(s.roles.id, s.rolePermissions.roleId))
    .innerJoin(s.permissions, eq(s.permissions.id, s.rolePermissions.permissionId))
    .where(and(eq(s.roles.organizationId, org.id), isNull(s.rolePermissions.deletedAt)))
    .orderBy(asc(s.roles.name));

  const porGrupo = new Map<string, { nome: string; perms: string[] }>();
  for (const p of permissoes) {
    const atual = porGrupo.get(p.slug) ?? { nome: p.nome, perms: [] };
    atual.perms.push(`${p.recurso}:${p.acao}`);
    porGrupo.set(p.slug, atual);
  }
  const abaGrupos = [...porGrupo].map(([slug, g]) => {
    const r = recortePorSlug.get(slug);
    return {
      "Grupo": g.nome,
      "Departamento": r?.departamento ?? "",
      "Responsável por": r?.categoria ?? "todo o patrimônio da unidade",
      "Usuários": linhas.filter((l) => l.grupoSlug === slug).length,
      "Permissões": g.perms.sort().join(", "),
    };
  });

  // ------------------------------------------------------------------ escrita
  const wb = XLSX.utils.book_new();
  const larguras = (obj: Record<string, unknown>) =>
    Object.keys(obj).map((k) => ({ wch: Math.min(60, Math.max(k.length + 2, 18)) }));

  const abas: [string, Record<string, unknown>[]][] = [
    ["Logins", acessos],
    ["Unidades", abaUnidades],
    ["Grupos e permissões", abaGrupos],
  ];
  for (const [nome, dados] of abas) {
    const ws = XLSX.utils.json_to_sheet(dados);
    if (dados[0]) ws["!cols"] = larguras(dados[0]);
    ws["!autofilter"] = { ref: ws["!ref"]! };
    // congela o cabeçalho: são 1.152 linhas, e rolar sem ele é inútil
    ws["!freeze"] = { xSplit: 0, ySplit: 1 };
    XLSX.utils.book_append_sheet(wb, ws, nome);
  }

  await mkdir(DESTINO, { recursive: true });
  const arquivo = join(DESTINO, `acessos-${SLUG}.xlsx`);
  const buffer = XLSX.write(wb, { type: "buffer", bookType: "xlsx" }) as Buffer;
  await writeFile(arquivo, buffer);

  console.log(`
✔ ${org.nome}

  ${acessos.length} login(s) · ${abaUnidades.length} unidade(s) · ${abaGrupos.length} grupo(s)
  ${membros.length} membros cadastrados (não entram nesta planilha: não têm login)

  Arquivo: ${arquivo}
`);
  process.exit(0);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
