/**
 * Prepara um banco isolado para os testes de integração.
 *
 * Não é o banco de desenvolvimento: as tabelas são criadas num **esquema
 * próprio** (`sigpat_test`), recriado do zero a cada execução. Rodar os testes
 * nunca deve apagar nem sujar os dados de quem está usando o sistema.
 *
 * Se o banco não estiver acessível, a preparação apenas avisa e sai: os testes
 * de unidade continuam rodando e os de integração se declaram pulados.
 */
import { readdir, readFile } from "node:fs/promises";
import { existsSync } from "node:fs";
import { join } from "node:path";
import postgres from "postgres";

const ESQUEMA = "sigpat_test";
const PASTA = "./src/db/migrations";

/** Acrescenta o esquema de teste ao caminho de busca da conexão. */
export function urlDeTeste(base: string): string {
  const u = new URL(base);
  u.searchParams.set("options", `-c search_path=${ESQUEMA}`);
  return u.toString();
}

/**
 * Aplica as migrações no esquema de teste.
 *
 * Não usa o migrador do Drizzle porque as migrações qualificam os tipos como
 * `"public"."audit_action"`: rodá-las como estão tentaria recriar no esquema
 * público os tipos que já existem lá. Tirar a qualificação faz tudo — tabelas e
 * tipos — nascer no esquema de teste, que é justamente o isolamento desejado.
 */
async function migrar(sql: postgres.Sql) {
  const arquivos = (await readdir(PASTA)).filter((f) => f.endsWith(".sql")).sort();
  for (const arquivo of arquivos) {
    const bruto = await readFile(join(PASTA, arquivo), "utf8");
    const comandos = bruto
      .replaceAll('"public".', "")
      .split("--> statement-breakpoint")
      .map((c) => c.trim())
      .filter(Boolean);
    for (const comando of comandos) {
      try {
        await sql.unsafe(comando);
      } catch (e) {
        throw new Error(`${arquivo}: ${(e as Error).message}\n${comando.slice(0, 200)}`);
      }
    }
  }
  return arquivos.length;
}

export default async function preparar() {
  if (existsSync(".env")) process.loadEnvFile(".env");

  const base = process.env.DATABASE_URL;
  if (!base) {
    console.warn("[testes] DATABASE_URL ausente — integrações serão puladas.");
    return;
  }

  const admin = postgres(base, { max: 1, onnotice: () => {} });
  try {
    await admin.unsafe(`drop schema if exists ${ESQUEMA} cascade`);
    await admin.unsafe(`create schema ${ESQUEMA}`);
  } catch (e) {
    console.warn(`[testes] banco indisponível (${(e as Error).message}) — integrações serão puladas.`);
    await admin.end().catch(() => {});
    return;
  }
  await admin.end();

  const url = urlDeTeste(base);
  const sql = postgres(url, { max: 1, onnotice: () => {} });
  try {
    const quantas = await migrar(sql);
    // Sem os gatilhos, o teste exercitaria um banco sem as garantias do
    // sistema: a trilha não gravaria nada e o `delete` passaria.
    const { aplicarTriggers } = await import("../src/db/apply-triggers");
    await aplicarTriggers(url, { silencioso: true });
    console.log(`[testes] esquema ${ESQUEMA} pronto — ${quantas} migrações e gatilhos aplicados.`);
    process.env.SIGPAT_TESTE_BANCO = "1";
  } finally {
    await sql.end();
  }

  process.env.DATABASE_URL = url;
}
