import "server-only";
import crypto from "node:crypto";
import { and, asc, desc, eq, inArray, isNull, sql, type SQL } from "drizzle-orm";
import { selar, abrirSelo } from "@/lib/selo";
import { db } from "@/db";
import {
  assets, locations, netProfiles, netInstallations, netCommands, netConfigBackups, netDiagnostics,
  organizations, users,
} from "@/db/schema";
import { withAudit, type AuditContext } from "@/db/context";
import { registrarEvento } from "@/db/evento";
import { can } from "@/lib/rbac";
import { consumir, contagem } from "@/lib/rate-limit";
import type { SessionPayload } from "@/lib/session";
import { conferirSenha, type ContaConferida } from "@/modules/entrada";
import { conferirNaEntrada } from "@/modules/two-factor";
import { condicaoDeEscopo, escopoDe, alcanca, modoDoItem, type Escopo } from "@/modules/escopo";
import { classificarComando, maiorRisco, type NivelDeRisco } from "@/lib/rede/risco";
import { mascararConfiguracao, mascararTexto } from "@/lib/rede/mascarar";
import {
  piorSituacao, tipoPelaPlataforma,
  type ComandoSchema, type BackupSchema, type DiagnosticoSchema,
} from "@/lib/rede/api-app";
import type { z } from "zod";

/**
 * API do app "SIGPAT Rede" (FR-07, docs/16 §17.3).
 *
 * O app entra com o login do SIGPAT e o 2º fator; cada computador recebe um
 * token próprio, guardado aqui só como hash. A cada chamada o token é conferido
 * junto com a conta e com as permissões do momento, e a lista de equipamentos é
 * a da área da pessoa. O SIGPAT nunca entra na rede do cliente: só recebe o que
 * o app devolve (comandos, cópias de configuração e diagnósticos).
 */

/** Tempo para digitar o código do autenticador depois da senha. */
export const VALIDADE_DO_DESAFIO_MIN = 5;
/** Teto por endereço: o MESMO balde da tela de acesso, para o app não virar atalho. */
const MAX_POR_IP = 20;
const JANELA_IP_MS = 15 * 60_000;
/** Marca o "último uso" no máximo a cada tanto: cada marca é uma linha na trilha. */
const INTERVALO_DO_ULTIMO_USO_MS = 15 * 60_000;
const PREFIXO_DO_TOKEN = "sigpat_rede_";

const digest = (token: string) => crypto.createHash("sha256").update(token).digest("hex");

export type Falha = { tipo: "erro"; status: number; codigo: string; mensagem: string };
const falha = (status: number, codigo: string, mensagem: string): Falha => ({ tipo: "erro", status, codigo, mensagem });

const sessaoDe = (u: Pick<ContaConferida, "id" | "organizationId" | "isSuperAdmin" | "name" | "email">): SessionPayload => ({
  userId: u.id, orgId: u.organizationId, isSuperAdmin: u.isSuperAdmin, name: u.name, email: u.email,
});

// ------------------------------------------------------------------ entrada

export type ResultadoDaEntrada =
  | Falha
  | { tipo: "organizacao"; organizacoes: { id: number; nome: string }[] }
  | { tipo: "codigo"; desafio: string; validadeMin: number };

/**
 * 1ª etapa: e-mail e senha. Com a senha certa, devolve um desafio assinado de
 * poucos minutos — o token só nasce depois do código do autenticador.
 *
 * Para o app o 2º fator é o **aplicativo autenticador**, sem exceção: a conta de
 * cabeça da tela de acesso é proteção contra robô, não um segundo fator, e o
 * token do app vale por muito tempo.
 */
