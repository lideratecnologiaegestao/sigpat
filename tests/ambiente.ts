import { existsSync } from "node:fs";

/**
 * Roda antes de cada arquivo de teste — e, o que importa aqui, **antes** de o
 * arquivo ser importado. É a única janela para trocar `DATABASE_URL` antes de
 * `src/db/index.ts` ser avaliado, já que ele monta a conexão na importação.
 */
if (existsSync(".env")) process.loadEnvFile(".env");

if (process.env.DATABASE_URL && !process.env.DATABASE_URL.includes("search_path")) {
  const u = new URL(process.env.DATABASE_URL);
  u.searchParams.set("options", "-c search_path=sigpat_test");
  process.env.DATABASE_URL = u.toString();
}

// Chave fixa: os testes não devem depender do segredo real da instalação.
process.env.AUTH_SECRET ??= "segredo-de-teste-sem-valor-em-producao";
