import "server-only";
import { and, asc, eq, ilike, inArray, isNull, ne, or, sql, type SQL } from "drizzle-orm";
import { alias } from "drizzle-orm/pg-core";
import { db } from "@/db";
import { assets, netProfiles, users } from "@/db/schema";
import { withAudit, type AuditContext, type Tx } from "@/db/context";
import { condicaoDeEscopo, alcanca, modoDoItem, type Escopo } from "@/modules/escopo";
import { validarPerfil, type Entrada, type PerfilDeRede } from "@/lib/rede/validar";
import type { Leitura } from "@/lib/rede/importar";
import type { Situacao } from "@/lib/rede/situacao";

/**
 * Perfil de rede dos bens (FR-02, docs/16 §17).
 *
 * O perfil diz como o técnico chega ao equipamento; a senha nunca passa por
 * aqui (fica no cofre do computador dele). A área é a do bem: quem não altera
 * o bem não altera o perfil, e quem não enxerga o bem nem sabe que o perfil
 * existe.
 */

/** Credencial sem troca há mais que isto aparece em destaque na lista. */
export const DIAS_PARA_TROCA = 180;

const jump = alias(netProfiles, "jump");
const vivo = isNull(netProfiles.deletedAt);
const recorteDoBem = {
  locationId: assets.locationId, departmentId: assets.departmentId,
  companyId: assets.companyId, categoryId: assets.categoryId,
};

export type PerfilListado = Awaited<ReturnType<typeof listarPerfis>>["linhas"][number];

export async function listarPerfis(orgId: number, escopo: Escopo, busca?: string, limite = 500) {
  const cond: (SQL | undefined)[] = [
    eq(netProfiles.organizationId, orgId), vivo, isNull(assets.deletedAt),
    condicaoDeEscopo(escopo, recorteDoBem),
  ];
  const q = busca?.trim();
  if (q) {
    const like = `%${q.replace(/[\\%_]/g, (c) => `\\${c}`)}%`;
    cond.push(or(ilike(assets.name, like), ilike(assets.assetTag, like), ilike(netProfiles.host, like)));
  }
  const linhas = await db.select({
    id: netProfiles.id, assetId: assets.id, bem: assets.name, tombamento: assets.assetTag,
    platform: netProfiles.platform, host: netProfiles.host, protocol: netProfiles.protocol,
    port: netProfiles.port, username: netProfiles.username, readOnly: netProfiles.readOnly,
    credentialRef: netProfiles.credentialRef, credentialRotatedAt: netProfiles.credentialRotatedAt,
    responsavel: users.name, intermediario: jump.host,
  }).from(netProfiles)
    .innerJoin(assets, eq(assets.id, netProfiles.assetId))
    .leftJoin(users, eq(users.id, netProfiles.credentialOwnerId))
    .leftJoin(jump, and(eq(jump.id, netProfiles.jumpProfileId), isNull(jump.deletedAt)))
    .where(and(...cond))
    .orderBy(asc(assets.name), asc(netProfiles.id))
    .limit(limite + 1);
  return { linhas: linhas.slice(0, limite), cortado: linhas.length > limite };
}

/** Verdadeiro quando a credencial nunca foi trocada ou passou do prazo. */
export function trocaVencida(trocadaEm: Date | null, agora = new Date()): boolean {
  if (!trocadaEm) return true;
  return agora.getTime() - trocadaEm.getTime() > DIAS_PARA_TROCA * 86_400_000;
}

export async function perfilDoBem(orgId: number, assetId: number) {
  const [p] = await db.select({
    id: netProfiles.id, platform: netProfiles.platform, host: netProfiles.host,
    protocol: netProfiles.protocol, port: netProfiles.port, serialBaud: netProfiles.serialBaud,
    username: netProfiles.username, jumpProfileId: netProfiles.jumpProfileId,
    hostKeyFingerprint: netProfiles.hostKeyFingerprint, legacyAlgorithms: netProfiles.legacyAlgorithms,
    readOnly: netProfiles.readOnly, credentialRef: netProfiles.credentialRef,
    credentialOwnerId: netProfiles.credentialOwnerId, credentialRotatedAt: netProfiles.credentialRotatedAt,
    notes: netProfiles.notes, responsavel: users.name, intermediario: jump.host,
  }).from(netProfiles)
    .leftJoin(users, eq(users.id, netProfiles.credentialOwnerId))
    .leftJoin(jump, and(eq(jump.id, netProfiles.jumpProfileId), isNull(jump.deletedAt)))
    .where(and(eq(netProfiles.organizationId, orgId), eq(netProfiles.assetId, assetId), vivo));
  return p ?? null;
}

