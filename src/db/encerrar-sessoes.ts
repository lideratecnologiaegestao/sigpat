/**
 * Encerra sessões e tokens do app SIGPAT Rede em massa — resposta a incidente
 * (V2-CRED-03). Procedimento em docs/security/AUTHENTICATION_HARDENING.md.
 *
 *   npm run db:encerrar-sessoes -- --org=3 --motivo="suspeita de senha vazada"
 *   npm run db:encerrar-sessoes -- --usuario=42 --motivo="..."
 *   npm run db:encerrar-sessoes -- --todas --motivo="..." --confirmo
 *
 * `--todas` pede `--confirmo`: derruba todo mundo de todas as organizações.
 * O motivo vai para o `request_id` da trilha (cada linha revogada passa pelo
 * gatilho de auditoria, como qualquer alteração).
 */
export {}; // sem isto o arquivo não é módulo e o top-level await não compila
process.loadEnvFile(".env");

const { withAudit } = await import("./context");
const { alcanceDosArgumentos, encerrarSessoes } = await import("./revogacao-global");

const args = process.argv.slice(2);
const motivo = args.find((a) => a.startsWith("--motivo="))?.slice("--motivo=".length).trim() ?? "";
if (motivo.length < 5) {
  console.error("ERRO: informe --motivo=\"...\" (o motivo vai para a trilha de auditoria).");
  process.exit(2);
}

try {
  const alcance = alcanceDosArgumentos(args);
  if (alcance.tipo === "todas" && !args.includes("--confirmo")) {
    console.error("ERRO: --todas derruba todas as organizações. Repita com --confirmo.");
    process.exit(2);
  }
  const requestId = `incidente:${motivo}`.slice(0, 64);
  const orgId = alcance.tipo === "organizacao" ? alcance.orgId : null;
  const r = await withAudit({ userId: null, orgId, requestId, ip: "127.0.0.1" }, (tx) => encerrarSessoes(tx, alcance, null));
  console.log(`✔ ${r.sessoes} sessão(ões) e ${r.instalacoes} token(s) do app encerrados (${JSON.stringify(alcance)}).`);
  process.exit(0);
} catch (e) {
  console.error("ERRO:", (e as Error).message);
  process.exit(1);
}
