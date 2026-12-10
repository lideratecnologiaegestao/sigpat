/**
 * "Quem perderia o quê" (e quem ganharia) com a frente PERF — `docs/21` §9.
 *
 *   npm run -s relatorio:acessos-perf > relatorio.md
 *
 * SÓ LÊ. Roda contra um banco já migrado e ANTES do `db:permissoes`/`db:perfis`
 * da publicação: os ganhos da PERF-05 (papéis de sistema vazios completados
 * pelo modelo) só aparecem enquanto os papéis ainda estão vazios. O caminho
 * certo é uma cópia da produção num Postgres descartável (ver o `docs/21`).
 *
 * O que mede, por pessoa com recorte (quem não tem recorte altera tudo antes e
 * depois e não perde nada):
 *  - PERF-02: os itens que ela enxerga mas deixa de poder alterar (recorte só
 *    de leitura misturado com recorte de escrita);
 *  - PERF-03: as ações que não conferiam a área alcançavam a organização
 *    inteira; agora só a área de escrita;
 *  - PERF-03: importar planilha e numerar todos os pendentes passam a pedir
 *    escopo irrestrito;
 *  - PERF-06: termo de outra pessoa passa a pedir `asset:view` e a área do bem.
 *
 * A saída tem nome e e-mail: é dado pessoal. Não versionar, não anexar em PR.
 */
export {};
process.loadEnvFile(".env");

/*
 * O escopo e o RBAC importam `server-only`, que o Next resolve por dentro e que
 * não existe como pacote fora dele. Aqui ele vira um módulo vazio — o mesmo que
 * os testes fazem (`tests/vazio.ts`).
 */
const { register } = await import("node:module");
register(`data:text/javascript,${encodeURIComponent(
  "export async function resolve(e, c, n) { return e === 'server-only' ? { url: 'data:text/javascript,', shortCircuit: true } : n(e, c); }",
)}`);

const { and, eq, isNull, count } = await import("drizzle-orm");
const { db } = await import("../src/db");
const s = await import("../src/db/schema");
const { escopoDe, escritaDe, escopoDe_ } = await import("../src/modules/escopo");
const { loadPermissions } = await import("../src/lib/rbac");
const { PERFIS, permissoesDoModelo } = await import("../src/db/perfis");

type Escopo = Awaited<ReturnType<typeof escopoDe>>;
type SQLouNada = ReturnType<typeof escopoDe_.assets>;

const ESCRITA = ["manage", "create", "update", "delete", "checkout", "checkin", "audit", "restore"];

/** Recurso de permissão → cadastro com área e a condição do escopo. */
const CADASTROS = [
  { nome: "bens", recursos: ["asset"], tabela: s.assets, org: s.assets.organizationId, del: s.assets.deletedAt, cond: escopoDe_.assets },
  { nome: "conjuntos (kits)", recursos: ["kit"], tabela: s.kits, org: s.kits.organizationId, del: s.kits.deletedAt, cond: escopoDe_.kits },
  { nome: "veículos (cadastro, viagens, multas)", recursos: ["vehicle", "trip", "fine"], tabela: s.vehicles, org: s.vehicles.organizationId, del: s.vehicles.deletedAt, cond: escopoDe_.vehicles },
  { nome: "imóveis", recursos: ["real_estate"], tabela: s.realEstate, org: s.realEstate.organizationId, del: s.realEstate.deletedAt, cond: escopoDe_.realEstate },
] as const;

async function contar(c: (typeof CADASTROS)[number], orgId: number, cond: SQLouNada): Promise<number> {
  const [r] = await db.select({ n: count() }).from(c.tabela)
    .where(and(eq(c.org, orgId), isNull(c.del), cond));
  return Number(r?.n ?? 0);
}

const escreve = (perms: Set<string>, recursos: readonly string[]) =>
  recursos.some((r) => ESCRITA.some((a) => perms.has(`${r}:${a}`)));
const tem = (perms: Set<string>, p: string) => perms.has(p) || perms.has(`${p.split(":")[0]}:manage`);

const linhas: string[] = [];
const out = (l = "") => linhas.push(l);

out("# Quem perderia o quê — frente PERF");
out();
out(`Gerado em ${new Date().toLocaleString("pt-BR", { timeZone: "America/Cuiaba" })} (horário de Cuiabá). Só leitura.`);
out();

const orgs = await db.select({ id: s.organizations.id, nome: s.organizations.name })
  .from(s.organizations).where(isNull(s.organizations.deletedAt));

let totalPessoas = 0;
let comPerda = 0;

