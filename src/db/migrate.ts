/** Aplica as migrations Drizzle. `npm run db:migrate` */
process.loadEnvFile(".env");

import { drizzle } from "drizzle-orm/postgres-js";
import { migrate } from "drizzle-orm/postgres-js/migrator";
import postgres from "postgres";

async function main() {
  const url = process.env.DATABASE_URL!;
  const sql = postgres(url, { max: 1 });
  const db = drizzle(sql);
  await migrate(db, { migrationsFolder: "./src/db/migrations" });
  await sql.end();
  console.log("✔ migrations aplicadas.");
}

main().catch((e) => { console.error(e); process.exit(1); });
