import { pgTable, varchar, integer, timestamp } from "drizzle-orm/pg-core";

/**
 * Contadores de tentativa e marcas de uso único da autenticação.
 *
 * Moram no banco, e não na memória do processo, para valer em todas as
 * instâncias e sobreviver a um reinício: o limitador em memória zerava a cada
 * publicação e, com duas réplicas, cada uma contava a sua metade.
 *
 * Duas formas de uso, na mesma tabela:
 *  - **limite** (`login:<ip>`, `2fa:<usuário>`…): `contagem` cresce dentro da
 *    janela; ao vencer `expiraEm`, a próxima tentativa recomeça do 1.
 *  - **uso único** (`desafio:<nonce>`, `totp:<usuário>:<passo>`): a linha
 *    existir e não ter vencido é o que diz "já foi usado".
 *
 * É tabela TÉCNICA, de estado efêmero, como um cache: fica fora dos gatilhos
 * de auditoria de propósito — cada tentativa de entrada já tem a sua trilha em
 * `login_failures`/eventos, e auditar o contador dobraria a trilha a cada
 * tecla. Nenhuma linha é apagada: a chave vencida é reaproveitada.
 * Decisão registrada em docs/security/SECURITY_HARDENING.md.
 */
export const authLimites = pgTable("auth_limites", {
  chave: varchar("chave", { length: 200 }).primaryKey(),
  contagem: integer("contagem").notNull().default(0),
  expiraEm: timestamp("expira_em", { withTimezone: true }).notNull(),
});
