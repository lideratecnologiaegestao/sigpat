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

  const { instalarLogSemParametros } = await import("@/lib/log-sem-parametros");
  instalarLogSemParametros();
}

/**
 * Exceção que escapou de uma tela, ação ou rota. O Next já a escreve no log
 * (sem os parâmetros de consulta, pelo filtro acima); aqui ela só conta para
 * o alerta de erros recorrentes (V2-AUD-02).
 */
export async function onRequestError() {
  if (process.env.NEXT_RUNTIME !== "nodejs") return;
  try {
    const { contarErro } = await import("@/lib/contadores-de-seguranca");
    await contarErro();
  } catch { /* contar não pode virar outro erro */ }
}