/** Perfis que podem servir de intermediário: SSH, à vista de quem edita, menos o próprio. */
export async function opcoesDeIntermediario(orgId: number, escopo: Escopo, excetoAssetId?: number) {
  return db.select({ id: netProfiles.id, host: netProfiles.host, bem: assets.name, tombamento: assets.assetTag })
    .from(netProfiles).innerJoin(assets, eq(assets.id, netProfiles.assetId))
    .where(and(
      eq(netProfiles.organizationId, orgId), vivo, isNull(assets.deletedAt),
      eq(netProfiles.protocol, "ssh"),
      excetoAssetId ? ne(netProfiles.assetId, excetoAssetId) : undefined,
      condicaoDeEscopo(escopo, recorteDoBem),
    ))
    .orderBy(asc(assets.name));
}

/** Usuários ativos da organização, para "quem responde pela credencial". */
export async function responsaveisPossiveis(orgId: number) {
  return db.select({ id: users.id, name: users.name }).from(users)
    .where(and(eq(users.organizationId, orgId), isNull(users.deletedAt)))
    .orderBy(asc(users.name));
}

// --------------------------------------------------------------- gravar

export type DadosDoPerfil = Entrada & {
  jumpProfileId?: number | null;
  credentialOwnerId?: number | null;
  credentialRotatedAt?: Date | null;
};

async function bemDaOrg(tx: Tx | typeof db, orgId: number, assetId: number) {
  const [a] = await tx.select({ id: assets.id, name: assets.name, tag: assets.assetTag, ...recorteDoBem })
    .from(assets).where(and(eq(assets.id, assetId), eq(assets.organizationId, orgId), isNull(assets.deletedAt)));
  return a ?? null;
}

/**
 * Recusa quando o endereço já é de outro bem. Se esse bem está fora da vista
 * de quem grava, a mensagem não diz qual é.
 */
async function conferirEnderecoLivre(tx: Tx, orgId: number, escopo: Escopo, perfil: PerfilDeRede, assetId: number) {
  if (perfil.protocol === "serial") return;
  const [outro] = await tx.select({ nome: assets.name, tag: assets.assetTag, ...recorteDoBem })
    .from(netProfiles).innerJoin(assets, eq(assets.id, netProfiles.assetId))
    .where(and(
      eq(netProfiles.organizationId, orgId), vivo, eq(netProfiles.host, perfil.host),
      ne(netProfiles.protocol, "serial"), ne(netProfiles.assetId, assetId),
    ));
  if (!outro) return;
  throw new Error(alcanca(escopo, outro)
    ? `O endereço ${perfil.host} já é do bem "${outro.nome}"${outro.tag ? ` (${outro.tag})` : ""}.`
    : `O endereço ${perfil.host} já está cadastrado em outro bem, fora da sua área.`);
}

/**
 * Confere o intermediário: da mesma organização, vivo, SSH, à vista de quem
 * grava, e sem fechar um ciclo (A passa por B que passa por A).
 */
async function conferirIntermediario(tx: Tx, orgId: number, escopo: Escopo, perfilId: number | null, jumpId: number) {
  const [j] = await tx.select({ id: netProfiles.id, protocol: netProfiles.protocol, ...recorteDoBem })
    .from(netProfiles).innerJoin(assets, eq(assets.id, netProfiles.assetId))
    .where(and(eq(netProfiles.id, jumpId), eq(netProfiles.organizationId, orgId), vivo));
  if (!j || !alcanca(escopo, j)) throw new Error("Host intermediário não encontrado.");
  if (j.protocol !== "ssh") throw new Error("O host intermediário precisa ser acessado por SSH.");
  if (perfilId == null) return;
  const vistos = new Set<number>();
  let atual: number | null = jumpId;
  while (atual != null) {
    if (atual === perfilId) throw new Error("Esse intermediário fecharia um ciclo: ele mesmo passa por este equipamento.");
    if (vistos.has(atual)) break;
    vistos.add(atual);
    const [p]: { prox: number | null }[] = await tx.select({ prox: netProfiles.jumpProfileId }).from(netProfiles)
      .where(and(eq(netProfiles.id, atual), vivo));
    atual = p?.prox ?? null;
  }
}

