/**
 * Instala as listas de classificação em todas as organizações.
 * Idempotente — rode sempre que um domínio novo entrar.
 * `npm run db:tipos`
 */
export {}; // sem isto o arquivo não é módulo e o top-level await não compila
process.loadEnvFile(".env");

const { db } = await import("./index");
const s = await import("./schema");
const { withAudit } = await import("./context");
const { semearTipos } = await import("./seed-tipos");
const { isNull } = await import("drizzle-orm");

const ROTULO: Record<string, string> = { church: "igreja", school: "escola", company: "empresa" };

await withAudit({ userId: null, requestId: "seed-tipos", ip: "127.0.0.1" }, async (tx) => {
  const orgs = await tx.select({ id: s.organizations.id, name: s.organizations.name, type: s.organizations.type })
    .from(s.organizations).where(isNull(s.organizations.deletedAt));

  for (const o of orgs) {
    const r = await semearTipos(tx, o.id, null, o.type);
    console.log(`  ✓ ${o.name} (${ROTULO[o.type] ?? o.type}): ${r.criados} tipo(s) instalado(s)`
      + `${r.sugeridos ? `, ${r.sugeridos} sugerido(s) para ${ROTULO[o.type] ?? o.type}` : ""}`
      + ` em ${r.dominios} lista(s)`);
  }
});
console.log("✔ listas de classificação prontas.");
process.exit(0);
