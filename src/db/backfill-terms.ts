/**
 * Backfill: cria um "Termo padrão" para cada organização que ainda não possui
 * nenhum termo cadastrado. Usa o texto legado (settings.termText) se houver,
 * senão o termo padrão do sistema. Idempotente — rode quantas vezes quiser.
 *
 *   npm run db:backfill-terms
 */
export {};
process.loadEnvFile(".env");

const { db } = await import("./index");
const s = await import("./schema");
const { and, eq, isNull } = await import("drizzle-orm");
const { DEFAULT_TERM } = await import("../lib/term");

async function main() {
  const orgs = await db.select({ id: s.organizations.id, settings: s.organizations.settings })
    .from(s.organizations).where(isNull(s.organizations.deletedAt));

  let created = 0, skipped = 0;
  for (const org of orgs) {
    const existing = await db.select({ id: s.termTemplates.id }).from(s.termTemplates)
      .where(and(eq(s.termTemplates.organizationId, org.id), eq(s.termTemplates.isCurrent, true), isNull(s.termTemplates.deletedAt)))
      .limit(1);
    if (existing.length) { skipped++; continue; }

    const legacy = (org.settings as { termText?: string } | null)?.termText;
    const body = legacy && legacy.trim() ? legacy : DEFAULT_TERM;

    await db.insert(s.termTemplates).values({
      organizationId: org.id, key: "termo-padrao", name: "Termo padrão", version: 1, body,
      isCurrent: true, isDefault: true,
    });
    created++;
    console.log(`  ✓ org #${org.id}: "Termo padrão" criado`);
  }
  console.log(`✔ backfill concluído — ${created} criado(s), ${skipped} já tinham termo.`);
}

main().then(() => process.exit(0)).catch((e) => { console.error(e); process.exit(1); });