export async function entrarNoApp(
  dados: { email: string; senha: string; organizacao?: number }, ip: string, agente: string | null,
): Promise<ResultadoDaEntrada> {
  // mesmo balde da tela de acesso: só senhas erradas contam, e um acerto não zera
  const porIp = await contagem(`login:${ip}`);
  if (porIp.total >= MAX_POR_IP) {
    return falha(429, "muitas-tentativas", `Muitas tentativas deste endereço. Aguarde ${Math.ceil(porIp.esperaSeg / 60)} minuto(s).`);
  }

  const r = await conferirSenha(dados.email, dados.senha, dados.organizacao ?? null, ip, agente);
  if (r.tipo === "erro") {
    await consumir(`login:${ip}`, MAX_POR_IP, JANELA_IP_MS);
    return falha(401, "credenciais", r.erro);
  }

  if (r.tipo === "varias") {
    const orgs = await db.select({ id: organizations.id, nome: organizations.name })
      .from(organizations)
      .where(inArray(organizations.id, r.contas.map((c) => c.organizationId)));
    return { tipo: "organizacao", organizacoes: orgs.sort((a, b) => a.nome.localeCompare(b.nome)) };
  }

  const u = r.conta;
  if (!u.twoFactorEnabled || !u.twoFactorSecret) {
    return falha(403, "sem-autenticador",
      "Para usar o SIGPAT Rede, ative o aplicativo autenticador no SIGPAT, em Configurações › Segurança da conta.");
  }
  if (!(await can(sessaoDe(u), "network:view"))) {
    return falha(403, "sem-permissao", "Sua conta não tem acesso à Rede no SIGPAT. Fale com quem administra o sistema.");
  }

  const desafio = await selar({ uid: u.id, org: u.organizationId }, "rede-app:codigo", `${VALIDADE_DO_DESAFIO_MIN}m`);
  return { tipo: "codigo", desafio, validadeMin: VALIDADE_DO_DESAFIO_MIN };
}

export type Conexao = {
  token: string;
  instalacao: { id: number; maquina: string };
  usuario: { id: number; nome: string; email: string };
  organizacao: { id: number; nome: string };
};

/**
 * 2ª etapa: o código do autenticador (ou um código de recuperação). Confere,
 * cria a instalação e devolve o token **uma vez** — depois só resta o hash.
 */
export async function confirmarCodigoNoApp(
  dados: { desafio: string; codigo: string; maquina: string; sistema?: string; versao?: string },
  ip: string, agente: string | null,
): Promise<Falha | ({ tipo: "ok" } & Conexao)> {
  const selo = await abrirSelo(dados.desafio, "rede-app:codigo");
  const uid = Number(selo?.uid), org = Number(selo?.org);
  if (!selo || !uid || !org) {
    return falha(401, "desafio-expirado", "O tempo para digitar o código expirou. Entre novamente.");
  }

  const tent = await consumir(`2fa:${uid}`, 5, 10 * 60_000);
  if (tent.bloqueado) return falha(429, "muitas-tentativas", "Muitos códigos errados. Entre novamente daqui a alguns minutos.");

  if (!(await conferirNaEntrada(uid, dados.codigo))) {
    return falha(401, "codigo-incorreto", "Código incorreto. Use o código atual do aplicativo ou um código de recuperação.");
  }

  // A conta pode ter sido desligada entre a senha e o código.
  const [u] = await db.select({
    id: users.id, organizationId: users.organizationId, isSuperAdmin: users.isSuperAdmin,
    name: users.name, email: users.email, activated: users.activated, deletedAt: users.deletedAt,
    orgNome: organizations.name,
  }).from(users)
    // a organização pode ter sido desativada entre a senha e o código (V2-RBAC-05)
    .innerJoin(organizations, and(eq(organizations.id, users.organizationId), isNull(organizations.deletedAt)))
    .where(and(eq(users.id, uid), eq(users.organizationId, org)));
  if (!u || !u.activated || u.deletedAt) return falha(401, "conta-inativa", "Conta inativa.");
  if (!(await can(sessaoDe(u), "network:view"))) {
    return falha(403, "sem-permissao", "Sua conta não tem acesso à Rede no SIGPAT. Fale com quem administra o sistema.");
  }

  const token = `${PREFIXO_DO_TOKEN}${crypto.randomBytes(32).toString("base64url")}`;
  const ctx: AuditContext = {
    userId: u.id, orgId: u.organizationId, isSuperAdmin: u.isSuperAdmin, ip, userAgent: agente,
    requestId: crypto.randomUUID(),
  };
  const id = await withAudit(ctx, async (tx) => {
    const [linha] = await tx.insert(netInstallations).values({
      organizationId: u.organizationId, userId: u.id,
      machineName: dados.maquina, system: dados.sistema ?? null, appVersion: dados.versao ?? null,
      tokenHash: digest(token), prefixo: token.slice(0, 16),
      lastSeenAt: new Date(), lastIp: ip,
      createdBy: u.id, updatedBy: u.id,
    }).returning({ id: netInstallations.id });
    await registrarEvento(tx, {
      organizationId: u.organizationId, tableName: "users", recordId: u.id, action: "LOGIN",
      actorId: u.id, actorIp: ip, actorUserAgent: agente,
    });
    return linha.id;
  });

  return {
    tipo: "ok", token,
    instalacao: { id, maquina: dados.maquina },
    usuario: { id: u.id, nome: u.name, email: u.email },
    organizacao: { id: u.organizationId, nome: u.orgNome },
  };
}

