/**
 * Aplica as funções de auditoria/guard e anexa os triggers a cada tabela de domínio.
 * Rode após as migrations: `npm run db:triggers`.
 *
 * A rotina também é exportada: os testes de integração precisam dos mesmos
 * gatilhos no esquema deles, senão estariam exercitando um banco sem as
 * garantias que o sistema promete.
 */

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
  // FR-02: como o técnico chega ao equipamento (nunca a senha)
  "net_profiles",
  // FR-04/FR-06: Manual de TI — comandos, guias e roteiros (do sistema e da organização)
  "kb_commands",
  "kb_guides",
  "kb_scenarios",
  // FR-07: cada computador com o app SIGPAT Rede (token por instalação, revogável)
  "net_installations",
  // SEC-48: tokens da API v1 por organização (escopo, validade, revogação)
  "api_tokens",
];

/**
 * Colunas de CREDENCIAL, por tabela, que a trilha guarda como "[sigiloso]"
 * (SEC-40). Só o que abre porta: senha, semente do 2FA, hash de token,
 * segredo de assinatura. Coluna nova desse tipo entra aqui — e o teste
 * `tests/integracao/sigilo-na-trilha.test.ts` confere que não vaza.
 */
export const COLUNAS_SIGILOSAS: Record<string, string[]> = {
  users: ["password_hash", "two_factor_secret", "two_factor_backup_codes"],
  device_tokens: ["token_hash"],
  password_resets: ["token_hash"],
  capture_sessions: ["token"],
  net_installations: ["token_hash"],
  webhooks: ["secret"],
  api_tokens: ["token_hash"],
};

/** Os argumentos do gatilho: nomes fixos do código, nunca entrada de usuário. */
function argumentos(tabela: string): string {
  const cols = COLUNAS_SIGILOSAS[tabela] ?? [];
  for (const c of cols) if (!/^[a-z_]+$/.test(c)) throw new Error(`coluna sigilosa inválida: ${c}`);
  return cols.map((c) => `'${c}'`).join(", ");
}

/**
 * Logs append-only: recebem o guard contra DELETE e a auditoria do INSERT.
 * Até 09/12/2026 ficavam fora da auditoria para não duplicar cada linha na
 * audit_log; com a trilha num banco separado (docs/20) e a decisão de auditar
 * tudo, passam a entrar.
 */
const APPEND_ONLY_TABLES = [
  "tag_scans", "webhook_deliveries", "login_failures", "kb_reviews",
  // FR-07: o que o app SIGPAT Rede devolve — comandos, cópias de configuração e diagnósticos
  "net_commands", "net_config_backups", "net_diagnostics",
];

export async function aplicarTriggers(url: string, { silencioso = false } = {}) {
  const registrar = (m: string) => { if (!silencioso) console.log(m); };
  const sql = postgres(url, { max: 1, ...(silencioso ? { onnotice: () => {} } : {}) });

  const fns = readFileSync(path.join(__dirname, "triggers", "001_functions.sql"), "utf8");
  await sql.unsafe(fns);
  registrar("✓ funções e trigger de imutabilidade aplicadas");

  for (const t of DOMAIN_TABLES) {
    await sql.unsafe(`
      DROP TRIGGER IF EXISTS trg_audit ON "${t}";
      CREATE TRIGGER trg_audit
        AFTER INSERT OR UPDATE OR DELETE ON "${t}"
        FOR EACH ROW EXECUTE FUNCTION fn_audit_log_change(${argumentos(t)});
      DROP TRIGGER IF EXISTS trg_guard_delete ON "${t}";
      CREATE TRIGGER trg_guard_delete
        BEFORE DELETE ON "${t}"
        FOR EACH ROW EXECUTE FUNCTION fn_guard_no_hard_delete();
    `);
    registrar(`  ✓ triggers em ${t}`);
  }

  // Somente inclusão também é auditada, no INSERT: "tudo fica guardado para
  // sempre e tudo vai para a auditoria" (decisão de 09/12/2026, docs/20).
  for (const t of APPEND_ONLY_TABLES) {
    await sql.unsafe(`
      DROP TRIGGER IF EXISTS trg_audit ON "${t}";
      CREATE TRIGGER trg_audit
        AFTER INSERT ON "${t}"
        FOR EACH ROW EXECUTE FUNCTION fn_audit_log_change(${argumentos(t)});
      DROP TRIGGER IF EXISTS trg_guard_delete ON "${t}";
      CREATE TRIGGER trg_guard_delete
        BEFORE DELETE ON "${t}"
        FOR EACH ROW EXECUTE FUNCTION fn_guard_no_hard_delete();
    `);
    registrar(`  ✓ auditoria do INSERT + guard (append-only) em ${t}`);
  }

  // Revoga UPDATE/DELETE do journal (defesa extra). Desde a AUD-05 a audit_log
  // pode já ter sido copiada e renomeada (audit_log_ate_AAAAMMDD).
  await sql.unsafe(`DO $$ BEGIN
    IF to_regclass('audit_log') IS NOT NULL THEN REVOKE UPDATE, DELETE ON audit_log FROM PUBLIC; END IF;
  END $$;`);

  await sql.end();
  registrar("✔ auditoria e soft-delete guard prontos.");
}

/** Execução por linha de comando: `npm run db:triggers`. */
async function main() {
  process.loadEnvFile(".env");
  await aplicarTriggers(process.env.DATABASE_URL!);
}

// `import.meta.url` só bate com o argumento quando o arquivo foi chamado
// direto — importado pelos testes, o main não roda.
const chamadoDireto = process.argv[1] && import.meta.url.endsWith(path.basename(process.argv[1]));
if (chamadoDireto) main().catch((e) => { console.error(e); process.exit(1); });
