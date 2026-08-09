import Link from "next/link";
import { notFound } from "next/navigation";
import { and, eq, isNull, asc } from "drizzle-orm";
import { db } from "@/db";
import { reservas } from "@/db/schema";
import { requireUserComEscopo } from "@/lib/auth";
import { alcancaReserva } from "@/modules/escopo";
import { listarAgenda, conflitos, STATUS_ROTULO, type TipoReservavel } from "@/modules/reservas";
import { Alert, Badge, Button, Card } from "@/components/ui";
import { Field, Select, Textarea } from "@/components/form";
import { ConfirmButton } from "@/components/confirm-button";
import { formatDateTime } from "@/lib/utils";
import { confirmarAction, recusarAction, cancelarAction, retirarAction, concluirAction } from "../actions";
import { ChevronLeft, Check, X, HandCoins, Undo2, CalendarClock, Users } from "lucide-react";

export const dynamic = "force-dynamic";

const TIPO_ROTULO: Record<string, string> = {
  asset: "Bem", kit: "Kit", location: "Sala / espaço", accessory: "Acessório",
};

export default async function ReservaPage({
  params, searchParams,
}: { params: Promise<{ id: string }>; searchParams: Promise<{ ok?: string; erro?: string }> }) {
  const { id } = await params;
  const { ok, erro } = await searchParams;
  const { s, escopo: abrangencia } = await requireUserComEscopo();
  const reservaId = Number(id);

  const [base] = await db.select().from(reservas)
    .where(and(eq(reservas.id, reservaId), eq(reservas.organizationId, s.orgId), isNull(reservas.deletedAt)));
  if (!base) notFound();
  // a reserva segue o item reservado
  if (!(await alcancaReserva(s.orgId, abrangencia, base.id))) notFound();

  // reaproveita o resolvedor de nomes da agenda, restrito a esta reserva
  const [r] = await listarAgenda(s.orgId, {
    de: new Date(base.inicio.getTime() - 1000),
    ate: new Date(base.fim.getTime() + 1000),
    itemType: base.itemType as TipoReservavel,
  }).then((linhas) => linhas.filter((x) => x.id === reservaId));

  const [colisoes, mesmaFila] = await Promise.all([
    conflitos(s.orgId, base.itemType as TipoReservavel, base.itemId, base.inicio, base.fim, reservaId),
    db.select({ id: reservas.id, inicio: reservas.inicio, fim: reservas.fim, status: reservas.status })
      .from(reservas)
      .where(and(
        eq(reservas.organizationId, s.orgId),
        eq(reservas.itemType, base.itemType),
        eq(reservas.itemId, base.itemId),
        eq(reservas.status, "fila"),
        isNull(reservas.deletedAt),
      ))
      .orderBy(asc(reservas.inicio), asc(reservas.id)),
  ]);

  const st = STATUS_ROTULO[base.status];
  const podeDecidir = base.status === "solicitada" || base.status === "fila";
  const podeRetirar = base.status === "confirmada";
  const podeConcluir = base.status === "em_uso";
  const encerrada = ["concluida", "cancelada", "recusada"].includes(base.status);

  return (
    <div className="flex flex-col gap-5">
      {erro && <Alert tone="error">{erro}</Alert>}
      {ok && <Alert tone="success">{ok}</Alert>}

      <div>
        <Link href="/agenda" className="mb-1 inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground">
          <ChevronLeft size={14} /> Agenda
        </Link>
        <div className="flex flex-wrap items-center gap-3">
          <h1 className="text-xl font-bold">Reserva #{base.id}</h1>
          <Badge color={st?.cor}>{st?.rotulo}</Badge>
        </div>
      </div>

      <div className="grid gap-5 lg:grid-cols-3">
        <Card className="p-4 lg:col-span-2">
          <h2 className="mb-3 text-sm font-semibold">Detalhes</h2>
          <dl className="grid grid-cols-2 gap-x-6 gap-y-3 text-sm">
            {[
              ["Tipo", TIPO_ROTULO[base.itemType]],
              ["Item", r?.itemNome ?? `#${base.itemId}`],
              ["Para quem", r?.responsavel ?? `#${base.toId}`],
              ["Início", formatDateTime(base.inicio)],
              ["Término", formatDateTime(base.fim)],
              ["Finalidade", base.finalidade],
              ["Decidida em", base.decididoEm ? formatDateTime(base.decididoEm) : null],
              ["Retirada em", base.retiradoEm ? formatDateTime(base.retiradoEm) : null],
              ["Devolvida em", base.devolvidoEm ? formatDateTime(base.devolvidoEm) : null],
            ].map(([k, v]) => (
              <div key={k as string}>
                <dt className="text-xs uppercase tracking-wide text-muted-foreground">{k}</dt>
                <dd className="mt-0.5">{(v as string) ?? "—"}</dd>
              </div>
            ))}
          </dl>
          {base.observacao && (
            <div className="mt-4 border-t pt-3">
              <div className="text-xs uppercase tracking-wide text-muted-foreground">Observações</div>
              <p className="mt-1 text-sm">{base.observacao}</p>
            </div>
          )}
          {base.motivoDecisao && (
            <div className="mt-4 border-t pt-3">
              <div className="text-xs uppercase tracking-wide text-muted-foreground">Motivo da decisão</div>
              <p className="mt-1 text-sm">{base.motivoDecisao}</p>
            </div>
          )}
        </Card>

        <div className="flex flex-col gap-4">
          <Card className="p-4">
            <h2 className="mb-3 text-sm font-semibold">Ações</h2>
            {encerrada ? (
              <p className="text-sm text-muted-foreground">Esta reserva está encerrada.</p>
            ) : (
              <div className="flex flex-col gap-3">
                {podeDecidir && (
                  <>
                    {colisoes.length > 0 && (
                      <p className="rounded-md border border-amber-500/30 bg-amber-500/5 px-3 py-2 text-xs">
                        O período está ocupado por {colisoes.length} reserva(s) confirmada(s).
                        Confirmar só será possível depois que elas saírem.
                      </p>
                    )}
                    <form action={confirmarAction}>
                      <input type="hidden" name="id" value={base.id} />
                      <Button type="submit" className="w-full"><Check size={16} /> Confirmar reserva</Button>
                    </form>
                    <form action={recusarAction} className="flex flex-col gap-2">
                      <input type="hidden" name="id" value={base.id} />
                      <Field label="Motivo (opcional)" htmlFor="motivo">
                        <Textarea id="motivo" name="motivo" rows={2} />
                      </Field>
                      <Button type="submit" variant="outline" className="w-full"><X size={16} /> Recusar</Button>
                    </form>
                  </>
                )}

                {podeRetirar && (
                  <form action={retirarAction}>
                    <input type="hidden" name="id" value={base.id} />
                    <Button type="submit" className="w-full"><HandCoins size={16} /> Registrar retirada</Button>
                    <p className="mt-1 text-xs text-muted-foreground">
                      {base.itemType === "kit" || base.itemType === "asset"
                        ? "Gera o empréstimo de verdade, com prazo igual ao término da reserva."
                        : "Marca o uso na agenda — sala e acessório não têm baixa individual."}
                    </p>
                  </form>
                )}

                {podeConcluir && (
                  <form action={concluirAction} className="flex flex-col gap-2">
                    <input type="hidden" name="id" value={base.id} />
                    <Field label="Estado na devolução" htmlFor="condition">
                      <Select id="condition" name="condition" defaultValue="good">
                        <option value="good">Bom — sem avarias</option>
                        <option value="fair">Regular — desgaste de uso</option>
                        <option value="damaged">Danificado</option>
                        <option value="repair">Precisa de reparo</option>
                      </Select>
                    </Field>
                    <Button type="submit" className="w-full"><Undo2 size={16} /> Concluir e devolver</Button>
                  </form>
                )}

                <form action={cancelarAction} className="border-t pt-3">
                  <input type="hidden" name="id" value={base.id} />
                  <ConfirmButton variant="ghost" size="sm" className="w-full text-destructive hover:bg-destructive/10"
                    message="Cancelar esta reserva? Quem estiver na fila para o mesmo período avança automaticamente.">
                    Cancelar reserva
                  </ConfirmButton>
                </form>
              </div>
            )}
          </Card>

          {colisoes.length > 0 && (
            <Card className="p-4">
              <h2 className="mb-2 flex items-center gap-1.5 text-sm font-semibold">
                <CalendarClock size={15} /> Conflitos no período
              </h2>
              <ul className="flex flex-col gap-1 text-sm">
                {colisoes.map((c) => (
                  <li key={c.id}>
                    <Link href={`/agenda/${c.id}`} className="text-primary hover:underline">Reserva #{c.id}</Link>
                    <span className="ml-1 text-xs text-muted-foreground">
                      {formatDateTime(c.inicio)} → {formatDateTime(c.fim)}
                    </span>
                  </li>
                ))}
              </ul>
            </Card>
          )}

          {mesmaFila.length > 0 && (
            <Card className="p-4">
              <h2 className="mb-2 flex items-center gap-1.5 text-sm font-semibold">
                <Users size={15} /> Fila deste item ({mesmaFila.length})
              </h2>
              <ol className="flex flex-col gap-1 text-sm">
                {mesmaFila.map((f, i) => (
                  <li key={f.id} className={f.id === base.id ? "font-medium" : undefined}>
                    {i + 1}º —{" "}
                    <Link href={`/agenda/${f.id}`} className="text-primary hover:underline">#{f.id}</Link>
                    <span className="ml-1 text-xs text-muted-foreground">{formatDateTime(f.inicio)}</span>
                    {f.id === base.id && <span className="ml-1 text-xs">(esta)</span>}
                  </li>
                ))}
              </ol>
              <p className="mt-2 text-xs text-muted-foreground">
                Quando o período ficar livre, a fila avança sozinha para “aguardando aprovação”.
              </p>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}