/** Cria ou altera o perfil do bem. A área do bem é conferida por quem chama (guarda). */
export async function salvarPerfil(ctx: AuditContext, escopo: Escopo, assetId: number, dados: DadosDoPerfil) {
  const orgId = ctx.orgId!;
  const v = validarPerfil(dados);
  if (!v.ok) throw new Error(v.erros.join(" "));
  const perfil = v.perfil;
  const jumpId = dados.jumpProfileId ?? null;
  if (jumpId && perfil.protocol === "serial") throw new Error("Conexão serial não usa host intermediário.");

  return withAudit(ctx, async (tx) => {
    const bem = await bemDaOrg(tx, orgId, assetId);
    if (!bem) throw new Error("Bem não encontrado.");
    if (dados.credentialOwnerId) {
      const [u] = await tx.select({ id: users.id }).from(users)
        .where(and(eq(users.id, dados.credentialOwnerId), eq(users.organizationId, orgId), isNull(users.deletedAt)));
      if (!u) throw new Error("Responsável pela credencial não encontrado.");
    }
    await conferirEnderecoLivre(tx, orgId, escopo, perfil, assetId);
    const [atual] = await tx.select({ id: netProfiles.id }).from(netProfiles)
      .where(and(eq(netProfiles.assetId, assetId), eq(netProfiles.organizationId, orgId), vivo));
    if (jumpId) await conferirIntermediario(tx, orgId, escopo, atual?.id ?? null, jumpId);

    const valores = {
      ...perfil,
      jumpProfileId: jumpId,
      credentialOwnerId: dados.credentialOwnerId ?? null,
      credentialRotatedAt: dados.credentialRotatedAt ?? null,
      updatedBy: ctx.userId ?? null,
      updatedAt: new Date(),
    };
    if (atual) {
      await tx.update(netProfiles).set(valores).where(and(eq(netProfiles.organizationId, orgId), eq(netProfiles.id, atual.id)));
      return atual.id;
    }
    const [novo] = await tx.insert(netProfiles).values({
      ...valores, organizationId: orgId, assetId, createdBy: ctx.userId ?? null,
    }).returning({ id: netProfiles.id });
    return novo.id;
  });
}

/**
 * Tira o perfil do bem (soft delete: o histórico fica). Recusa se outro
 * equipamento passa por ele — tirar deixaria aquele sem caminho.
 */
export async function removerPerfil(ctx: AuditContext, assetId: number) {
  const orgId = ctx.orgId!;
  return withAudit(ctx, async (tx) => {
    const [p] = await tx.select({ id: netProfiles.id }).from(netProfiles)
      .where(and(eq(netProfiles.assetId, assetId), eq(netProfiles.organizationId, orgId), vivo));
    if (!p) return false;
    const dependentes = await tx.select({ host: netProfiles.host }).from(netProfiles)
      .where(and(eq(netProfiles.jumpProfileId, p.id), vivo));
    if (dependentes.length) {
      throw new Error(`Outros equipamentos passam por este (${dependentes.map((d) => d.host).join(", ")}). `
        + "Troque o intermediário deles antes.");
    }
    await tx.update(netProfiles).set({ deletedAt: new Date(), deletedBy: ctx.userId ?? null, updatedBy: ctx.userId ?? null })
      .where(and(eq(netProfiles.organizationId, orgId), eq(netProfiles.id, p.id)));
    return true;
  });
}

// ----------------------------------------------------------- importação

export type { Situacao };

export type LinhaDaPrevia = {
  linha: number;
  nome: string | null;
  host: string | null;
  plataforma: string | null;
  protocolo: string | null;
  porta: number | null;
  bem: { id: number; nome: string; tombamento: string | null } | null;
  situacao: Situacao;
  mensagem: string | null;
  avisos: string[];
  intermediario: string | null;
};