// ------------------------------------------------------------------ token

export type Instalacao = {
  id: number;
  orgId: number;
  userId: number;
  maquina: string;
  sessao: SessionPayload;
};

/**
 * Confere o token do app. Devolve null quando não existe, foi revogado, ou a
 * conta foi desligada, apagada ou mudou de organização.
 */
export async function autenticarInstalacao(token: string, ip: string | null): Promise<Instalacao | null> {
  if (!token.startsWith(PREFIXO_DO_TOKEN) || token.length > 200) return null;
  const [r] = await db.select({
    id: netInstallations.id, orgId: netInstallations.organizationId, userId: netInstallations.userId,
    maquina: netInstallations.machineName, revokedAt: netInstallations.revokedAt,
    lastSeenAt: netInstallations.lastSeenAt,
    uOrg: users.organizationId, activated: users.activated, uDeleted: users.deletedAt,
    isSuperAdmin: users.isSuperAdmin, name: users.name, email: users.email,
  }).from(netInstallations)
    .innerJoin(users, eq(users.id, netInstallations.userId))
    // organização desativada não tem mais ninguém dentro, nem pelo app (V2-RBAC-05)
    .innerJoin(organizations, and(eq(organizations.id, netInstallations.organizationId), isNull(organizations.deletedAt)))
    .where(and(eq(netInstallations.tokenHash, digest(token)), isNull(netInstallations.deletedAt)));

  if (!r || r.revokedAt || !r.activated || r.uDeleted || r.uOrg !== r.orgId) return null;

  // "Último uso" só de tempos em tempos: é telemetria, e cada marca vai para a trilha.
  const inst: Instalacao = {
    id: r.id, orgId: r.orgId, userId: r.userId, maquina: r.maquina,
    sessao: { userId: r.userId, orgId: r.orgId, isSuperAdmin: r.isSuperAdmin, name: r.name, email: r.email },
  };
  if (!r.lastSeenAt || Date.now() - r.lastSeenAt.getTime() > INTERVALO_DO_ULTIMO_USO_MS) {
    // com o autor na trilha, como qualquer alteração; não segura a resposta
    void withAudit(contextoDa(inst, ip, null), (tx) =>
      tx.update(netInstallations).set({ lastSeenAt: new Date(), lastIp: ip, updatedAt: new Date(), updatedBy: r.userId })
        .where(eq(netInstallations.id, r.id))).catch(() => {});
  }
  return inst;
}

export function contextoDa(inst: Instalacao, ip: string | null, agente: string | null): AuditContext {
  return {
    userId: inst.userId, orgId: inst.orgId, isSuperAdmin: inst.sessao.isSuperAdmin,
    ip, userAgent: agente, requestId: `rede-app:${inst.id}:${crypto.randomUUID()}`,
  };
}

// ------------------------------------------------------------------ equipamentos

const recorteDoBem = {
  locationId: assets.locationId, departmentId: assets.departmentId,
  companyId: assets.companyId, categoryId: assets.categoryId,
};

