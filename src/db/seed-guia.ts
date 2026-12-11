/**
 * Leva o guia de consulta do repositório (src/conteudo/guia) ao banco (FR-04).
 * Idempotente: cria as entradas novas, altera as que mudaram e retira as que
 * saíram. Roda a cada publicação. `npm run db:guia`
 */
export {}; // sem isto o arquivo não é módulo e o top-level await não compila
process.loadEnvFile(".env");

const { withAudit } = await import("./context");
const { sincronizarGuia } = await import("./guia-sistema");

const r = await withAudit({ userId: null, requestId: "seed-guia", ip: "127.0.0.1" }, (tx) => sincronizarGuia(tx));
console.log(`✔ guia de consulta: ${r.criadas} nova(s), ${r.alteradas} alterada(s), `
  + `${r.retiradas} retirada(s), ${r.iguais} sem mudança.`);
process.exit(0);
