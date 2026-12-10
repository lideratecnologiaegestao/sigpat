import { and, eq, inArray, isNull } from "drizzle-orm";
import { organizations, permissions, rolePermissions, roles, roleScopes } from "./schema";
import type { Tx } from "./context";

/**
 * Perfis de acesso por setor (PERF-05, docs/21 §3).
 *
 * Cada perfil é um MODELO: o sistema cria o papel com estas permissões e a
 * entidade ajusta pela tela de papéis. Papel que já tem alguma permissão foi
 * montado pela entidade e não é tocado — mexer nele mudaria o acesso de gente
 * que ninguém avisou. "Restaurar o modelo", na tela do papel, é a única forma
 * de reaplicar, e pede confirmação.
 *
 * Fica em `src/db` (e não em `src/modules`) porque roda também nos scripts de
 * banco, onde `server-only` não pode ser importado.
 */

type Permissao = `${string}:${string}`;

export type Perfil = {
  slug: string;
  nome: string;
  descricao: string;
  /**
   * `todas`: o catálogo inteiro (Equipe de TI). `acoes`: estas ações em todos
   * os recursos (Controle interno). Senão, a lista explícita.
   */
  permissoes: "todas" | { acoes: string[] } | Permissao[];
  /** Recortes que o modelo traz. Vazio = sem recorte (organização inteira). */
  recortes?: { somenteLeitura: boolean; descricao: string }[];
};

const de = (recurso: string, ...acoes: string[]): Permissao[] => acoes.map((a) => `${recurso}:${a}` as Permissao);
const gerenciar = (...recursos: string[]) => recursos.flatMap((r) => de(r, "manage"));

export const PERFIS: Perfil[] = [
  {
    slug: "ti", nome: "Equipe de TI",
    descricao: "Administra o sistema inteiro: usuários, papéis, configuração e todos os módulos.",
    permissoes: "todas",
  },
  {
    slug: "gestor", nome: "Gestor de Patrimônio",
    descricao: "Responde pelo patrimônio da organização inteira: bens, movimentação, kits, etiquetas, imóveis e cadastros de apoio.",
    permissoes: [
      ...gerenciar("asset", "movement", "kit", "tag", "real_estate", "location", "category",
        "manufacturer", "supplier", "asset_model", "status"),
      ...de("person", "view", "create", "update"),
      ...de("report", "view", "export"),
      ...de("contabil", "view"),
      ...de("vehicle", "view"), ...de("trip", "view"), ...de("fine", "view"),
    ],
  },
  {
    slug: "operador", nome: "Agente patrimonial setorial",
    descricao: "Vê o patrimônio todo e altera só o do próprio setor — o setor vem do vínculo de cada pessoa.",
    permissoes: [
      ...de("asset", "view", "update", "checkout", "checkin"),
      ...de("kit", "view", "update", "checkout", "checkin"),
      ...de("movement", "view", "create"),
      ...de("person", "view"),
      ...de("report", "view"),
    ],
    // "vê tudo": a escrita vem do setor do vínculo (docs/21 §4.2)
    recortes: [{ somenteLeitura: true, descricao: "Vê a organização inteira; altera o setor do vínculo" }],
  },
  {
    slug: "comissao-inventario", nome: "Comissão de inventário",
    descricao: "Confere e exporta o inventário; não altera cadastro.",
    permissoes: [
      ...de("asset", "view", "audit", "export"),
      ...de("movement", "view", "export"),
      ...de("location", "view", "export"),
      ...de("report", "view", "export"),
    ],
  },
  {
    slug: "gestor-frota", nome: "Gestor de Frota",
    descricao: "Responde pelos veículos, viagens, multas e condutores.",
    permissoes: [
      ...gerenciar("vehicle", "trip", "fine"),
      ...de("person", "view", "create", "update"),
      ...de("report", "view", "export"),
      ...de("location", "view"),
    ],
  },
  {
    slug: "condutor", nome: "Condutor",
    descricao: "Abre e fecha as próprias viagens e lança o abastecimento do veículo que dirige.",
    permissoes: [...de("vehicle", "view"), ...de("trip", "own")],
  },
  {
    slug: "contador", nome: "Contador",
    descricao: "Responde pela contabilidade; consulta e exporta bens, imóveis, frota e movimentação.",
    permissoes: [
      ...gerenciar("contabil"),
      ...["asset", "real_estate", "vehicle", "trip", "fine", "movement"].flatMap((r) => de(r, "view", "export")),
      ...de("report", "view", "export"),
    ],
  },
  {
    slug: "auditor", nome: "Controle interno",
    descricao: "Vê, exporta e confere tudo, inclusive a trilha de auditoria. Não altera nada.",
    permissoes: { acoes: ["view", "export", "audit"] },
  },
  {
    // PERF-09: a conta da TV da portaria. Não é de uma pessoa; só abre a TV.
    slug: "painel-tv", nome: "Tela de painel (TV)",
    descricao: "Conta de uma TV: mostra o painel em rodízio e não abre o resto do sistema. Só números do patrimônio e da frota; não altera nada.",
    permissoes: [...de("asset", "view"), ...de("vehicle", "view")],
  },
  {
    slug: "colaborador", nome: "Colaborador",
    descricao: "Vê o que está com ele, os termos que assinou e as notificações, e abre solicitação.",
    permissoes: [],
  },
];

