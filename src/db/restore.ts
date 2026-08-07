/**
 * Restauração de backup. USO:
 *   npm run db:restore -- <arquivo.dump> --confirmar
 *
 * Sobrescreve TODO o banco atual pelo conteúdo do arquivo. Por isso exige
 * --confirmar e não existe equivalente na interface web.
 */
process.loadEnvFile(".env");

import { listarBackups, restaurarBackup } from "../modules/backup";

async function main() {
  const args = process.argv.slice(2);
  const arquivo = args.find((a) => !a.startsWith("--"));
  const confirmado = args.includes("--confirmar");

  if (!arquivo) {
    console.log("Informe o arquivo. Backups disponíveis:\n");
    const lista = await listarBackups();
    if (!lista.length) console.log("  (nenhum backup encontrado em storage/backups)");
    for (const f of lista) {
      console.log(`  ${f.nome}  —  ${(f.bytes / 1048576).toFixed(2)} MB  —  ${f.criadoEm.toLocaleString("pt-BR")}`);
    }
    console.log("\nUso: npm run db:restore -- <arquivo.dump> --confirmar");
    process.exit(1);
  }

  if (!confirmado) {
    console.error("\n⚠  Esta operação SUBSTITUI todo o banco atual pelo conteúdo do backup.");
    console.error(`   Para prosseguir:  npm run db:restore -- ${arquivo} --confirmar\n`);
    process.exit(1);
  }

  console.log(`Restaurando ${arquivo} …`);
  await restaurarBackup(arquivo);
  console.log("✔ Banco restaurado. Rode 'npm run db:triggers' para reaplicar auditoria e proteções.");
  process.exit(0);
}

main().catch((e) => { console.error("ERRO:", (e as Error).message); process.exit(1); });