export type Previa = {
  linhas: LinhaDaPrevia[];
  contagem: Partial<Record<Situacao, number>>;
};

const minusculo = (v: string) => v.trim().toLowerCase();

type Bem = { id: number; name: string; tag: string | null } & Parameters<typeof alcanca>[1];

/**
 * Casa cada linha lida com um bem e diz o que vai acontecer com ela. Não grava.
 *
 * O bem é achado, nesta ordem: pelo tombamento; pelo endereço, se já houver
 * perfil com ele (é a reimportação do mesmo arquivo); pelo nome exato do bem.
 * Bem fora da vista de quem importa conta como não achado — a prévia não pode
 * servir para descobrir o que existe em outra área.
 */
export async function previaDaImportacao(
  orgId: number, escopo: Escopo, leitura: Leitura, opcoes: { atualizar: boolean },
): Promise<Previa & { aplicar: { linha: LinhaDaPrevia; perfil: PerfilDeRede; perfilAtual: number | null; intermediario: string | null }[] }> {
  const validas = leitura.linhas.filter((l) => l.resultado.ok);
  const tags = [...new Set(validas.map((l) => l.tombamento).filter((t): t is string => !!t).map(minusculo))];
  const nomes = [...new Set(validas.map((l) => l.nome).filter((t): t is string => !!t).map(minusculo))];
  const hosts = [...new Set(validas.flatMap((l) => (l.resultado.ok ? [l.resultado.perfil.host] : [])))];

  const colunas = { id: assets.id, name: assets.name, tag: assets.assetTag, ...recorteDoBem };
  const daOrg = and(eq(assets.organizationId, orgId), isNull(assets.deletedAt));
  const [porTag, porNome, perfisPorHost] = await Promise.all([
    tags.length ? db.select(colunas).from(assets).where(and(daOrg, inArray(sql`lower(${assets.assetTag})`, tags))) : [],
    nomes.length ? db.select(colunas).from(assets).where(and(daOrg, inArray(sql`lower(${assets.name})`, nomes))) : [],
    hosts.length
      ? db.select({ ...colunas, perfilId: netProfiles.id, host: netProfiles.host })
        .from(netProfiles).innerJoin(assets, eq(assets.id, netProfiles.assetId))
        .where(and(eq(netProfiles.organizationId, orgId), vivo, ne(netProfiles.protocol, "serial"), inArray(netProfiles.host, hosts)))
      : [],
  ]);
  const mapaTag = new Map<string, Bem>();
  for (const b of porTag) if (b.tag) mapaTag.set(minusculo(b.tag), b);
  const mapaNome = new Map<string, Bem[]>();
  for (const b of porNome) mapaNome.set(minusculo(b.name), [...(mapaNome.get(minusculo(b.name)) ?? []), b]);
  const donoDoHost = new Map(perfisPorHost.map((p) => [p.host, p]));

  // perfil que cada bem já tem
  const candidatos = [...new Set([...porTag, ...porNome, ...perfisPorHost].map((b) => b.id))];
  const perfisDosBens = candidatos.length
    ? await db.select({ assetId: netProfiles.assetId, id: netProfiles.id }).from(netProfiles)
      .where(and(eq(netProfiles.organizationId, orgId), vivo, inArray(netProfiles.assetId, candidatos)))
    : [];
  const perfilDoBem_ = new Map(perfisDosBens.map((p) => [p.assetId, p.id]));

  const bensNoArquivo = new Set<number>();
  const hostsNoArquivo = new Set<string>();
  const linhas: LinhaDaPrevia[] = [];
  const aplicar: { linha: LinhaDaPrevia; perfil: PerfilDeRede; perfilAtual: number | null; intermediario: string | null }[] = [];

  for (const l of leitura.linhas) {
    const base: LinhaDaPrevia = {
      linha: l.linha, nome: l.nome, host: null, plataforma: null, protocolo: null, porta: null,
      bem: null, situacao: "invalido", mensagem: null, avisos: [...l.avisos], intermediario: l.intermediario,
    };
    if (!l.resultado.ok) {
      linhas.push({ ...base, mensagem: l.resultado.erros.join(" ") });
      continue;
    }
    const perfil = l.resultado.perfil;
    const linha: LinhaDaPrevia = {
      ...base, host: perfil.host, plataforma: perfil.platform, protocolo: perfil.protocol,
      porta: perfil.port,
    };
    const visivel = (b: Bem | undefined) => (b && modoDoItem(escopo, b) !== "fora" ? b : undefined);

    let bem: Bem | undefined = l.tombamento ? visivel(mapaTag.get(minusculo(l.tombamento))) : undefined;
    if (!bem && perfil.protocol !== "serial") bem = visivel(donoDoHost.get(perfil.host));
    if (!bem && l.nome) {
      const iguais = (mapaNome.get(minusculo(l.nome)) ?? []).filter((b) => visivel(b));
      if (iguais.length > 1) {
        linhas.push({ ...linha, situacao: "ambiguo", mensagem: `${iguais.length} bens com o nome "${l.nome}": use o tombamento.` });
        continue;
      }
      bem = iguais[0];
    }
    if (!bem) {
      linhas.push({ ...linha, situacao: "sem-bem",
        mensagem: "Nenhum bem com esse tombamento ou nome na sua área. Cadastre o bem antes ou acerte o arquivo." });
      continue;
    }
    linha.bem = { id: bem.id, nome: bem.name, tombamento: bem.tag };

    if (modoDoItem(escopo, bem) !== "alterar") {
      linhas.push({ ...linha, situacao: "so-consulta", mensagem: "Bem de outra área: quem cadastra o perfil é a área responsável." });
      continue;
    }
    if (bensNoArquivo.has(bem.id) || (perfil.protocol !== "serial" && hostsNoArquivo.has(perfil.host))) {
      linhas.push({ ...linha, situacao: "repetido-no-arquivo", mensagem: "O mesmo bem ou endereço já apareceu antes no arquivo." });
      continue;
    }
    const dono = perfil.protocol !== "serial" ? donoDoHost.get(perfil.host) : undefined;
    if (dono && dono.id !== bem.id) {
      linhas.push({ ...linha, situacao: "endereco-de-outro-bem",
        mensagem: alcanca(escopo, dono)
          ? `O endereço já é do bem "${dono.name}"${dono.tag ? ` (${dono.tag})` : ""}.`
          : "O endereço já está em outro bem, fora da sua área." });
      continue;
    }
    bensNoArquivo.add(bem.id);
    if (perfil.protocol !== "serial") hostsNoArquivo.add(perfil.host);

    const perfilAtual = perfilDoBem_.get(bem.id) ?? null;
    if (perfilAtual && !opcoes.atualizar) {
      linhas.push({ ...linha, situacao: "ja-tem-perfil", mensagem: "Marque \"atualizar os que já têm perfil\" para trocar." });
      continue;
    }
    const final = { ...linha, situacao: (perfilAtual ? "atualizar" : "novo") as Situacao };
    linhas.push(final);
    aplicar.push({ linha: final, perfil, perfilAtual, intermediario: l.intermediario });
  }

  const contagem: Partial<Record<Situacao, number>> = {};
  for (const l of linhas) contagem[l.situacao] = (contagem[l.situacao] ?? 0) + 1;
  return { linhas, contagem, aplicar };
}