/** Teto de uma resposta; uma prefeitura grande tem centenas, não milhares. */
export const MAX_EQUIPAMENTOS = 5000;

/**
 * Equipamentos com perfil de rede na área da pessoa — o que o app mostra.
 * `podeAlterar` diz se a área de escrita alcança o bem; `somenteLeitura` junta
 * isso ao "só consulta" do perfil, e é o que o terminal respeita (FR-08).
 */
export async function equipamentosDoApp(inst: Instalacao) {
  const escopo = await escopoDe(inst.sessao);
  const linhas = await db.select({
    bem: assets.id, perfil: netProfiles.id, nome: assets.name, tombamento: assets.assetTag,
    local: locations.name,
    locationId: assets.locationId, departmentId: assets.departmentId,
    companyId: assets.companyId, categoryId: assets.categoryId,
    plataforma: netProfiles.platform, host: netProfiles.host, protocolo: netProfiles.protocol,
    porta: netProfiles.port, baud: netProfiles.serialBaud, usuario: netProfiles.username,
    intermediario: netProfiles.jumpProfileId, impressaoDigital: netProfiles.hostKeyFingerprint,
    algoritmosAntigos: netProfiles.legacyAlgorithms, perfilSoConsulta: netProfiles.readOnly,
    credencial: netProfiles.credentialRef, credencialTrocadaEm: netProfiles.credentialRotatedAt,
  }).from(netProfiles)
    .innerJoin(assets, eq(assets.id, netProfiles.assetId))
    .leftJoin(locations, eq(locations.id, assets.locationId))
    .where(and(
      eq(netProfiles.organizationId, inst.orgId), eq(assets.organizationId, inst.orgId),
      isNull(netProfiles.deletedAt), isNull(assets.deletedAt),
      condicaoDeEscopo(escopo, recorteDoBem),
    ))
    .orderBy(asc(assets.name), asc(netProfiles.id))
    .limit(MAX_EQUIPAMENTOS + 1);

  const itens = linhas.slice(0, MAX_EQUIPAMENTOS).map((l) => {
    const { locationId, departmentId, companyId, categoryId, perfilSoConsulta, ...resto } = l;
    const podeAlterar = modoDoItem(escopo, { locationId, departmentId, companyId, categoryId }) === "alterar";
    return { ...resto, podeAlterar, somenteLeitura: perfilSoConsulta || !podeAlterar };
  });
  return { itens, cortado: linhas.length > MAX_EQUIPAMENTOS };
}

// ------------------------------------------------------------------ registros

type BemAlcancado = { id: number; perfil: number; plataforma: string };

/**
 * Bens do pedido que existem NA ORGANIZAÇÃO do token, têm perfil de rede vivo
 * (um só por bem, índice único) e estão na área da pessoa.
 * Um id de outra organização ou de fora da área volta como "não encontrado",
 * sem dizer qual dos dois: nem a existência do bem vaza.
 */
async function bensAlcancados(inst: Instalacao, escopo: Escopo, ids: number[]): Promise<Map<number, BemAlcancado>> {
  const unicos = [...new Set(ids)];
  const linhas = await db.select({
    id: assets.id, locationId: assets.locationId, departmentId: assets.departmentId,
    companyId: assets.companyId, categoryId: assets.categoryId,
    perfil: netProfiles.id, plataforma: netProfiles.platform,
  }).from(assets)
    .innerJoin(netProfiles, and(
      eq(netProfiles.assetId, assets.id), eq(netProfiles.organizationId, inst.orgId), isNull(netProfiles.deletedAt),
    ))
    .where(and(eq(assets.organizationId, inst.orgId), isNull(assets.deletedAt), inArray(assets.id, unicos)));
  const mapa = new Map<number, BemAlcancado>();
  for (const l of linhas) {
    const { locationId, departmentId, companyId, categoryId } = l;
    if (alcanca(escopo, { locationId, departmentId, companyId, categoryId })) {
      mapa.set(l.id, { id: l.id, perfil: l.perfil, plataforma: l.plataforma });
    }
  }
  return mapa;
}

