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
import { PASTA_MIGRACOES_AUDITORIA, concederAoPapelDaAplicacao } from "../src/db/auditoria/migrate";

const ESQUEMA = "sigpat_test";
const PASTA = "./src/db/migrations";
/** Papel de teste com os mesmos privilégios do papel da aplicação no banco de auditoria. */
const PAPEL_APP_AUDITORIA = "sigpat_aud_teste_app";
const SENHA_PAPEL_APP_AUDITORIA = "teste-sem-valor";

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
async function migrar(sql: postgres.Sql, pasta = PASTA) {
  const arquivos = (await readdir(pasta)).filter((f) => f.endsWith(".sql")).sort();
  for (const arquivo of arquivos) {
    const bruto = await readFile(join(pasta, arquivo), "utf8");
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

  await prepararAuditoria(base);
}

/**
 * Prepara o **banco de auditoria** dos testes (`docs/20`): o banco
 * `<banco principal>_auditoria` no mesmo servidor, criado se faltar, com o
 * esquema `sigpat_test` recriado do zero, como no banco principal.
 *
 * Cria também um papel com os privilégios do papel da aplicação (só INSERT e
 * SELECT), para os testes provarem que ele não altera a trilha. Criar papel
 * exige CREATEROLE: sem isso, esses testes se declaram pulados e o resto roda.
 *
 * As URLs vão em variáveis próprias (`SIGPAT_TESTE_AUDITORIA_*`); o
 * `tests/ambiente.ts` as aplica por cima do `.env`, para um teste nunca gravar
 * no banco de auditoria de verdade de quem está rodando.
 */
async function prepararAuditoria(base: string) {
  const principal = new URL(base);
  const banco = `${decodeURIComponent(principal.pathname.slice(1))}_auditoria`;
  const urlBanco = new URL(base);
  urlBanco.pathname = `/${banco}`;
  urlBanco.searchParams.delete("options");

  const admin = postgres(base, { max: 1, onnotice: () => {} });
  try {
    const existe = await admin`select 1 from pg_database where datname = ${banco}`;
    if (!existe.length) await admin.unsafe(`create database "${banco}"`);
  } catch (e) {
    console.warn(`[testes] banco de auditoria indisponível (${(e as Error).message}) — testes da auditoria serão pulados.`);
    return;
  } finally {
    await admin.end().catch(() => {});
  }

  const dono = postgres(urlBanco.toString(), { max: 1, onnotice: () => {} });
  try {
    await dono.unsafe(`drop schema if exists ${ESQUEMA} cascade`);
    await dono.unsafe(`create schema ${ESQUEMA}`);
  } finally {
    await dono.end();
  }

  const urlDono = urlDeTeste(urlBanco.toString());
  const sql = postgres(urlDono, { max: 1, onnotice: () => {} });
  let urlApp: string | undefined;
  try {
    const quantas = await migrar(sql, PASTA_MIGRACOES_AUDITORIA);
    try {
      await sql.unsafe(`
        DO $$ BEGIN
          IF NOT EXISTS (SELECT FROM pg_roles WHERE rolname = '${PAPEL_APP_AUDITORIA}') THEN
            CREATE ROLE ${PAPEL_APP_AUDITORIA} LOGIN PASSWORD '${SENHA_PAPEL_APP_AUDITORIA}';
          END IF;
        END $$;`);
      await sql.unsafe(`GRANT CONNECT ON DATABASE "${banco}" TO ${PAPEL_APP_AUDITORIA}`);
      await concederAoPapelDaAplicacao(sql, PAPEL_APP_AUDITORIA, ESQUEMA);
      const u = new URL(urlDono);
      u.username = PAPEL_APP_AUDITORIA;
      u.password = SENHA_PAPEL_APP_AUDITORIA;
      urlApp = u.toString();
    } catch (e) {
      console.warn(`[testes] sem papel de aplicação na auditoria (${(e as Error).message}) — testes de privilégio pulados.`);
    }
    console.log(`[testes] auditoria ${banco}/${ESQUEMA} pronta — ${quantas} migrações${urlApp ? ", papel da aplicação criado" : ""}.`);
  } finally {
    await sql.end();
  }

  process.env.SIGPAT_TESTE_AUDITORIA = "1";
  process.env.SIGPAT_TESTE_AUDITORIA_DONO_URL = urlDono;
  process.env.SIGPAT_TESTE_AUDITORIA_URL = urlApp ?? urlDono;
  if (urlApp) process.env.SIGPAT_TESTE_AUDITORIA_PAPEL = "1";
}
