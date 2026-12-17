/**
 * Cifra as sementes do aplicativo autenticador que ainda estão em texto puro
 * (SEC-40) e RECIFRA as que estão numa versão de chave que não é a atual
 * (V2-CRED-02, rotação da `SEGREDO_2FA_CHAVE`). Idempotente: só toca o que
 * não está na versão atual, então roda a cada publicação sem efeito depois da
 * primeira. `npm run db:cifrar-2fa`
 *
 * Cada linha alterada passa pela auditoria normal (o gatilho grava a mudança,
 * com a coluna mascarada) e leva `request_id = segredo-2fa:v<N>` — é uma
 * mudança real, feita pelo sistema, e assim fica registrada.
 *
 * Antes de gravar, confere a volta (decifrar o que acabou de cifrar): se a
 * chave estiver errada ou faltar, NADA é gravado e o script falha — ninguém
 * perde o acesso por causa de uma publicação. Na rotação, a chave anterior
 * precisa estar em `SEGREDO_2FA_CHAVE_V<N>` até este script terminar.
 */
export {}; // sem isto o arquivo não é módulo e o top-level await não compila
process.loadEnvFile(".env");

const { and, eq, isNotNull } = await import("drizzle-orm");
const { db } = await import("./index");
const { users } = await import("./schema");
const { withAudit } = await import("./context");
const { cifrar, decifrar, contextoTotp, precisaRecifrar, versaoAtual } = await import("../lib/cifra-segredo");

const versao = versaoAtual();
const comSemente = await db.select({ id: users.id, orgId: users.organizationId, segredo: users.twoFactorSecret })
  .from(users)
  .where(isNotNull(users.twoFactorSecret));
const pendentes = comSemente.filter((u) => precisaRecifrar(u.segredo));

let feitos = 0;
for (const u of pendentes) {
  const gravado = u.segredo!;
  const claro = decifrar(gravado, contextoTotp(u.id));
  const cifrado = cifrar(claro, contextoTotp(u.id));
  if (decifrar(cifrado, contextoTotp(u.id)) !== claro) {
    throw new Error(`A conferência da cifra falhou (usuário ${u.id}); nada foi gravado para ele.`);
  }
  await withAudit({ userId: null, orgId: u.orgId, requestId: `segredo-2fa:v${versao}`, ip: "127.0.0.1" }, async (tx) => {
    // condicional ao valor lido: se a pessoa recadastrou no meio, não sobrescreve
    await tx.update(users).set({ twoFactorSecret: cifrado })
      .where(and(eq(users.id, u.id), eq(users.twoFactorSecret, gravado)));
  });
  feitos++;
}

const restantes = (await db.select({ segredo: users.twoFactorSecret }).from(users).where(isNotNull(users.twoFactorSecret)))
  .filter((u) => precisaRecifrar(u.segredo)).length;

console.log(`✔ 2FA: ${feitos} semente(s) (re)cifrada(s) agora na chave v${versao}; ${restantes} fora da versão atual.`);
process.exit(restantes > 0 ? 1 : 0);
