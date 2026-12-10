/**
 * Perfis por setor (PERF-05): cria em cada organização o papel do perfil que
 * falta e completa só os papéis de sistema VAZIOS. Papel que já tem alguma
 * permissão não é tocado. O `db:permissoes` já chama isto ao final.
 *
 * Idempotente. `npm run db:perfis`
 */
export {};
process.loadEnvFile(".env");

const { withAudit } = await import("./context");
const { aplicarPerfis } = await import("./perfis");

const r = await withAudit({ userId: null, requestId: "seed-perfis", ip: "127.0.0.1" },
  (tx) => aplicarPerfis(tx, null));
console.log(`✔ perfis: ${r.criados} papel(éis) criado(s), ${r.completados} completado(s).`);
process.exit(0);
