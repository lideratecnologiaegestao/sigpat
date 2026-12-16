import { describe, it, expect, beforeAll } from "vitest";
import { db } from "@/db";
import { assets, roleScopes } from "@/db/schema";
import { recusaDeDestino, recusaDosItensDoKit } from "@/lib/guarda";
import { escopoDe } from "@/modules/escopo";
import { criarKit, adicionarItem } from "@/modules/kits";
import { criarCenario, criarUsuarioComPapel, type Cenario } from "../fabrica";

/**
 * SEC-41 e SEC-42: alterar ou devolver confere o DESTINO, e o kit não serve de
 * porta para mexer na peça de outra área. As ações (acessório, imóvel, pessoa,
 * kit, veículo, devolução de bem e de kit) chamam estas duas funções — o teste
 * `tests/seguranca-destino.test.ts` confere que chamam.
 */
describe.skipIf(!process.env.SIGPAT_TESTE_BANCO)("destino e peças do kit (SEC-41, SEC-42)", () => {
  let c: Cenario;
  let sessao: Awaited<ReturnType<typeof criarUsuarioComPapel>>["sessao"];
  let escopo: Awaited<ReturnType<typeof escopoDe>>;

  const bem = async (nome: string, locationId: number) => {
    const [a] = await db.insert(assets).values({
      organizationId: c.org.id, assetTag: `DK-${nome}-${Date.now()}`, name: nome, locationId,
      statusId: c.status.disponivel.id,
    }).returning({ id: assets.id });
    return a.id;
  };

  beforeAll(async () => {
    c = await criarCenario("Destino e Kit");
    const u = await criarUsuarioComPapel(c.org.id, "Altera só a Filial A");
    await db.insert(roleScopes).values({ organizationId: c.org.id, roleId: u.papel.id, locationId: c.locais.filialA.id });
    sessao = u.sessao;
    escopo = await escopoDe(sessao);
  });

  it("SEC-41: o destino da mudança precisa ser da área de quem altera", () => {
    expect(recusaDeDestino(escopo, { locationId: c.locais.filialAA.id })).toBeNull();
    expect(recusaDeDestino(escopo, { locationId: c.locais.filialB.id })).not.toBeNull();
    // devolução num local de outra área também é recusada
    expect(recusaDeDestino(escopo, { locationId: c.locais.matriz.id })).not.toBeNull();
  });

  it("SEC-42: kit da área com todas as peças da área — pode", async () => {
    const kit = await criarKit(c.ctx, { name: "Kit todo na A", codigo: `KA-${Date.now()}`, locationId: c.locais.filialA.id });
    await adicionarItem(c.ctx, { kitId: kit, itemType: "asset", itemId: await bem("notebook-A", c.locais.filialA.id), qty: 1, unidade: "un", obrigatorio: true });
    await adicionarItem(c.ctx, { kitId: kit, itemType: "avulso", descricao: "Cabo", qty: 1, unidade: "un", obrigatorio: false });
    expect(await recusaDosItensDoKit(sessao, escopo, kit)).toBeNull();
  });

  it("SEC-42: kit da área com um bem de OUTRA área — recusa a operação toda", async () => {
    const kit = await criarKit(c.ctx, { name: "Kit com peça da B", codigo: `KB-${Date.now()}`, locationId: c.locais.filialA.id });
    await adicionarItem(c.ctx, { kitId: kit, itemType: "asset", itemId: await bem("projetor-A", c.locais.filialA.id), qty: 1, unidade: "un", obrigatorio: true });
    await adicionarItem(c.ctx, { kitId: kit, itemType: "asset", itemId: await bem("camera-B", c.locais.filialB.id), qty: 1, unidade: "un", obrigatorio: true });
    expect(await recusaDosItensDoKit(sessao, escopo, kit)).toMatch(/peça do kit não é da sua área/);

    // quem altera a organização inteira empresta normalmente
    const geral = await criarUsuarioComPapel(c.org.id, "Sem recorte");
    expect(await recusaDosItensDoKit(geral.sessao, await escopoDe(geral.sessao), kit)).toBeNull();
  });
});