export const PERFIL_POR_SLUG = new Map(PERFIS.map((p) => [p.slug, p]));

/** As permissões do modelo, resolvidas contra o catálogo atual. */
export function permissoesDoModelo(perfil: Perfil, catalogo: { resource: string; action: string }[]): Set<string> {
  const chaves = catalogo.map((p) => `${p.resource}:${p.action}`);
  if (perfil.permissoes === "todas") return new Set(chaves);
  if (!Array.isArray(perfil.permissoes)) {
    const acoes = perfil.permissoes.acoes;
    return new Set(catalogo.filter((p) => acoes.includes(p.action)).map((p) => `${p.resource}:${p.action}`));
  }
  const existe = new Set(chaves);
  return new Set(perfil.permissoes.filter((p) => existe.has(p)));
}

/**
 * Aplica os modelos numa organização (ou em todas, sem `orgId`):
 *  - cria o papel do perfil que falta, pelo slug — se a entidade apagou o
 *    papel, ele fica apagado;
 *  - completa só os papéis de sistema VAZIOS (nenhuma permissão ativa);
 *  - papel que já tem alguma permissão não é tocado.
 *
 * Devolve o que fez, para o script contar.
 */
export async function aplicarPerfis(tx: Tx, userId: number | null, orgId?: number) {
  const orgs = orgId != null ? [{ id: orgId }]
    : await tx.select({ id: organizations.id }).from(organizations).where(isNull(organizations.deletedAt));
  const catalogo = await tx.select({ id: permissions.id, resource: permissions.resource, action: permissions.action })
    .from(permissions);
  const idDe = new Map(catalogo.map((p) => [`${p.resource}:${p.action}`, p.id]));

  let criados = 0, completados = 0;
  for (const org of orgs) {
    const existentes = await tx.select({ id: roles.id, slug: roles.slug, isSystem: roles.isSystem, deletedAt: roles.deletedAt })
      .from(roles).where(and(eq(roles.organizationId, org.id), inArray(roles.slug, PERFIS.map((p) => p.slug))));

    for (const perfil of PERFIS) {
      const ja = existentes.find((r) => r.slug === perfil.slug);
      if (ja?.deletedAt) continue; // apagado pela entidade: não volta sozinho

      const ids = [...permissoesDoModelo(perfil, catalogo)].map((k) => idDe.get(k)!);
      let roleId: number;
      if (!ja) {
        const [novo] = await tx.insert(roles).values({
          organizationId: org.id, name: perfil.nome, slug: perfil.slug, description: perfil.descricao,
          isSystem: true, createdBy: userId, updatedBy: userId,
        }).returning({ id: roles.id });
        roleId = novo.id;
        criados++;
      } else {
        if (!ja.isSystem) continue; // papel da entidade com o mesmo slug: é dela
        const [tem] = await tx.select({ id: rolePermissions.id }).from(rolePermissions)
          .where(and(eq(rolePermissions.roleId, ja.id), isNull(rolePermissions.deletedAt))).limit(1);
        if (tem) continue; // já montado: não se toca
        // modelo vazio (Colaborador) num papel vazio: já está igual, nada a completar
        if (!ids.length && !perfil.recortes?.length) continue;
        roleId = ja.id;
        completados++;
      }

      for (let i = 0; i < ids.length; i += 500) {
        await tx.insert(rolePermissions)
          .values(ids.slice(i, i + 500).map((permissionId) => ({
            roleId, permissionId, effect: "allow" as const, createdBy: userId, updatedBy: userId,
          })))
          .onConflictDoUpdate({
            target: [rolePermissions.roleId, rolePermissions.permissionId],
            set: { effect: "allow", deletedAt: null, deletedBy: null, updatedAt: new Date(), updatedBy: userId },
          });
      }
      await garantirRecortesDoModelo(tx, org.id, roleId, perfil, userId);
    }
  }
  return { criados, completados };
}