const naoEncontrado = (ids: number[]) =>
  falha(404, "bem-nao-encontrado", `Bem não encontrado na sua área: ${ids.join(", ")}.`);

async function exigirExecucao(inst: Instalacao): Promise<Falha | null> {
  return (await can(inst.sessao, "network:execute"))
    ? null
    : falha(403, "sem-permissao", "Sua conta não pode registrar execuções na Rede (network:execute).");
}

/**
 * Lote de comandos que o app executou. O lote é tudo ou nada: se um bem não é
 * da área, nada é gravado e o app reenvia sem ele.
 *
 * O servidor recalcula o risco e fica com o MAIOR entre o dele e o do app, e
 * mascara senhas no texto: o registro é do SIGPAT, não do notebook.
 */
export async function registrarComandos(
  inst: Instalacao, comandos: z.output<typeof ComandoSchema>[], ctx: AuditContext,
): Promise<Falha | { tipo: "ok"; ids: number[] }> {
  const negado = await exigirExecucao(inst);
  if (negado) return negado;
  const escopo = await escopoDe(inst.sessao);
  const bens = await bensAlcancados(inst, escopo, comandos.map((c) => c.bem));
  const fora = [...new Set(comandos.map((c) => c.bem).filter((b) => !bens.has(b)))];
  if (fora.length) return naoEncontrado(fora);

  const linhas = comandos.map((c) => {
    const bem = bens.get(c.bem)!;
    const doServidor = classificarComando(c.comando, tipoPelaPlataforma(bem.plataforma), bem.plataforma).nivel;
    const risco: NivelDeRisco = maiorRisco(c.risco ?? "info", doServidor);
    return {
      organizationId: inst.orgId, assetId: bem.id, profileId: bem.perfil,
      installationId: inst.id, userId: inst.userId,
      command: mascararTexto(c.comando), risk: risco, origin: c.origem, originKey: c.chave ?? null,
      exitCode: c.codigoDeSaida ?? null, executedAt: new Date(c.executadoEm),
      createdBy: inst.userId, updatedBy: inst.userId,
    };
  });
  const ids = await withAudit(ctx, async (tx) =>
    (await tx.insert(netCommands).values(linhas).returning({ id: netCommands.id })).map((r) => r.id));
  return { tipo: "ok", ids };
}

/**
 * Uma cópia de configuração. As linhas com segredo são mascaradas de novo aqui
 * (`src/lib/rede/mascarar.ts`; o app já mascara, FR-11): se algo escapou do
 * notebook, não fica no SIGPAT.
 * Cópia igual à última do mesmo bem não vira linha nova.
 */
export async function registrarBackup(
  inst: Instalacao, dados: z.output<typeof BackupSchema>, ctx: AuditContext,
): Promise<Falha | { tipo: "ok"; id: number; igualAnterior: boolean; linhasMascaradas: number }> {
  const negado = await exigirExecucao(inst);
  if (negado) return negado;
  const escopo = await escopoDe(inst.sessao);
  const bem = (await bensAlcancados(inst, escopo, [dados.bem])).get(dados.bem);
  if (!bem) return naoEncontrado([dados.bem]);

  const { texto: conteudo, linhasMascaradas } = mascararConfiguracao(dados.conteudo);
  const hash = crypto.createHash("sha256").update(conteudo).digest("hex");

  const [ultima] = await db.select({ id: netConfigBackups.id, hash: netConfigBackups.contentHash })
    .from(netConfigBackups)
    .where(and(eq(netConfigBackups.organizationId, inst.orgId), eq(netConfigBackups.assetId, bem.id)))
    .orderBy(desc(netConfigBackups.capturedAt), desc(netConfigBackups.id)).limit(1);
  if (ultima?.hash === hash) return { tipo: "ok", id: ultima.id, igualAnterior: true, linhasMascaradas };

  const id = await withAudit(ctx, async (tx) => {
    const [l] = await tx.insert(netConfigBackups).values({
      organizationId: inst.orgId, assetId: bem.id, profileId: bem.perfil,
      installationId: inst.id, userId: inst.userId,
      content: conteudo, contentHash: hash, sizeBytes: Buffer.byteLength(conteudo, "utf8"),
      capturedAt: new Date(dados.capturadoEm),
      createdBy: inst.userId, updatedBy: inst.userId,
    }).returning({ id: netConfigBackups.id });
    return l.id;
  });
  return { tipo: "ok", id, igualAnterior: false, linhasMascaradas };
}

