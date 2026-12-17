import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { and, eq } from "drizzle-orm";
import { db } from "@/db";
import { notifications, organizations, roles, users } from "@/db/schema";
import { withAudit } from "@/db/context";
import { registrarEvento } from "@/db/evento";
import { fecharAuditoria } from "@/db/auditoria";
import { esvaziarFila } from "@/db/auditoria/envio";
import { consumir } from "@/lib/rate-limit";
import { assertCan } from "@/lib/rbac";
import { contarErro } from "@/lib/contadores-de-seguranca";
import {
  verificarAlertasDeSeguranca, TIPO_NOTIFICACAO, LIMIAR_RECUSAS, LIMIAR_ERROS, type Alerta,
} from "@/modules/alertas-de-seguranca";
import { criarCenario, criarUsuarioComPapel, type Cenario } from "../fabrica";

/**
 * Alertas de segurança (V2-AUD-02): cada detector dispara com o dado que o
 * sistema já grava, o alerta sai uma vez só e chega ao sino das contas da
 * plataforma.
 */
describe.skipIf(!process.env.SIGPAT_TESTE_BANCO || !process.env.SIGPAT_TESTE_AUDITORIA)("alertas de segurança", () => {
  let c: Cenario;
  let plataforma: { id: number };
  const ip = `198.51.100.${Math.floor(Math.random() * 200) + 1}`;

  const rodar = async () => {
    await esvaziarFila();
    return verificarAlertasDeSeguranca();
  };
  const tem = (novos: Alerta[], tipo: Alerta["tipo"], trecho: string) =>
    novos.some((a) => a.tipo === tipo && a.resumo.includes(trecho));

  beforeAll(async () => {
    c = await criarCenario("Entidade dos Alertas");
    [plataforma] = await db.insert(users).values({
      organizationId: c.org.id, name: "Plataforma dos alertas", email: `plataforma-alertas-${Date.now()}@teste.local`,
      passwordHash: "x", activated: true, isSuperAdmin: true,
    }).returning({ id: users.id });
    await rodar(); // descarta o que outros arquivos deixaram na janela
  });

  afterAll(async () => {
    await fecharAuditoria();
  });

  it("tentativas repetidas de entrada pelo mesmo endereço; o alerta não se repete", async () => {
    for (let i = 0; i < 10; i++) await consumir(`login:${ip}`, 20, 15 * 60_000);
    const r = await rodar();
    expect(tem(r.novos, "autenticacao-repetida", ip)).toBe(true);
    const de = await rodar();
    expect(tem(de.novos, "autenticacao-repetida", ip)).toBe(false);
  });

  it("o alerta chega ao sino da conta da plataforma, só para ela", async () => {
    const avisos = await db.select({ userId: notifications.userId, body: notifications.body }).from(notifications)
      .where(and(eq(notifications.type, TIPO_NOTIFICACAO), eq(notifications.userId, plataforma.id)));
    expect(avisos.some((a) => a.body?.includes(ip))).toBe(true);
    expect(avisos.every((a) => a.userId === plataforma.id)).toBe(true);
  });

  it("recusas de autorização repetidas da mesma pessoa", async () => {
    const { sessao } = await criarUsuarioComPapel(c.org.id, "Sem nada");
    for (let i = 0; i < LIMIAR_RECUSAS; i++) await expect(assertCan(sessao, "asset:delete")).rejects.toThrow(/Sem permissão/);
    const r = await rodar();
    expect(tem(r.novos, "recusa-recorrente", `conta nº ${sessao.userId} teve`)).toBe(true);
  });

  it("erros internos recorrentes", async () => {
    for (let i = 0; i < LIMIAR_ERROS; i++) await contarErro();
    const r = await rodar();
    expect(r.novos.some((a) => a.tipo === "erros-recorrentes")).toBe(true);
  });

  it("conta da plataforma entrando de endereço novo; do mesmo endereço, não", async () => {
    const entrar = () => registrarEvento(db, {
      organizationId: c.org.id, tableName: "users", recordId: plataforma.id, action: "LOGIN",
      actorId: plataforma.id, actorIp: "203.0.113.77",
    });
    await entrar();
    const r = await rodar();
    expect(tem(r.novos, "acesso-administrativo", "203.0.113.77")).toBe(true);
    await entrar();
    const de = await rodar();
    expect(tem(de.novos, "acesso-administrativo", "203.0.113.77")).toBe(false);
  });

  it("senha errada repetida para a mesma conta", async () => {
    const { usuario } = await criarUsuarioComPapel(c.org.id, "Alvo");
    for (let i = 0; i < 5; i++) {
      await registrarEvento(db, {
        organizationId: c.org.id, tableName: "users", recordId: usuario.id, action: "LOGIN_FAIL", actorIp: ip,
      });
    }
    const r = await rodar();
    expect(tem(r.novos, "autenticacao-repetida", `conta nº ${usuario.id}`)).toBe(true);
  });

  it("exportação grande e download de backup global", async () => {
    const { usuario } = await criarUsuarioComPapel(c.org.id, "Exportador");
    await registrarEvento(db, {
      organizationId: c.org.id, tableName: "relatorios", action: "EXPORT", actorId: usuario.id,
      newData: { relatorio: "bens", formato: "csv", linhas: 6000 },
    });
    await registrarEvento(db, {
      organizationId: c.org.id, tableName: "relatorios", action: "EXPORT", actorId: usuario.id,
      newData: { relatorio: "pessoas", formato: "csv", linhas: 12 },
    });
    await registrarEvento(db, {
      organizationId: c.org.id, tableName: "backups", action: "EXPORT", actorId: plataforma.id,
      newData: { arquivo: "sigpat-teste.dump" },
    });
    const r = await rodar();
    expect(tem(r.novos, "exportacao-volumosa", "6000 linhas")).toBe(true);
    expect(tem(r.novos, "exportacao-volumosa", "12 linhas")).toBe(false);
    expect(tem(r.novos, "exportacao-volumosa", `conta nº ${plataforma.id} baixou um backup`)).toBe(true);
  });

  it("muitas exportações pequenas da mesma pessoa", async () => {
    const { usuario } = await criarUsuarioComPapel(c.org.id, "Exportador miúdo");
    for (let i = 0; i < 10; i++) {
      await registrarEvento(db, {
        organizationId: c.org.id, tableName: "relatorios", action: "EXPORT", actorId: usuario.id,
        newData: { relatorio: "bens", formato: "csv", linhas: 3 },
      });
    }
    const r = await rodar();
    expect(tem(r.novos, "exportacao-volumosa", `exportações de relatório em 60 min pela conta nº ${usuario.id}`)).toBe(true);
  });

  it("mudança de papéis e de organização", async () => {
    await withAudit({ ...c.ctx, userId: plataforma.id }, (tx) => tx.insert(roles).values({
      organizationId: c.org.id, name: `Papel do alerta ${Date.now()}`, slug: `papel-alerta-${Date.now()}`,
    }));
    await withAudit({ ...c.ctx, userId: plataforma.id }, (tx) => tx.update(organizations)
      .set({ name: `${c.org.name} (renomeada)` }).where(eq(organizations.id, c.org.id)));
    const r = await rodar();
    expect(tem(r.novos, "permissoes-alteradas", `em roles pela conta nº ${plataforma.id} na organização nº ${c.org.id}`)).toBe(true);
    expect(r.novos.some((a) => a.tipo === "organizacao-alterada" && a.organizacao === c.org.id)).toBe(true);
  });

  it("trilha fora do ar vira alerta de falha de auditoria, sem derrubar os outros detectores", async () => {
    const url = process.env.AUDIT_DATABASE_URL;
    await fecharAuditoria();
    process.env.AUDIT_DATABASE_URL = "postgres://ninguem:nada@127.0.0.1:1/nada";
    try {
      const r = await verificarAlertasDeSeguranca();
      expect(r.novos.some((a) => a.tipo === "falha-de-auditoria")).toBe(true);
    } finally {
      await fecharAuditoria();
      process.env.AUDIT_DATABASE_URL = url;
    }
  });
});