/** Acrescenta os recortes do modelo que faltam (nunca remove os da entidade). */
export async function garantirRecortesDoModelo(tx: Tx, orgId: number, roleId: number, perfil: Perfil, userId: number | null) {
  for (const r of perfil.recortes ?? []) {
    // recorte do modelo é sempre sem dimensão (o "vê tudo")
    const [ja] = await tx.select({ id: roleScopes.id, deletedAt: roleScopes.deletedAt }).from(roleScopes)
      .where(and(
        eq(roleScopes.roleId, roleId),
        isNull(roleScopes.locationId), isNull(roleScopes.departmentId),
        isNull(roleScopes.companyId), isNull(roleScopes.categoryId),
      ));
    if (ja) {
      await tx.update(roleScopes).set({
        somenteLeitura: r.somenteLeitura, descricao: r.descricao,
        deletedAt: null, deletedBy: null, updatedAt: new Date(), updatedBy: userId,
      }).where(eq(roleScopes.id, ja.id));
    } else {
      await tx.insert(roleScopes).values({
        organizationId: orgId, roleId, somenteLeitura: r.somenteLeitura, descricao: r.descricao,
        createdBy: userId, updatedBy: userId,
      });
    }
  }
}

/** Diferença entre o papel e o modelo, para a tela mostrar antes de restaurar. */
export async function diferencaDoModelo(tx: Pick<Tx, "select">, roleId: number, perfil: Perfil) {
  const catalogo = await tx.select({ resource: permissions.resource, action: permissions.action }).from(permissions);
  const modelo = permissoesDoModelo(perfil, catalogo);
  const atuais = await tx.select({ resource: permissions.resource, action: permissions.action, effect: rolePermissions.effect })
    .from(rolePermissions)
    .innerJoin(permissions, eq(permissions.id, rolePermissions.permissionId))
    .where(and(eq(rolePermissions.roleId, roleId), isNull(rolePermissions.deletedAt)));
  const tem = new Set(atuais.filter((a) => a.effect === "allow").map((a) => `${a.resource}:${a.action}`));
  const recusas = atuais.filter((a) => a.effect === "deny").map((a) => `${a.resource}:${a.action}`);
  return {
    faltam: [...modelo].filter((k) => !tem.has(k)).sort(),
    sobram: [...tem].filter((k) => !modelo.has(k)).sort(),
    // uma recusa explícita sai na restauração: o modelo não tem recusa nenhuma
    recusas: recusas.sort(),
  };
}

/**
 * "Restaurar o modelo": deixa as permissões do papel iguais às do modelo
 * (concede o que falta, revoga o que sobra e as recusas) e repõe os recortes do
 * modelo. Os outros recortes do papel ficam — a área é decisão da entidade.
 */
export async function restaurarModelo(tx: Tx, orgId: number, roleId: number, perfil: Perfil, userId: number | null) {
  const catalogo = await tx.select({ id: permissions.id, resource: permissions.resource, action: permissions.action })
    .from(permissions);
  const modelo = permissoesDoModelo(perfil, catalogo);
  const idsModelo = catalogo.filter((p) => modelo.has(`${p.resource}:${p.action}`)).map((p) => p.id);

  const atuais = await tx.select({ id: rolePermissions.id, permissionId: rolePermissions.permissionId, effect: rolePermissions.effect })
    .from(rolePermissions)
    .where(and(eq(rolePermissions.roleId, roleId), isNull(rolePermissions.deletedAt)));
  const revogar = atuais.filter((a) => a.effect === "deny" || !idsModelo.includes(a.permissionId)).map((a) => a.id);
  if (revogar.length) {
    await tx.update(rolePermissions)
      .set({ deletedAt: new Date(), deletedBy: userId, updatedAt: new Date(), updatedBy: userId })
      .where(inArray(rolePermissions.id, revogar));
  }
  for (let i = 0; i < idsModelo.length; i += 500) {
    await tx.insert(rolePermissions)
      .values(idsModelo.slice(i, i + 500).map((permissionId) => ({
        roleId, permissionId, effect: "allow" as const, createdBy: userId, updatedBy: userId,
      })))
      .onConflictDoUpdate({
        target: [rolePermissions.roleId, rolePermissions.permissionId],
        set: { effect: "allow", deletedAt: null, deletedBy: null, updatedAt: new Date(), updatedBy: userId },
      });
  }
  await garantirRecortesDoModelo(tx, orgId, roleId, perfil, userId);
}
