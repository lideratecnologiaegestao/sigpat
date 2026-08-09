/**
 * Aplica as funções de auditoria/guard e anexa os triggers a cada tabela de domínio.
 * Rode após as migrations: `npm run db:triggers`.
 */
process.loadEnvFile(".env");

import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import path from "node:path";
import postgres from "postgres";

const __dirname = path.dirname(fileURLToPath(import.meta.url));

// Tabelas de domínio que recebem auditoria + guard de soft-delete.
const DOMAIN_TABLES = [
  "organizations", "users", "roles", "departments", "locations", "companies",
  "categories", "manufacturers", "suppliers", "status_labels", "asset_models",
  "assets", "movements", "checkout_acceptances", "consumables", "stock_movements",
  "licenses", "license_seats", "inventory_sessions", "inventory_counts", "maintenances",
  "depreciations", "custom_fields", "requests", "notifications",
  "vehicles", "vehicle_fuelings", "real_estate", "maintenance_schedules",
  "kits", "kit_items", "asset_tags", "webhooks", "report_templates", "people", "term_templates",
  // RBAC: quem pode o quê é justamente o que uma auditoria precisa reconstruir.
  "permissions", "role_permissions", "user_roles", "sessions",
  "app_settings", "password_resets",
  "accessories", "accessory_checkouts", "components", "component_assets",
  "capture_sessions", "device_tokens", "kit_loans", "kit_loan_photos", "reservas",
  "contas_contabeis", "indices_economicos", "indice_valores", "bem_competencias", "fechamentos",
  "vehicle_trips", "vehicle_tires", "vehicle_insurances", "vehicle_parts", "vehicle_fines", "vehicle_docs",
  "tipos", "role_scopes",
];

/**
 * Logs append-only: já são o próprio registro histórico, então recebem apenas o
 * guard contra DELETE — auditá-los duplicaria cada linha dentro de audit_log.
 */
const APPEND_ONLY_TABLES = ["tag_scans", "webhook_deliveries"];

async function main() {
  const url = process.env.DATABASE_URL!;
  const sql = postgres(url, { max: 1 });

  const fns = readFileSync(path.join(__dirname, "triggers", "001_functions.sql"), "utf8");
  await sql.unsafe(fns);
  console.log("✓ funções e trigger de imutabilidade aplicadas");

  for (const t of DOMAIN_TABLES) {
    await sql.unsafe(`
      DROP TRIGGER IF EXISTS trg_audit ON "${t}";
      CREATE TRIGGER trg_audit
        AFTER INSERT OR UPDATE OR DELETE ON "${t}"
        FOR EACH ROW EXECUTE FUNCTION fn_audit_log_change();
      DROP TRIGGER IF EXISTS trg_guard_delete ON "${t}";
      CREATE TRIGGER trg_guard_delete
        BEFORE DELETE ON "${t}"
        FOR EACH ROW EXECUTE FUNCTION fn_guard_no_hard_delete();
    `);
    console.log(`  ✓ triggers em ${t}`);
  }

  for (const t of APPEND_ONLY_TABLES) {
    await sql.unsafe(`
      DROP TRIGGER IF EXISTS trg_audit ON "${t}";
      DROP TRIGGER IF EXISTS trg_guard_delete ON "${t}";
      CREATE TRIGGER trg_guard_delete
        BEFORE DELETE ON "${t}"
        FOR EACH ROW EXECUTE FUNCTION fn_guard_no_hard_delete();
    `);
    console.log(`  ✓ guard (append-only) em ${t}`);
  }

  // Revoga UPDATE/DELETE do journal para o dono da aplicação (defesa extra).
  await sql.unsafe(`REVOKE UPDATE, DELETE ON audit_log FROM PUBLIC;`);

  await sql.end();
  console.log("✔ auditoria e soft-delete guard prontos.");
}

main().catch((e) => { console.error(e); process.exit(1); });
