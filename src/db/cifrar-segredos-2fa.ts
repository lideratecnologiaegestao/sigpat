/**
 * Cifra as sementes do aplicativo autenticador que ainda estão em texto puro
 * (SEC-40). Idempotente: só toca o que não tem o prefixo `v1:`, então roda a
 * cada publicação sem efeito depois da primeira. `npm run db:cifrar-2fa`
 *
 * Cada linha alterada passa pela auditoria normal (o gatilho grava a mudança,
 * com a coluna mascarada) e leva `request_id = sec-40:cifra` — é uma mudança
 * real, feita pelo sistema, e assim fica registrada.
 *
 * Antes de gravar, confere a volta (decifrar o que acabou de cifrar): se a
 * chave estiver errada ou faltar, NADA é gravado e o script falha — ninguém
 * perde o acesso por causa de uma publicação.
 */
export {}; // sem isto o arquivo não é módulo e o top-level await não compila
process.loadEnvFile(".env");

const { and, eq, isNotNull, not, like } = await import("drizzle-orm");
const { db } = await import("./index");
const { users } = await import("./schema");
const { withAudit } = await import("./context");
const { cifrar, decifrar, contextoTotp } = await import("../lib/cifra-segredo");

const pendentes = await db.select({ id: users.id, orgId: users.organizationId, segredo: users.twoFactorSecret })
  .from(users)
  .where(and(isNotNull(users.twoFactorSecret), not(like(users.twoFactorSecret, "v1:%"))));

let cifrados = 0;
for (const u of pendentes) {
  const claro = u.segredo!;
  const cifrado = cifrar(claro, contextoTotp(u.id));
  if (decifrar(cifrado, contextoTotp(u.id)) !== claro) {
    throw new Error(`A conferência da cifra falhou (usuário ${u.id}); nada foi gravado para ele.`);
  }
  await withAudit({ userId: null, orgId: u.orgId, requestId: "sec-40:cifra", ip: "127.0.0.1" }, async (tx) => {
    // condicional ao valor lido: se a pessoa recadastrou no meio, não sobrescreve
    await tx.update(users).set({ twoFactorSecret: cifrado })
      .where(and(eq(users.id, u.id), eq(users.twoFactorSecret, claro)));
  });
  cifrados++;
}

const restantes = await db.$count(users,
  and(isNotNull(users.twoFactorSecret), not(like(users.twoFactorSecret, "v1:%"))));

console.log(`✔ 2FA: ${cifrados} semente(s) cifrada(s) agora; ${restantes} ainda em texto puro.`);
process.exit(restantes > 0 ? 1 : 0);