/** Um diagnóstico executado pelo app (só leitura no equipamento). */
export async function registrarDiagnostico(
  inst: Instalacao, dados: z.output<typeof DiagnosticoSchema>, ctx: AuditContext,
): Promise<Falha | { tipo: "ok"; id: number; situacao: string }> {
  const negado = await exigirExecucao(inst);
  if (negado) return negado;
  const escopo = await escopoDe(inst.sessao);
  const bem = (await bensAlcancados(inst, escopo, [dados.bem])).get(dados.bem);
  if (!bem) return naoEncontrado([dados.bem]);

  const achados = dados.achados.map((a) => ({
    ...a, item: mascararTexto(a.item), valor: a.valor === undefined ? undefined : mascararTexto(a.valor),
  }));
  const situacao = piorSituacao(achados);
  const id = await withAudit(ctx, async (tx) => {
    const [l] = await tx.insert(netDiagnostics).values({
      organizationId: inst.orgId, assetId: bem.id, profileId: bem.perfil,
      installationId: inst.id, userId: inst.userId,
      kind: dados.tipo, findings: achados, status: situacao, executedAt: new Date(dados.executadoEm),
      createdBy: inst.userId, updatedBy: inst.userId,
    }).returning({ id: netDiagnostics.id });
    return l.id;
  });
  return { tipo: "ok", id, situacao };
}

// ------------------------------------------------------------------ instalações

/**
 * Instalações da organização (quem gere a rede) ou só as da pessoa.
 * O token nunca sai daqui: só o começo dele, para reconhecer.
 */
export async function listarInstalacoes(orgId: number, opcoes: { userId?: number } = {}) {
  const cond: (SQL | undefined)[] = [
    eq(netInstallations.organizationId, orgId), isNull(netInstallations.deletedAt),
    opcoes.userId ? eq(netInstallations.userId, opcoes.userId) : undefined,
  ];
  return db.select({
    id: netInstallations.id, usuario: users.name, userId: netInstallations.userId,
    maquina: netInstallations.machineName, sistema: netInstallations.system,
    versao: netInstallations.appVersion, prefixo: netInstallations.prefixo,
    ultimoUso: netInstallations.lastSeenAt, ultimoIp: netInstallations.lastIp,
    criadaEm: netInstallations.createdAt, revogadaEm: netInstallations.revokedAt,
  }).from(netInstallations)
    .innerJoin(users, eq(users.id, netInstallations.userId))
    .where(and(...cond))
    // as ativas primeiro, depois as mais recentes
    .orderBy(sql`${netInstallations.revokedAt} is not null`, desc(netInstallations.createdAt));
}

/**
 * Revoga uma instalação. A pessoa revoga as suas; quem tem `network:manage`
 * revoga qualquer uma da organização. Revogada não volta: o app entra de novo.
 */
export async function revogarInstalacao(
  ctx: AuditContext, id: number, quem: { userId: number; gestor: boolean },
): Promise<void> {
  await withAudit(ctx, async (tx) => {
    const [i] = await tx.select({ userId: netInstallations.userId, revokedAt: netInstallations.revokedAt })
      .from(netInstallations)
      .where(and(eq(netInstallations.id, id), eq(netInstallations.organizationId, ctx.orgId!), isNull(netInstallations.deletedAt)));
    if (!i || (i.userId !== quem.userId && !quem.gestor)) throw new Error("Instalação não encontrada.");
    if (i.revokedAt) return;
    await tx.update(netInstallations)
      .set({ revokedAt: new Date(), revokedBy: quem.userId, updatedAt: new Date(), updatedBy: quem.userId })
      .where(and(eq(netInstallations.organizationId, ctx.orgId!), eq(netInstallations.id, id)));
  });
}
