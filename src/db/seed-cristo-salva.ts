/**
 * Carga da rede "Comunidade Evangélica Cristo Salva".
 *
 *   npx tsx src/db/seed-cristo-salva.ts
 *
 * Monta uma organização inteira: sede nacional em Brasília, cinco subsedes
 * regionais, a capital de cada estado e congregações de bairro e de interior —
 * cada unidade com membros, usuários dos doze grupos, bens, estoque, veículos e
 * o imóvel onde funciona, próprio ou alugado, com contrato e vencimento.
 *
 * Roda **numa transação só**: ou a rede inteira entra, ou nada entra. Com os
 * gatilhos de auditoria ligados, cada linha inserida também gera a sua linha na
 * trilha — é o custo de o sistema não ter caminho que escape da auditoria, e
 * está certo assim.
 */
process.loadEnvFile(".env");

// `import type` é apagado na compilação, então não dispara a avaliação do
// módulo — o que importa aqui, porque `./index` monta a conexão ao ser
// avaliado e precisa do .env já carregado. O resto entra por importação
// dinâmica dentro do `main`, depois do `loadEnvFile`.
import type * as Schema from "./schema";
import {
  REGIOES, GRUPOS, CATEGORIAS, BENS, CONSUMIVEIS, ACESSORIOS, VEICULOS,
  NOMES, SOBRENOMES, TIPOS_PESSOA, LOCADORES,
  type BemDef,
} from "./dados-cristo-salva";

const SLUG = "cristo-salva";
const DOMINIO = "cristosalva.org.br";
/** Senha única de todos os usuários criados. Demonstração, não produção. */
const SENHA = process.env.SEED_SENHA ?? "CristoSalva@2026";

/**
 * Sorteio determinístico: a mesma carga produz sempre os mesmos dados, o que
 * torna o resultado conferível e a conversa sobre ele possível.
 */
let semente = 20260810;
const aleatorio = () => {
  semente = (semente * 1103515245 + 12345) % 2147483648;
  return semente / 2147483648;
};
const entre = (min: number, max: number) => min + Math.floor(aleatorio() * (max - min + 1));
const um = <T>(lista: T[]): T => lista[Math.floor(aleatorio() * lista.length)];
const dinheiro = (v: number) => String(Math.round(v * 100) / 100);

const hoje = new Date();
const dias = (n: number) => new Date(hoje.getTime() + n * 86_400_000);
const anos = (n: number) => new Date(hoje.getFullYear() + n, hoje.getMonth(), hoje.getDate(), 12);

type Porte = "nacional" | "regional" | "capital" | "congregacao";
type Unidade = { id: number; nome: string; slug: string; porte: Porte; cidade: string; uf: string };

