import { describe, it, expect, beforeAll } from "vitest";
import { and, eq } from "drizzle-orm";
import { hash } from "@node-rs/argon2";
import { db } from "@/db";
import { users } from "@/db/schema";
import { codigoAgora } from "@/lib/totp";
import {
  iniciarCadastro, confirmarCadastro, conferirNaEntrada, desativar,
  renovarCodigos, situacaoDoSegundoFator,
} from "@/modules/two-factor";
import { createUser } from "@/modules/users";
import { criarCenario, type Cenario } from "../fabrica";

const SENHA = "senha-de-teste-123";

describe.skipIf(!process.env.SIGPAT_TESTE_BANCO)("verificação em duas etapas", () => {
  let c: Cenario;
  let userId: number;
  let segredo: string;

  beforeAll(async () => {
    c = await criarCenario("Entidade do 2FA");
    const [u] = await db.insert(users).values({
      organizationId: c.org.id, name: "Tesoureira", email: `tesouraria-${Date.now()}@teste.local`,
      passwordHash: await hash(SENHA), activated: true,
    }).returning({ id: users.id });
    userId = u.id;
  });

  it("começa desligada", async () => {
    const s = await situacaoDoSegundoFator(userId);
    expect(s.ativo).toBe(false);
    expect(s.codigosRestantes).toBe(0);
  });

  it("o cadastro gera segredo e QR, mas ainda não liga nada", async () => {
    const r = await iniciarCadastro({ ...c.ctx, userId }, userId, "tesouraria@teste.local");
    segredo = r.segredo;
    expect(r.qr.startsWith("data:image/png;base64,")).toBe(true);
    expect((await situacaoDoSegundoFator(userId)).ativo).toBe(false);
  });

  it("recusa a confirmação com código errado", async () => {
    await expect(confirmarCadastro({ ...c.ctx, userId }, userId, "000000"))
      .rejects.toThrow(/incorreto/i);
    expect((await situacaoDoSegundoFator(userId)).ativo).toBe(false);
  });

  it("confirma com o código do aplicativo e entrega dez códigos de recuperação", async () => {
    const codigos = await confirmarCadastro({ ...c.ctx, userId }, userId, codigoAgora(segredo));
    expect(codigos).toHaveLength(10);

    const s = await situacaoDoSegundoFator(userId);
    expect(s.ativo).toBe(true);
    expect(s.codigosRestantes).toBe(10);

    // Os códigos ficam guardados como hash: quem lê o banco não entra com eles.
    const [u] = await db.select({ guardados: users.twoFactorBackupCodes }).from(users).where(eq(users.id, userId));
    expect(u.guardados!.some((h) => codigos.includes(h))).toBe(false);
  });

  it("aceita o código do momento na entrada — uma vez só", async () => {
    const codigo = codigoAgora(segredo);
    expect(await conferirNaEntrada(userId, codigo)).toBe(true);
    // o mesmo código, visto por cima do ombro, não abre uma segunda sessão
    expect(await conferirNaEntrada(userId, codigo)).toBe(false);
    expect(await conferirNaEntrada(userId, "123456")).toBe(false);
  });

  it("o código de recuperação não passa duas vezes nem em entradas simultâneas", async () => {
    const codigos = await renovarCodigos({ ...c.ctx, userId }, userId, SENHA);
    const um = codigos[1];
    const resultados = await Promise.all([conferirNaEntrada(userId, um), conferirNaEntrada(userId, um)]);
    expect(resultados.filter(Boolean)).toHaveLength(1);
  });

  it("recadastrar com a verificação ligada é recusado (desligaria sem a senha)", async () => {
    await expect(iniciarCadastro({ ...c.ctx, userId }, userId, "x@teste.local")).rejects.toThrow(/já está ativa/);
    expect((await situacaoDoSegundoFator(userId)).ativo).toBe(true);
  });

  it("o código de recuperação vale uma vez só", async () => {
    // um lote novo é uma porta nova: pede a senha
    await expect(renovarCodigos({ ...c.ctx, userId }, userId, "senha-errada")).rejects.toThrow(/senha incorreta/i);
    const codigos = await renovarCodigos({ ...c.ctx, userId }, userId, SENHA);
    const um = codigos[0];

    expect(await conferirNaEntrada(userId, um)).toBe(true);
    // usar o mesmo papel duas vezes seria o mesmo que não ter segunda etapa
    expect(await conferirNaEntrada(userId, um)).toBe(false);
    expect((await situacaoDoSegundoFator(userId)).codigosRestantes).toBe(9);
  });

  it("desligar exige a senha", async () => {
    await expect(desativar({ ...c.ctx, userId }, userId, "senha-errada"))
      .rejects.toThrow(/senha incorreta/i);
    expect((await situacaoDoSegundoFator(userId)).ativo).toBe(true);

    await desativar({ ...c.ctx, userId }, userId, SENHA);
    const s = await situacaoDoSegundoFator(userId);
    expect(s.ativo).toBe(false);
    expect(s.codigosRestantes).toBe(0);
  });
});

describe.skipIf(!process.env.SIGPAT_TESTE_BANCO)("e-mail por organização", () => {
  it("a mesma pessoa pode ter conta em duas organizações", async () => {
    const igreja = await criarCenario("Igreja");
    const escola = await criarCenario("Escola");
    const email = `serve-nas-duas-${Date.now()}@teste.local`;

    const naIgreja = await createUser(igreja.ctx, { name: "Pessoa", email, password: SENHA });
    const naEscola = await createUser(escola.ctx, { name: "Pessoa", email, password: SENHA });

    expect(naIgreja).not.toBe(naEscola);

    const contas = await db.select({ id: users.id, orgId: users.organizationId })
      .from(users).where(eq(users.email, email));
    expect(contas).toHaveLength(2);
    expect(new Set(contas.map((c) => c.orgId)).size).toBe(2);
  });

  it("mas não duas contas com o mesmo e-mail na mesma organização", async () => {
    const c = await criarCenario("Entidade única");
    const email = `repetido-${Date.now()}@teste.local`;

    await createUser(c.ctx, { name: "Primeiro", email, password: SENHA });
    await expect(createUser(c.ctx, { name: "Segundo", email, password: SENHA }))
      .rejects.toThrow(/já existe um usuário com este e-mail/i);

    const contas = await db.select({ id: users.id }).from(users)
      .where(and(eq(users.organizationId, c.org.id), eq(users.email, email)));
    expect(contas).toHaveLength(1);
  });
});
