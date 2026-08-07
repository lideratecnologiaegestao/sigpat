import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres";
import * as schema from "./schema";

const url = process.env.DATABASE_URL;
if (!url) throw new Error("DATABASE_URL não definido");

// Singleton para não esgotar conexões no HMR de desenvolvimento.
const g = globalThis as unknown as { __sigpat_pg?: ReturnType<typeof postgres> };
const client = g.__sigpat_pg ?? postgres(url, { max: 10 });
if (process.env.NODE_ENV !== "production") g.__sigpat_pg = client;

export const db = drizzle(client, { schema });
export { client, schema };