async function main() {
  const inicio = Date.now();

  const { eq } = await import("drizzle-orm");
  const { hash } = await import("@node-rs/argon2");
  const { db } = await import("./index");
  const s = await import("./schema") as unknown as typeof Schema;
  const { withAudit } = await import("./context");
  const { slugify } = await import("../lib/utils");

  const [existente] = await db.select({ id: s.organizations.id })
    .from(s.organizations).where(eq(s.organizations.slug, SLUG));
  if (existente) {
    console.error(
      `A organização "${SLUG}" já existe (id ${existente.id}).\n`
      + "Nada foi alterado. Para recarregar, use outro slug ou limpe a organização antes.",
    );
    process.exit(1);
  }

  // Um hash só, reaproveitado: Argon2id leva ~100 ms por senha, e mil e
  // duzentos usuários com a mesma senha de demonstração não justificam duas
  // horas de CPU.
  const senhaHash = await hash(SENHA);

  const contagem = {
    unidades: 0, departamentos: 0, grupos: 0, pessoas: 0, usuarios: 0,
    bens: 0, consumiveis: 0, acessorios: 0, veiculos: 0, imoveis: 0,
    licencas: 0, manutencoes: 0, alugueis: 0, emprestimos: 0,
  };

  await withAudit({ requestId: "carga:cristo-salva", ip: "127.0.0.1" }, async (tx) => {
    // ---------------------------------------------------------- organização
    const [org] = await tx.insert(s.organizations).values({
      name: "Comunidade Evangélica Cristo Salva",
      slug: SLUG,
      type: "church",
      naturezaJuridica: "igreja",
      regimeTributario: "imune",
      document: "12.345.678/0001-90",
      address: "SGAS 915, Lote 69 — Asa Sul, Brasília/DF, 70390-150",
      settings: { showValues: true, contabilAtivo: true, alertsEnabled: false },
    }).returning();
    const orgId = org.id;

    // ------------------------------------------------------------ catálogos
    const status = await tx.insert(s.statusLabels).values([
      { organizationId: orgId, name: "Disponível", type: "deployable", color: "#16a34a", defaultLabel: true, showInNav: true },
      { organizationId: orgId, name: "Em uso", type: "deployable", color: "#2563eb", showInNav: true },
      { organizationId: orgId, name: "Em manutenção", type: "pending", color: "#d97706", showInNav: true },
      { organizationId: orgId, name: "Baixado", type: "archived", color: "#dc2626" },
    ]).returning();
    const stDisponivel = status[0].id;
    const stEmUso = status[1].id;
    const stManutencao = status[2].id;

    const categorias = await tx.insert(s.categories).values(
      CATEGORIAS.map((nome) => ({
        organizationId: orgId, name: nome,
        kind: (nome === "Veículos" ? "vehicle" : nome === "Imóveis" ? "real_estate" : "asset") as "asset",
        requireAcceptance: nome === "Instrumentos musicais" || nome === "Áudio e vídeo",
      })),
    ).returning();
    const catPorNome = new Map(categorias.map((c) => [c.name, c.id]));

    const [fabricante] = await tx.insert(s.manufacturers).values({
      organizationId: orgId, name: "Diversos",
    }).returning();

    const fornecedores = await tx.insert(s.suppliers).values([
      { organizationId: orgId, name: "Casa do Músico Ltda.", phone: "(11) 3030-1000" },
      { organizationId: orgId, name: "Áudio Pro Distribuidora", phone: "(21) 3040-2000" },
      { organizationId: orgId, name: "InfoSul Informática", phone: "(51) 3050-3000" },
      { organizationId: orgId, name: "Móveis Bethel", phone: "(31) 3060-4000" },
    ]).returning();

    // Tipos de pessoa da rede, na lista cadastrável do sistema
    await tx.insert(s.tipos).values(
      TIPOS_PESSOA.map((t, i) => ({
        organizationId: orgId, dominio: "person_type", codigo: t.codigo, rotulo: t.rotulo,
        ordem: i, ativo: true, padrao: t.codigo === "membro",
      })),
    );

    // ---------------------------------------------------------- departamentos
    const departamentos = await tx.insert(s.departments).values(
      GRUPOS.map((g) => ({ organizationId: orgId, name: g.departamento })),
    ).returning();
    const deptoPorNome = new Map(departamentos.map((d) => [d.name, d.id]));
    contagem.departamentos = departamentos.length;

    // ------------------------------------------------------------- unidades
    const unidades: Unidade[] = [];

    const [nacional] = await tx.insert(s.locations).values({
      organizationId: orgId, name: "Sede Nacional — Brasília", type: "branch", code: "SEDE-DF",
      address: "SGAS 915, Lote 69 — Asa Sul, Brasília/DF",
    }).returning();
    unidades.push({ id: nacional.id, nome: nacional.name, slug: "sede-nacional", porte: "nacional", cidade: "Brasília", uf: "DF" });

    for (const regiao of REGIOES) {
      const [sub] = await tx.insert(s.locations).values({
        organizationId: orgId, name: `Subsede ${regiao.nome}`, type: "branch",
        parentId: nacional.id, code: `SUB-${slugify(regiao.nome).toUpperCase()}`,
        address: `${regiao.sede} — sede regional`,
      }).returning();
      unidades.push({
        id: sub.id, nome: sub.name, slug: slugify(regiao.nome), porte: "regional",
        cidade: regiao.sede, uf: "—",
      });

      for (const capital of regiao.capitais) {
        const [cap] = await tx.insert(s.locations).values({
          organizationId: orgId, name: `Igreja Sede ${capital.cidade}/${capital.uf}`, type: "branch",
          parentId: sub.id, code: `SEDE-${capital.uf}`,
          address: `${capital.cidade}/${capital.uf}`,
        }).returning();
        unidades.push({
          id: cap.id, nome: cap.name, slug: slugify(`${capital.cidade}-${capital.uf}`),
          porte: "capital", cidade: capital.cidade, uf: capital.uf,
        });

        for (const cong of capital.congregacoes) {
          const [c] = await tx.insert(s.locations).values({
            organizationId: orgId, name: `Congregação ${cong.nome} — ${capital.uf}`, type: "branch",
            parentId: cap.id, address: `${cong.bairro}, ${capital.cidade}/${capital.uf}`,
          }).returning();
          unidades.push({
            id: c.id, nome: c.name, slug: slugify(`${cong.nome}-${capital.uf}`),
            porte: "congregacao", cidade: capital.cidade, uf: capital.uf,
          });
        }
      }
    }
    contagem.unidades = unidades.length;

    // ---------------------------------------------------- grupos e permissões
    // O catálogo de permissões é global: reaproveita o que existe e cria o que
    // faltar, para a carga não depender de o seed principal ter rodado.
    const catalogo = await tx.select({ id: s.permissions.id, resource: s.permissions.resource, action: s.permissions.action })
      .from(s.permissions);
    const permPorChave = new Map(catalogo.map((p) => [`${p.resource}:${p.action}`, p.id]));
    const faltando = [...new Set(GRUPOS.flatMap((g) => g.permissoes))].filter((c) => !permPorChave.has(c));
    if (faltando.length) {
      const novas = await tx.insert(s.permissions).values(
        faltando.map((c) => {
          const [resource, action] = c.split(":");
          return { resource, action, label: c };
        }),
      ).returning();
      for (const p of novas) permPorChave.set(`${p.resource}:${p.action}`, p.id);
    }

    const papeis = await tx.insert(s.roles).values(
      GRUPOS.map((g) => ({
        organizationId: orgId, name: g.nome, slug: g.chave,
        description: `Grupo da rede — ${g.departamento}`,
      })),
    ).returning();
    const papelPorChave = new Map(papeis.map((p, i) => [GRUPOS[i].chave, p.id]));
    contagem.grupos = papeis.length;

    for (const g of GRUPOS) {
      const roleId = papelPorChave.get(g.chave)!;
      await tx.insert(s.rolePermissions).values(
        g.permissoes.map((c) => ({ roleId, permissionId: permPorChave.get(c)! })),
      );

      /*
       * A abrangência do grupo diz o **assunto**: o louvor responde pelos
       * instrumentos, a mídia pelo áudio e vídeo. De qual igreja é cada pessoa
       * quem diz é o vínculo dela com a unidade, logo abaixo — por isso doze
       * grupos bastam para uma rede de quase cem congregações.
       */
      const departmentId = g.soDoDepartamento ? deptoPorNome.get(g.departamento) ?? null : null;
      const categoryId = g.categoria ? catPorNome.get(g.categoria) ?? null : null;
      if (departmentId || categoryId) {
        await tx.insert(s.roleScopes).values({
          organizationId: orgId, roleId, departmentId, categoryId,
          descricao: g.categoria ? `${g.departamento} — ${g.categoria}` : g.departamento,
        });
      }
    }

    // ------------------------------------------------- pessoas e usuários
    let nPessoa = 0;
    for (const u of unidades) {
      const deptoIds = GRUPOS.map((g) => deptoPorNome.get(g.departamento)!);

      // 25 membros por unidade, distribuídos entre os ministérios
      const pessoas = Array.from({ length: 25 }, (_, i) => {
        nPessoa++;
        const nome = `${um(NOMES)} ${um(SOBRENOMES)} ${um(SOBRENOMES)}`;
        const grupo = GRUPOS[i % GRUPOS.length];
        const ehCondutor = i % 25 === 0 || i % 25 === 7;
        return {
          organizationId: orgId,
          name: nome,
          type: i < GRUPOS.length ? grupo.tipoPessoa : "membro",
          document: String(10_000_000_000 + nPessoa * 7).slice(0, 11),
          email: `membro${nPessoa}@${DOMINIO}`,
          phone: `(${entre(11, 99)}) 9${entre(1000, 9999)}-${entre(1000, 9999)}`,
          registration: `M-${String(nPessoa).padStart(5, "0")}`,
          departmentId: deptoIds[i % deptoIds.length],
          ...(ehCondutor ? {
            cnh: String(90_000_000_000 + nPessoa).slice(0, 11),
            cnhCategoria: "D",
            cnhValidade: dias(entre(-60, 900)),
          } : {}),
        };
      });
      await tx.insert(s.people).values(pessoas);
      contagem.pessoas += pessoas.length;

      // um usuário por grupo, preso à sua unidade
      const usuarios = await tx.insert(s.users).values(
        GRUPOS.map((g) => ({
          organizationId: orgId,
          name: `${g.nome} — ${u.cidade}`,
          email: `${g.chave}.${u.slug}@${DOMINIO}`,
          username: `${g.chave}.${u.slug}`,
          passwordHash: senhaHash,
          activated: true,
        })),
      ).returning({ id: s.users.id });

      await tx.insert(s.userRoles).values(
        usuarios.map((usuario, i) => ({
          userId: usuario.id,
          roleId: papelPorChave.get(GRUPOS[i].chave)!,
          // é isto que prende o líder de louvor de Manaus a Manaus
          locationId: u.id,
        })),
      );
      contagem.usuarios += usuarios.length;
    }

    // ------------------------------------------------------------------ bens
    let nBem = 0;
    for (const u of unidades) {
      const doPorte = BENS.filter((b: BemDef) => b.porte.includes(u.porte));
      const linhas: (typeof s.assets.$inferInsert)[] = [];

      for (const b of doPorte) {
        const quantas = b.qtd ?? 1;
        for (let i = 0; i < quantas; i++) {
          nBem++;
          const compra = dias(-entre(90, 2200));
          const grupo = GRUPOS.find((g) => g.categoria === b.categoria);
          linhas.push({
            organizationId: orgId,
            assetTag: `CS-${String(nBem).padStart(6, "0")}`,
            name: quantas > 1 ? `${b.nome} ${i + 1}` : b.nome,
            serial: b.serie ? `SN${String(nBem).padStart(8, "0")}` : null,
            categoryId: catPorNome.get(b.categoria) ?? null,
            manufacturerId: fabricante.id,
            supplierId: um(fornecedores).id,
            statusId: aleatorio() < 0.08 ? stManutencao : stDisponivel,
            locationId: u.id,
            departmentId: grupo ? deptoPorNome.get(grupo.departamento)! : deptoPorNome.get("Secretaria e Colaboradores")!,
            purchaseDate: compra,
            purchaseCost: dinheiro(b.valor * (0.9 + aleatorio() * 0.25)),
            warrantyMonths: 12,
            // contabilidade: vida útil de 10 anos para móveis, 5 para eletrônicos
            vidaUtilMeses: b.categoria === "Mobiliário" ? 120 : 60,
            valorResidual: dinheiro(b.valor * 0.1),
            inicioDepreciacao: compra,
            notes: `Unidade: ${u.nome}`,
          });
        }
      }
      await tx.insert(s.assets).values(linhas);
      contagem.bens += linhas.length;
    }

    // ------------------------------------------------- almoxarifado e acessórios
    for (const u of unidades) {
      await tx.insert(s.consumables).values(
        CONSUMIVEIS.map((c) => ({
          organizationId: orgId, name: c.nome, unit: c.unidade,
          // parte das unidades entra abaixo do mínimo, para o alerta ter o que mostrar
          qty: aleatorio() < 0.25 ? Math.max(0, c.min - entre(1, 3)) : c.saldo + entre(-2, 12),
          minQty: c.min,
          locationId: u.id,
          categoryId: catPorNome.get("Material de escritório") ?? null,
          supplierId: um(fornecedores).id,
        })),
      );
      contagem.consumiveis += CONSUMIVEIS.length;

      await tx.insert(s.accessories).values(
        ACESSORIOS.map((a) => ({
          organizationId: orgId, name: a.nome, qty: a.qtd, minQty: a.min,
          locationId: u.id,
          categoryId: catPorNome.get("Áudio e vídeo") ?? null,
          purchaseCost: dinheiro(entre(40, 320)),
        })),
      );
      contagem.acessorios += ACESSORIOS.length;
    }

    // -------------------------------------------------------------- veículos
    const comVeiculo = unidades.filter((u) => u.porte !== "congregacao");
    let nVeiculo = 0;
    for (const u of comVeiculo) {
      const quantos = u.porte === "nacional" ? 3 : u.porte === "regional" ? 2 : 1;
      for (let i = 0; i < quantos; i++) {
        nVeiculo++;
        const v = VEICULOS[nVeiculo % VEICULOS.length];
        const compra = dias(-entre(200, 2600));
        const letras = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
        const placa = `${um([...letras])}${um([...letras])}${um([...letras])}`
          + `${entre(0, 9)}${um([...letras])}${entre(10, 99)}`;
        await tx.insert(s.vehicles).values({
          organizationId: orgId,
          plate: placa,
          assetTag: `CS-VE-${String(nVeiculo).padStart(4, "0")}`,
          renavam: String(10_000_000_000 + nVeiculo * 137).slice(0, 11),
          chassi: `9BW${String(nVeiculo).padStart(14, "0")}`,
          brand: v.marca, model: v.modelo,
          yearManufacture: 2016 + (nVeiculo % 9),
          yearModel: 2016 + (nVeiculo % 9),
          color: um(["Branco", "Prata", "Preto", "Cinza"]),
          fuel: "diesel", category: v.categoria as "van",
          odometer: entre(12_000, 210_000),
          locationId: u.id,
          categoryId: catPorNome.get("Veículos") ?? null,
          situacao: "disponivel",
          loanable: true,
          cnhCategoriaExigida: v.categoria === "van" ? "D" : "B",
          capacidadeTanque: dinheiro(v.categoria === "van" ? 90 : 55),
          consumoReferencia: dinheiro(v.categoria === "van" ? 8.5 : 11.2),
          // documentos: parte já vencida, para o alerta ter o que mostrar
          crlvExpiry: dias(entre(-90, 320)),
          insuranceExpiry: dias(entre(-45, 300)),
          purchaseDate: compra,
          purchaseCost: dinheiro(v.valor),
          vidaUtilMeses: 60,
          valorResidual: dinheiro(v.valor * 0.2),
          inicioDepreciacao: compra,
          notes: `Frota da unidade ${u.nome} — ${v.lugares} lugares`,
        });
        contagem.veiculos++;
      }
    }

    // --------------------------------------------------------------- imóveis
    for (const [i, u] of unidades.entries()) {
      // A sede nacional e as regionais são próprias; nas demais, dois em cada
      // cinco são alugados — proporção que a rede real costuma ter.
      const proprio = u.porte === "nacional" || u.porte === "regional" || i % 5 < 3;
      const areaTotal = u.porte === "nacional" ? 4200 : u.porte === "regional" ? 1800 : u.porte === "capital" ? 900 : 340;
      const valor = areaTotal * entre(1800, 3400);

      const locador = um(LOCADORES);
      // Vencimentos escalonados: alguns já venceram, outros vencem dentro dos
      // 60 dias do alerta, e a maioria está tranquila.
      const fimContrato = i % 7 === 0 ? dias(-entre(5, 90))
        : i % 7 === 1 ? dias(entre(5, 55))
          : dias(entre(120, 900));

      await tx.insert(s.realEstate).values({
        organizationId: orgId,
        name: `Templo — ${u.nome}`,
        kind: "building",
        registrationNumber: `MAT-${String(100000 + i * 13)}`,
        address: `${u.cidade}/${u.uf}`,
        areaTotal: dinheiro(areaTotal),
        areaBuilt: dinheiro(areaTotal * 0.6),
        locationId: u.id,
        categoryId: catPorNome.get("Imóveis") ?? null,
        occupancy: proprio ? "own" : "rented",
        iptuRegistration: `IPTU-${String(700000 + i * 29)}`,
        ...(proprio
          ? {
            acquisitionDate: anos(-entre(2, 25)),
            acquisitionValue: dinheiro(valor),
            venalValue: dinheiro(valor * 1.15),
          }
          : {
            locador: locador.nome,
            locadorContato: locador.contato,
            contratoInicio: anos(-entre(1, 4)),
            contratoFim: fimContrato,
            aluguelValor: dinheiro(areaTotal * entre(18, 34)),
            aluguelDiaVencimento: entre(1, 28),
            reajusteIndice: um(["IGPM", "IPCA", "INCC"]),
            contratoNotas: "Renovação automática por 12 meses se nenhuma parte se manifestar em 60 dias.",
          }),
        notes: proprio ? "Imóvel próprio, escriturado." : "Imóvel locado.",
      });
      contagem.imoveis++;
      if (!proprio) contagem.alugueis++;
    }

    // -------------------------------------------------------------- licenças
    const licencas = await tx.insert(s.licenses).values([
      { organizationId: orgId, name: "Microsoft 365 Business", seats: 120, expirationDate: dias(25), purchaseCost: "38400.00", categoryId: catPorNome.get("Informática") ?? null },
      { organizationId: orgId, name: "ProPresenter 7", seats: 40, expirationDate: dias(210), purchaseCost: "27600.00", categoryId: catPorNome.get("Áudio e vídeo") ?? null },
      { organizationId: orgId, name: "Antivírus corporativo", seats: 150, expirationDate: dias(12), purchaseCost: "12000.00", categoryId: catPorNome.get("Informática") ?? null },
      { organizationId: orgId, name: "Plataforma de transmissão ao vivo", seats: 35, expirationDate: dias(400), purchaseCost: "18900.00", categoryId: catPorNome.get("Áudio e vídeo") ?? null },
    ]).returning();
    contagem.licencas = licencas.length;

    // ------------------------------------------------------------ manutenção
    const emManutencao = await tx.select({ id: s.assets.id, nome: s.assets.name, local: s.assets.locationId })
      .from(s.assets)
      .where(eq(s.assets.statusId, stManutencao))
      .limit(60);

    if (emManutencao.length) {
      await tx.insert(s.maintenances).values(
        emManutencao.map((a, i) => ({
          organizationId: orgId,
          itemType: "asset",
          itemId: a.id,
          title: `Revisão de ${a.nome}`,
          maintenanceType: i % 3 === 0 ? "preventive" : "repair",
          status: (i % 4 === 0 ? "in_progress" : "scheduled") as "scheduled",
          supplierId: um(fornecedores).id,
          startDate: dias(-entre(5, 60)),
          // parte já passou do prazo: é o que alimenta o alerta de manutenção atrasada
          expectedCompletionDate: dias(i % 3 === 0 ? -entre(1, 25) : entre(5, 40)),
          cost: dinheiro(entre(180, 2600)),
          notes: "Ordem aberta na carga inicial da rede.",
        })),
      );
      contagem.manutencoes = emManutencao.length;
    }

    // ------------------------------------------------- alguns bens emprestados
    const paraEmprestar = await tx.select({ id: s.assets.id, local: s.assets.locationId })
      .from(s.assets).where(eq(s.assets.statusId, stDisponivel)).limit(120);
    const pessoasParaGuarda = await tx.select({ id: s.people.id, depto: s.people.departmentId })
      .from(s.people).limit(120);

    for (const [i, a] of paraEmprestar.entries()) {
      if (i % 3 !== 0) continue;
      const p = pessoasParaGuarda[i % pessoasParaGuarda.length];
      if (!p) break;
      await tx.update(s.assets).set({
        assignedToType: "person", assignedToId: p.id,
        statusId: stEmUso,
        lastCheckout: dias(-entre(5, 90)),
        // uma parte já está atrasada de propósito
        expectedCheckin: dias(i % 9 === 0 ? -entre(2, 30) : entre(10, 60)),
      }).where(eq(s.assets.id, a.id));
      contagem.emprestimos++;
    }

    // ------------------------------------------------------------ contabilidade
    const { semearPlanoDeContas } = await import("./seed-plano");
    await semearPlanoDeContas(tx, orgId, null, "igreja");

    // liga cada categoria à conta do imobilizado que lhe corresponde
    const contas = await tx.select({ id: s.contasContabeis.id, nome: s.contasContabeis.nome })
      .from(s.contasContabeis).where(eq(s.contasContabeis.organizationId, orgId));
    const acha = (t: string) => contas.find((c) => c.nome.toLowerCase().includes(t))?.id ?? null;
    const ligacao: Record<string, number | null> = {
      "Instrumentos musicais": acha("instrumento") ?? acha("máquina"),
      "Áudio e vídeo": acha("máquina") ?? acha("equipamento"),
      "Informática": acha("informática") ?? acha("computador"),
      "Mobiliário": acha("móveis"),
      "Climatização": acha("máquina"),
      "Eletrodomésticos": acha("móveis"),
      "Iluminação": acha("máquina"),
      "Cenografia e figurino": acha("móveis"),
      "Veículos": acha("veícul"),
      "Imóveis": acha("edific"),
    };
    for (const [nomeCat, contaId] of Object.entries(ligacao)) {
      const catId = catPorNome.get(nomeCat);
      if (catId && contaId) {
        await tx.update(s.categories).set({ contaContabilId: contaId }).where(eq(s.categories.id, catId));
      }
    }

    console.log(`  organização ${orgId} montada`);
  });

  const seg = ((Date.now() - inicio) / 1000).toFixed(1);
  console.log(`
✔ Comunidade Evangélica Cristo Salva carregada em ${seg}s

  unidades ............ ${contagem.unidades}
  departamentos ....... ${contagem.departamentos}
  grupos .............. ${contagem.grupos}
  pessoas ............. ${contagem.pessoas}
  usuários ............ ${contagem.usuarios}
  bens móveis ......... ${contagem.bens}
  itens de estoque .... ${contagem.consumiveis}
  acessórios .......... ${contagem.acessorios}
  veículos ............ ${contagem.veiculos}
  imóveis ............. ${contagem.imoveis}  (${contagem.alugueis} alugados)
  licenças ............ ${contagem.licencas}
  ordens de manutenção  ${contagem.manutencoes}
  bens sob guarda ..... ${contagem.emprestimos}

  Acesso: qualquer usuário criado, com a senha "${SENHA}".
  Exemplos: louvor.manaus-am@${DOMINIO} · contabilidade.sede-nacional@${DOMINIO}
`);
  process.exit(0);
}

main().catch((e) => {
  console.error("A carga falhou e nada foi gravado:", e);
  process.exit(1);
});