export type ResultadoDaImportacao = {
  criados: number; atualizados: number; pulados: number;
  intermediarios: number; avisos: string[];
};

/**
 * Grava a importação. Refaz a prévia aqui dentro — a da tela é só para o
 * técnico ver, nunca a fonte do que se grava. `conferir` é a última palavra
 * sobre a área de cada bem (o guarda das ações).
 *
 * Na atualização, o arquivo acrescenta e corrige: campo vazio no arquivo não
 * apaga o que já estava no perfil.
 */
export async function importarPerfis(
  ctx: AuditContext, escopo: Escopo, leitura: Leitura, opcoes: { atualizar: boolean },
  conferir?: (assetId: number) => Promise<string | null>,
): Promise<ResultadoDaImportacao> {
  const orgId = ctx.orgId!;
  const previa = await previaDaImportacao(orgId, escopo, leitura, opcoes);
  const r: ResultadoDaImportacao = { criados: 0, atualizados: 0, pulados: 0, intermediarios: 0, avisos: [] };
  r.pulados = previa.linhas.length - previa.aplicar.length;

  const liberadas: typeof previa.aplicar = [];
  for (const a of previa.aplicar) {
    const recusa = conferir ? await conferir(a.linha.bem!.id) : null;
    if (recusa) { r.pulados++; r.avisos.push(`Linha ${a.linha.linha}: ${recusa}`); continue; }
    liberadas.push(a);
  }

  await withAudit(ctx, async (tx) => {
    const idDaLinha = new Map<number, number>(); // linha → id do perfil
    for (const a of liberadas) {
      const p = a.perfil;
      const quem = { updatedBy: ctx.userId ?? null, updatedAt: new Date() };
      if (a.perfilAtual) {
        await tx.update(netProfiles).set({
          platform: p.platform, host: p.host, protocol: p.protocol, port: p.port, serialBaud: p.serialBaud,
          ...(p.username ? { username: p.username } : {}),
          ...(p.hostKeyFingerprint ? { hostKeyFingerprint: p.hostKeyFingerprint } : {}),
          ...(p.credentialRef ? { credentialRef: p.credentialRef } : {}),
          ...(p.notes ? { notes: p.notes } : {}),
          ...(p.legacyAlgorithms ? { legacyAlgorithms: true } : {}),
          ...(p.readOnly ? { readOnly: true } : {}),
          ...quem,
        }).where(and(eq(netProfiles.organizationId, orgId), eq(netProfiles.id, a.perfilAtual)));
        idDaLinha.set(a.linha.linha, a.perfilAtual);
        r.atualizados++;
      } else {
        const [novo] = await tx.insert(netProfiles).values({
          ...p, organizationId: orgId, assetId: a.linha.bem!.id, createdBy: ctx.userId ?? null, ...quem,
        }).returning({ id: netProfiles.id });
        idDaLinha.set(a.linha.linha, novo.id);
        r.criados++;
      }
    }

    // Intermediários por último: podem apontar para um perfil do próprio arquivo.
    const doArquivo = new Map<string, number>();
    for (const a of liberadas) {
      const id = idDaLinha.get(a.linha.linha)!;
      for (const k of [a.linha.nome, a.linha.host, a.linha.bem?.nome, a.linha.bem?.tombamento]) {
        if (k && !doArquivo.has(minusculo(k))) doArquivo.set(minusculo(k), id);
      }
    }
    for (const a of liberadas) {
      if (!a.intermediario) continue;
      const id = idDaLinha.get(a.linha.linha)!;
      if (a.perfil.protocol === "serial") {
        r.avisos.push(`Linha ${a.linha.linha}: conexão serial não usa intermediário; ignorado.`);
        continue;
      }
      let jumpId = doArquivo.get(minusculo(a.intermediario)) ?? null;
      if (!jumpId) {
        const [j] = await tx.select({ id: netProfiles.id }).from(netProfiles)
          .innerJoin(assets, eq(assets.id, netProfiles.assetId))
          .where(and(eq(netProfiles.organizationId, orgId), vivo, or(
            eq(netProfiles.host, minusculo(a.intermediario)),
            sql`lower(${assets.assetTag}) = ${minusculo(a.intermediario)}`,
          ))).limit(1);
        jumpId = j?.id ?? null;
      }
      if (!jumpId || jumpId === id) {
        r.avisos.push(`Linha ${a.linha.linha}: intermediário "${a.intermediario}" não encontrado; o perfil ficou sem.`);
        continue;
      }
      try {
        await conferirIntermediario(tx, orgId, escopo, id, jumpId);
      } catch (e) {
        r.avisos.push(`Linha ${a.linha.linha}: ${(e as Error).message} O perfil ficou sem intermediário.`);
        continue;
      }
      await tx.update(netProfiles).set({ jumpProfileId: jumpId }).where(and(eq(netProfiles.organizationId, orgId), eq(netProfiles.id, id)));
      r.intermediarios++;
    }
  });
  return r;
}
