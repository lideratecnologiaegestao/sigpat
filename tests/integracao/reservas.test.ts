import { describe, it, expect, beforeAll } from "vitest";
import { and, eq, isNull } from "drizzle-orm";
import { db } from "@/db";
import { assets, reservas, notifications } from "@/db/schema";
import {
  criarReserva, confirmarReserva, cancelarReserva, promoverFila, conflitos,
} from "@/modules/reservas";
import { criarCenario, criarUsuarioComPapel, type Cenario } from "../fabrica";

describe.skipIf(!process.env.SIGPAT_TESTE_BANCO)("agenda e fila de reservas", () => {
  let c: Cenario;
  let bemId: number;
  let quemPediu: number;

  const inicio = new Date("2026-09-06T09:00:00");
  const fim = new Date("2026-09-06T12:00:00");

  beforeAll(async () => {
    c = await criarCenario("Igreja da Agenda");
    const [a] = await db.insert(assets).values({
      organizationId: c.org.id, assetTag: "AG-001", name: "Projetor",
      locationId: c.locais.matriz.id, departmentId: c.deptos.midia.id,
      statusId: c.status.disponivel.id,
    }).returning({ id: assets.id });
    bemId = a.id;

    const { usuario } = await criarUsuarioComPapel(c.org.id, "Solicitante");
    quemPediu = usuario.id;
  });

  const pedir = (de: Date, ate: Date, userId: number | null = null) => criarReserva(
    { ...c.ctx, userId },
    { itemType: "asset", itemId: bemId, toType: "user", toId: quemPediu, inicio: de, fim: ate },
  );

  it("recusa período invertido", async () => {
    await expect(pedir(fim, inicio)).rejects.toThrow(/depois do início/i);
  });

  it("primeira reserva nasce aguardando aprovação", async () => {
    const r = await pedir(inicio, fim);
    expect(r.status).toBe("solicitada");
    await confirmarReserva(c.ctx, r.id);
  });

  it("encostar não é conflito — duas reservas seguidas convivem", async () => {
    const colisoes = await conflitos(c.org.id, "asset", bemId, fim, new Date("2026-09-06T14:00:00"));
    expect(colisoes).toHaveLength(0);
  });

  it("o período ocupado joga a segunda para a fila em vez de recusar", async () => {
    const segunda = await pedir(new Date("2026-09-06T10:00:00"), new Date("2026-09-06T11:00:00"), quemPediu);
    expect(segunda.status).toBe("fila");
  });

  it("cancelar libera o período, promove a fila e avisa quem esperava", async () => {
    const [confirmada] = await db.select({ id: reservas.id }).from(reservas).where(and(
      eq(reservas.organizationId, c.org.id),
      eq(reservas.status, "confirmada"),
      isNull(reservas.deletedAt),
    ));
    await cancelarReserva(c.ctx, confirmada.id, "teste");

    const promovidos = await promoverFila(c.ctx, "asset", bemId);
    expect(promovidos).toBe(1);

    const naFila = await db.select({ id: reservas.id }).from(reservas).where(and(
      eq(reservas.organizationId, c.org.id),
      eq(reservas.status, "fila"),
      isNull(reservas.deletedAt),
    ));
    expect(naFila).toHaveLength(0);

    // O ponto do teste: a fila andava em silêncio, e quem esperava só
    // descobria a vaga se abrisse a agenda por acaso.
    const avisos = await db.select().from(notifications).where(and(
      eq(notifications.organizationId, c.org.id),
      eq(notifications.type, "reserva_promovida"),
      isNull(notifications.deletedAt),
    ));
    expect(avisos.length).toBeGreaterThan(0);
    expect(avisos.some((a) => a.userId === quemPediu)).toBe(true);
    expect(avisos[0].body).toContain("Projetor");
  });
});
