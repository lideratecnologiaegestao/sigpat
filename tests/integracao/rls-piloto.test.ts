/**
 * §6 RLS — prova de conceito (V2-RLS-01, 17/12/2026). NÃO é migração: a
 * política é criada aqui, no esquema descartável dos testes, e removida no fim.
 *
 * O que se prova, na tabela-piloto `people` (dados pessoais), com um papel
 * comum (sem superusuário e sem BYPASSRLS), como será o da aplicação:
 *  1. com o contexto que o `withAudit` já grava (`app.current_org_id`), a
 *     política isola a organização na leitura e recusa gravar em outra;
 *  2. leitura SEM contexto devolve ZERO linhas, sem erro — o motivo de a RLS
 *     não poder ser ligada antes de toda leitura passar pelo contexto
 *     (docs/security/RLS_MIGRATION_PLAN.md);
 *  3. a plataforma atravessa organizações só com o interruptor explícito.
 *
 * O banco de teste roda como superusuário, que ignora a RLS: por isso cada
 * transação assume o papel comum com `set local role`.
 */
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { sql } from "drizzle-orm";
import { db } from "@/db";
import type { Tx } from "@/db/context";
import { people } from "@/db/schema";
import { criarCenario, type Cenario } from "../fabrica";

const PAPEL = "sigpat_rls_piloto";

const PREPARAR = sql.raw(`
  do $$ begin
    if not exists (select from pg_roles where rolname = '${PAPEL}') then
      create role ${PAPEL} nologin nosuperuser nobypassrls;
    end if;
  end $$;
  grant usage on schema sigpat_test to ${PAPEL};
  grant select, insert, update on all tables in schema sigpat_test to ${PAPEL};
  grant usage on all sequences in schema sigpat_test to ${PAPEL};
  alter table people enable row level security;
  alter table people force row level security;
  create policy people_da_organizacao on people
    using (
      organization_id = nullif(current_setting('app.current_org_id', true), '')::bigint
      or current_setting('app.rls_plataforma', true) = 'on'
    )
    with check (
      organization_id = nullif(current_setting('app.current_org_id', true), '')::bigint
      or current_setting('app.rls_plataforma', true) = 'on'
    );
`);
const DESFAZER = sql.raw(`
  drop policy if exists people_da_organizacao on people;
  alter table people no force row level security;
  alter table people disable row level security;
  revoke all on all tables in schema sigpat_test from ${PAPEL};
  revoke all on all sequences in schema sigpat_test from ${PAPEL};
  revoke usage on schema sigpat_test from ${PAPEL};
`);

/** Transação como a aplicação: papel comum e o contexto que o withAudit grava. */
function comoAplicacao<T>(orgId: number | null, fn: (tx: Tx) => Promise<T>, plataforma = false): Promise<T> {
  return db.transaction(async (tx) => {
    await tx.execute(sql.raw(`set local role ${PAPEL}`));
    await tx.execute(sql`select
      set_config('app.current_org_id', ${orgId == null ? "" : String(orgId)}, true),
      set_config('app.rls_plataforma', ${plataforma ? "on" : "off"}, true)`);
    return fn(tx);
  });
}

describe.skipIf(!process.env.SIGPAT_TESTE_BANCO)("RLS piloto em people (V2-RLS-01)", () => {
  let a: Cenario;
  let b: Cenario;

  beforeAll(async () => {
    a = await criarCenario("RLS A");
    b = await criarCenario("RLS B");
    await db.insert(people).values([
      { organizationId: a.org.id, name: "Pessoa de A" },
      { organizationId: b.org.id, name: "Pessoa de B" },
    ]);
    await db.execute(PREPARAR);
  });

  afterAll(async () => {
    await db.execute(DESFAZER);
  });

  it("com o contexto da organização, só a organização aparece", async () => {
    const linhas = await comoAplicacao(a.org.id, (tx) => tx.select({ org: people.organizationId }).from(people));
    expect(linhas.length).toBeGreaterThan(0);
    expect(linhas.every((p) => p.org === a.org.id)).toBe(true);
  });

  it("gravar pessoa em outra organização é recusado pelo banco (WITH CHECK)", async () => {
    await expect(comoAplicacao(a.org.id, (tx) =>
      tx.insert(people).values({ organizationId: b.org.id, name: "Intrusa" }))).rejects.toThrow();
  });

  it("alterar pessoa de outra organização não alcança a linha", async () => {
    const r = await comoAplicacao(a.org.id, (tx) =>
      tx.update(people).set({ name: "Alterada por A" })
        .where(sql`${people.organizationId} = ${b.org.id}`).returning({ id: people.id }));
    expect(r).toHaveLength(0);
  });

  it("SEM contexto a leitura devolve zero linhas e nenhum erro — o bloqueio para ligar em produção", async () => {
    const r = await comoAplicacao(null, (tx) => tx.select({ id: people.id }).from(people));
    expect(r).toHaveLength(0);
  });

  it("a plataforma atravessa só com o interruptor explícito", async () => {
    const todas = await comoAplicacao(null, (tx) => tx.select({ org: people.organizationId }).from(people), true);
    const orgs = new Set(todas.map((p) => p.org));
    expect(orgs.has(a.org.id) && orgs.has(b.org.id)).toBe(true);
  });
});
