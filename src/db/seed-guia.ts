/**
 * Leva o Manual de TI do repositório (src/conteudo/guia) ao banco: comandos
 * (FR-04/05), guias de aprendizado e roteiros (FR-06).
 * Idempotente: cria as entradas novas, altera as que mudaram e retira as que
 * saíram. Roda a cada publicação. `npm run db:guia`
 */
export {}; // sem isto o arquivo não é módulo e o top-level await não compila
process.loadEnvFile(".env");

const { withAudit } = await import("./context");
const { sincronizarGuia, sincronizarGuias, sincronizarRoteiros } = await import("./guia-sistema");

const ctx = { userId: null, requestId: "seed-guia", ip: "127.0.0.1" };
const r = await withAudit(ctx, async (tx) => ({
  comandos: await sincronizarGuia(tx),
  guias: await sincronizarGuias(tx),
  roteiros: await sincronizarRoteiros(tx),
}));
for (const [nome, c] of Object.entries(r)) {
  console.log(`✔ manual de TI (${nome}): ${c.criadas} nova(s), ${c.alteradas} alterada(s), `
    + `${c.retiradas} retirada(s), ${c.iguais} sem mudança.`);
}
process.exit(0);
