import { describe, it, expect, beforeAll } from "vitest";
import { db } from "@/db";
import {
  accessories, accessoryCheckouts, assets, checkoutAcceptances, movements, people, requests,
} from "@/db/schema";
import {
  identidadeDe, itensComigo, meusTermos, ehMeuTermo, minhasSolicitacoes, type Identidade,
} from "@/modules/comigo";
import { recusaDoTermo } from "@/lib/guarda";
import { criarCenario, criarUsuarioComPapel, type Cenario } from "../fabrica";

/**
 * A tela "Comigo" (PERF-06): o colaborador vê o que está com ele — como
 * usuário ou como a pessoa do cadastro ligada à conta —, os próprios termos e
 * as próprias solicitações, sem `asset:view`. O termo de outro continua
 * fechado para quem não tem a permissão.
 */
describe.skipIf(!process.env.SIGPAT_TESTE_BANCO)("o que está comigo", () => {
  let c: Cenario;
  let colaborador: Awaited<ReturnType<typeof criarUsuarioComPapel>>;
  let vizinho: Awaited<ReturnType<typeof criarUsuarioComPapel>>;
  let eu: Identidade;
  const id: Record<string, number> = {};

  beforeAll(async () => {
    c = await criarCenario("Entidade do Comigo");
    colaborador = await criarUsuarioComPapel(c.org.id, "Colaborador");
    vizinho = await criarUsuarioComPapel(c.org.id, "Colaborador vizinho");

    const [minhaPessoa] = await db.insert(people).values({
      organizationId: c.org.id, name: "Colaborador com login", type: "colaborador", userId: colaborador.usuario.id,
    }).returning({ id: people.id });
    const [outraPessoa] = await db.insert(people).values({
      organizationId: c.org.id, name: "Pessoa sem conta", type: "colaborador",
    }).returning({ id: people.id });
    id.minhaPessoa = minhaPessoa.id;
    id.outraPessoa = outraPessoa.id;

    const bem = async (nome: string, tipo: "user" | "person" | null, para: number | null) => {
      const [a] = await db.insert(assets).values({
        organizationId: c.org.id, assetTag: `CM-${nome}`, name: nome, locationId: c.locais.filialA.id,
        statusId: c.status.disponivel.id, assignedToType: tipo, assignedToId: para,
      }).returning({ id: assets.id });
      return a.id;
    };
    id.comoUsuario = await bem("notebook", "user", colaborador.usuario.id);
    id.comoPessoa = await bem("celular", "person", minhaPessoa.id);
    id.doVizinho = await bem("monitor", "user", vizinho.usuario.id);
    id.deOutraPessoa = await bem("teclado", "person", outraPessoa.id);
    id.livre = await bem("impressora", null, null);

    const [acessorio] = await db.insert(accessories).values({
      organizationId: c.org.id, name: "Mouse", qty: 10,
    }).returning({ id: accessories.id });
    const emprestar = async (tipo: "user" | "person", para: number, devolvido = false) => {
      await db.insert(accessoryCheckouts).values({
        organizationId: c.org.id, accessoryId: acessorio.id, assignedToType: tipo, assignedToId: para,
        checkedInAt: devolvido ? new Date() : null,
      });
    };
    await emprestar("person", minhaPessoa.id);
    await emprestar("user", colaborador.usuario.id, true); // já devolvido: não conta
    await emprestar("user", vizinho.usuario.id);

    // termo de entrega ao usuário: o aceite não guarda o responsável, a movimentação guarda
    const termo = async (para: { tipo: "user" | "person"; id: number }, itemId: number) => {
      const [m] = await db.insert(movements).values({
        organizationId: c.org.id, movementType: "checkout", itemType: "asset", itemId,
        toType: para.tipo, toId: para.id,
      }).returning({ id: movements.id });
      const [t] = await db.insert(checkoutAcceptances).values({
        organizationId: c.org.id, movementId: m.id, itemType: "asset", itemId,
        assignedToId: para.tipo === "person" ? para.id : null,
      }).returning({ id: checkoutAcceptances.id });
      return t.id;
    };
    id.termoComoUsuario = await termo({ tipo: "user", id: colaborador.usuario.id }, id.comoUsuario);
    id.termoComoPessoa = await termo({ tipo: "person", id: minhaPessoa.id }, id.comoPessoa);
    id.termoDoVizinho = await termo({ tipo: "user", id: vizinho.usuario.id }, id.doVizinho);
    id.termoDeOutraPessoa = await termo({ tipo: "person", id: outraPessoa.id }, id.deOutraPessoa);

    await db.insert(requests).values([
      { organizationId: c.org.id, requesterId: colaborador.usuario.id, itemName: "Cadeira", qty: 1 },
      { organizationId: c.org.id, requesterId: vizinho.usuario.id, itemName: "Mesa", qty: 1 },
    ]);

    eu = await identidadeDe(c.org.id, colaborador.usuario.id);
  });

  it("a identidade junta a conta e a pessoa do cadastro ligada a ela", () => {
    expect(eu).toEqual({ userId: colaborador.usuario.id, pessoas: [id.minhaPessoa] });
  });

  it("lista os bens e os acessórios que estão com ele, em qualquer das duas formas", async () => {
    const { bens, avulsos } = await itensComigo(c.org.id, eu);
    expect(bens.map((b) => b.id).sort()).toEqual([id.comoUsuario, id.comoPessoa].sort());
    expect(avulsos).toHaveLength(1); // o devolvido e o do vizinho ficam de fora
  });

  it("lista só os próprios termos", async () => {
    const termos = await meusTermos(c.org.id, eu);
    expect(termos.map((t) => t.id).sort()).toEqual([id.termoComoUsuario, id.termoComoPessoa].sort());
    expect(await ehMeuTermo(c.org.id, id.termoComoUsuario, eu)).toBe(true);
    expect(await ehMeuTermo(c.org.id, id.termoComoPessoa, eu)).toBe(true);
    expect(await ehMeuTermo(c.org.id, id.termoDoVizinho, eu)).toBe(false);
    expect(await ehMeuTermo(c.org.id, id.termoDeOutraPessoa, eu)).toBe(false);
  });

  it("sem asset:view, abre o próprio termo e não abre o dos outros", async () => {
    expect(await recusaDoTermo(colaborador.sessao, id.termoComoUsuario)).toBeNull();
    expect(await recusaDoTermo(colaborador.sessao, id.termoComoPessoa)).toBeNull();
    expect(await recusaDoTermo(colaborador.sessao, id.termoDoVizinho)).toBe("Este termo não é seu.");
    expect(await recusaDoTermo(colaborador.sessao, id.termoDeOutraPessoa)).toBe("Este termo não é seu.");
  });

  it("lista só as próprias solicitações", async () => {
    const minhas = await minhasSolicitacoes(c.org.id, colaborador.usuario.id);
    expect(minhas.map((s) => s.item)).toEqual(["Cadeira"]);
  });

  it("sem pessoa ligada, a identidade é só a conta", async () => {
    const dele = await identidadeDe(c.org.id, vizinho.usuario.id);
    expect(dele.pessoas).toEqual([]);
    const { bens } = await itensComigo(c.org.id, dele);
    expect(bens.map((b) => b.id)).toEqual([id.doVizinho]);
  });
});