for (const org of orgs) {
  const pessoas = await db.select({
    id: s.users.id, nome: s.users.name, email: s.users.email, superAdmin: s.users.isSuperAdmin,
  }).from(s.users)
    .where(and(eq(s.users.organizationId, org.id), isNull(s.users.deletedAt), eq(s.users.activated, true)));
  if (!pessoas.length) continue;

  out(`## ${org.nome}`);
  out();
  const totais = new Map<string, number>();
  for (const c of CADASTROS) totais.set(c.nome, await contar(c, org.id, undefined));
  out(`Cadastros: ${CADASTROS.map((c) => `${totais.get(c.nome)} ${c.nome}`).join(", ")}. Pessoas ativas: ${pessoas.length}.`);
  out();

  const perdas: string[] = [];
  for (const p of pessoas) {
    totalPessoas++;
    if (p.superAdmin) continue;
    const sessao = { userId: p.id, orgId: org.id, isSuperAdmin: false, name: p.nome, email: p.email };
    const escopo: Escopo = await escopoDe(sessao);
    const perms = await loadPermissions(p.id);
    const itens: string[] = [];

    if (!escopo.irrestrito) {
      const escrita = escritaDe(escopo);
      for (const c of CADASTROS) {
        if (!escreve(perms, c.recursos)) continue;
        const total = totais.get(c.nome) ?? 0;
        const le = await contar(c, org.id, c.cond(escopo));
        const altera = escrita.recortes.length ? await contar(c, org.id, c.cond(escrita)) : 0;
        // antes: as ações que conferiam a área usavam o alcance de leitura,
        // salvo quando TODO recorte era de leitura (a regra `exigirEscrita`)
        const antesConferido = escopo.soLeitura ? 0 : le;
        if (antesConferido > altera) {
          itens.push(`${c.nome}: deixa de alterar ${antesConferido - altera} que enxerga (altera ${altera} de ${le}) — PERF-02`);
        }
        if (total > altera) {
          itens.push(`${c.nome}: nas telas que não conferiam a área, alcançava os ${total}; passa a ${altera} — PERF-03`);
        }
      }
      if (tem(perms, "asset:create")) {
        itens.push("deixa de importar planilha e de numerar todos os pendentes (pedem a organização inteira) — PERF-03");
      }
    }
    if (!tem(perms, "asset:view")) {
      itens.push("deixa de abrir termo de outra pessoa pelo número (o próprio continua; a tela Comigo é nova) — PERF-06");
    } else if (!escopo.irrestrito) {
      itens.push("termo de outra pessoa: só de bem da própria área — PERF-06");
    }

    if (itens.length) {
      comPerda++;
      perdas.push(`- **${p.nome}** (${p.email})`);
      for (const i of itens) perdas.push(`  - ${i}`);
    }
  }
  out("### Perdas");
  out();
  if (perdas.length) perdas.forEach((l) => out(l));
  else out("Ninguém perde acesso nesta organização.");
  out();

  // ---------------------------------------------------------------- ganhos
  const catalogo = await db.select({ resource: s.permissions.resource, action: s.permissions.action }).from(s.permissions);
  const papeis = await db.select({ id: s.roles.id, slug: s.roles.slug, nome: s.roles.name, sistema: s.roles.isSystem, apagado: s.roles.deletedAt })
    .from(s.roles).where(eq(s.roles.organizationId, org.id));
  const ganhos: string[] = [];
  const criar: string[] = [];
  for (const perfil of PERFIS) {
    const papel = papeis.find((r) => r.slug === perfil.slug);
    if (!papel) {
      criar.push(perfil.nome);
      continue;
    }
    if (papel.apagado || !papel.sistema) continue;
    const [ativas] = await db.select({ n: count() }).from(s.rolePermissions)
      .where(and(eq(s.rolePermissions.roleId, papel.id), isNull(s.rolePermissions.deletedAt)));
    if (Number(ativas?.n ?? 0) > 0) continue;
    const modelo = [...permissoesDoModelo(perfil, catalogo)].sort();
    if (!modelo.length && !perfil.recortes?.length) continue;
    const membros = await db.select({ nome: s.users.name, email: s.users.email }).from(s.userRoles)
      .innerJoin(s.users, eq(s.users.id, s.userRoles.userId))
      .where(and(eq(s.userRoles.roleId, papel.id), isNull(s.userRoles.deletedAt), isNull(s.users.deletedAt)));
    ganhos.push(`- Papel **${papel.nome}** (vazio hoje) recebe o modelo "${perfil.nome}": ${modelo.length} permissões`
      + `${perfil.recortes?.length ? " e o recorte \"vê tudo, só leitura\"" : ""}.`);
    ganhos.push(`  - Permissões: ${modelo.join(", ") || "nenhuma"}`);
    ganhos.push(`  - Quem ganha: ${membros.length ? membros.map((m) => `${m.nome} (${m.email})`).join("; ") : "ninguém (papel sem membros)"}`);
  }
  out("### Ganhos (PERF-05: papel de sistema vazio completado pelo modelo)");
  out();
  if (ganhos.length) ganhos.forEach((l) => out(l));
  else out("Nenhum papel vazio a completar.");
  out();
  if (criar.length) {
    out(`Papéis novos, criados sem ninguém dentro: ${criar.join(", ")}.`);
    out();
  }
}

out("## Resumo");
out();
out(`${totalPessoas} pessoa(s) ativa(s); ${comPerda} com alguma perda listada acima.`);
out();
out("Sem mudança de acesso, para constar: a frota ganha `trip` e `fine` espelhados do que cada papel");
out("já tinha em `vehicle` (PERF-04, nada é revogado); \"Gerar agora\" em Notificações passa a pedir");
out("`org:manage`; reenviar termo passa a pedir permissão.");

console.log(linhas.join("\n"));
await (await import("../src/db")).client.end();
process.exit(0);

