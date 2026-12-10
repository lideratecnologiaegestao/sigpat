/**
 * Processo de envio da fila ao banco de auditoria (`docs/20`, seção 4.3).
 *
 *   npm run auditoria:envio              # contínuo: a cada 2 s esvazia a fila
 *   npm run auditoria:envio -- --uma-vez # esvazia a fila uma vez e sai
 *
 * Em produção roda como um serviço a mais no docker-compose, com a mesma
 * imagem (AUD-05). Com o banco de auditoria fora do ar, a fila só cresce: o
 * envio espera cada vez mais (até 60 s) e retoma sozinho quando ele volta.
 */
import { existsSync } from "node:fs";

if (existsSync(".env")) process.loadEnvFile(".env");

const INTERVALO_MS = 2_000;
const ESPERA_MAXIMA_MS = 60_000;

const dormir = (ms: number) => new Promise((r) => setTimeout(r, ms));
const agora = () => new Date().toISOString();

async function main() {
  // Importação tardia: o `.env` precisa estar carregado antes de `src/db`
  // montar as conexões.
  const { esvaziarFila, estadoDaFila } = await import("./envio");
  const { fecharAuditoria, urlAuditoria } = await import("./index");
  const { client } = await import("../index");
  urlAuditoria(); // falha cedo e com mensagem clara se a variável faltar

  const umaVez = process.argv.includes("--uma-vez");
  let parar = false;
  process.on("SIGTERM", () => { parar = true; });
  process.on("SIGINT", () => { parar = true; });

  let espera = INTERVALO_MS;
  try {
    do {
      try {
        const enviados = await esvaziarFila();
        if (enviados) console.log(`${agora()} auditoria: ${enviados} registro(s) enviados`);
        espera = INTERVALO_MS;
      } catch (e) {
        if (umaVez) throw e;
        const fila = await estadoDaFila().catch(() => null);
        console.error(`${agora()} auditoria: envio falhou (${(e as Error).message})`
          + (fila ? `; fila com ${fila.itens} item(ns), o mais antigo há ${fila.atrasoSegundos} s` : "")
          + `; nova tentativa em ${Math.round(espera / 1000)} s`);
        espera = Math.min(espera * 2, ESPERA_MAXIMA_MS);
      }
      if (!umaVez && !parar) await dormir(espera);
    } while (!umaVez && !parar);
  } finally {
    await fecharAuditoria().catch(() => {});
    await client.end().catch(() => {});
  }
}

main().catch((e) => { console.error(e); process.exit(1); });
