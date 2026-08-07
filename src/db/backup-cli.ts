/**
 * Gera um backup pela linha de comando (para agendar no Agendador de Tarefas/cron).
 *   npm run db:backup
 *   npm run db:backup -- --manter=14
 */
process.loadEnvFile(".env");

import { gerarBackup, podarBackups, backupsDir } from "../modules/backup";

async function main() {
  const arg = process.argv.slice(2).find((a) => a.startsWith("--manter="));
  const manter = arg ? Number(arg.split("=")[1]) : 0;

  const { nome, bytes } = await gerarBackup();
  console.log(`✔ backup gerado: ${nome}  (${(bytes / 1048576).toFixed(2)} MB)`);
  console.log(`  pasta: ${backupsDir()}`);

  if (manter > 0) {
    const removidos = await podarBackups(manter);
    if (removidos) console.log(`  ${removidos} backup(s) antigo(s) removido(s), mantendo os ${manter} mais recentes.`);
  }
  process.exit(0);
}

main().catch((e) => { console.error("ERRO:", (e as Error).message); process.exit(1); });
