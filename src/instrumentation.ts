/**
 * Conferência na partida do servidor (o Next chama `register` uma vez).
 *
 * A auditoria não é opcional: a trilha mora num banco separado (`docs/20`), e
 * sem `AUDIT_DATABASE_URL` as telas de auditoria, o relatório e o histórico do
 * bem não teriam de onde ler. Melhor não subir, com o motivo no log, do que
 * subir pela metade e só descobrir quando alguém precisar da trilha.
 *
 * Não confere durante o `next build`: a imagem é gerada sem segredos.
 */
export async function register() {
  if (process.env.NEXT_RUNTIME !== "nodejs") return;
  if (process.env.NEXT_PHASE === "phase-production-build") return;

  if (!process.env.AUDIT_DATABASE_URL) {
    console.error(
      "[SIGPAT] AUDIT_DATABASE_URL não definido. O SIGPAT não sobe sem o banco de auditoria " +
      "(docs/20, seção 4.1). Defina a variável no ambiente e reinicie.",
    );
    process.exit(1);
  }
}
