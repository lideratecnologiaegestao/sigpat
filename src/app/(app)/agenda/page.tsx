import Link from "next/link";
import { requireUserComEscopo } from "@/lib/auth";
import { listarAgenda, resumoAgenda, STATUS_ROTULO, TIPOS_RESERVAVEIS, type TipoReservavel } from "@/modules/reservas";
import { Alert, Badge, Button, Card, StatCard } from "@/components/ui";
import { CalendarDays, Plus, ChevronLeft, ChevronRight, CalendarClock } from "lucide-react";

export const dynamic = "force-dynamic";

const DIAS = ["domingo", "segunda", "terça", "quarta", "quinta", "sexta", "sábado"];

/** Segunda-feira da semana que contém a data. */
function inicioDaSemana(d: Date) {
  const x = new Date(d);
  x.setHours(0, 0, 0, 0);
  x.setDate(x.getDate() - ((x.getDay() + 6) % 7));
  return x;
}
const iso = (d: Date) => d.toISOString().slice(0, 10);
const hora = (d: Date | string) =>
  new Date(d).toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" });

type Params = { semana?: string; tipo?: string; status?: string; ok?: string; erro?: string };

export default async function AgendaPage({ searchParams }: { searchParams: Promise<Params> }) {
  const sp = await searchParams;
  const { s, escopo: abrangencia } = await requireUserComEscopo();

  const base = sp.semana ? new Date(`${sp.semana}T00:00:00`) : new Date();
  const de = inicioDaSemana(base);
  const ate = new Date(de); ate.setDate(ate.getDate() + 7);

  const anterior = new Date(de); anterior.setDate(anterior.getDate() - 7);
  const proxima = new Date(de); proxima.setDate(proxima.getDate() + 7);

  const filtroTipo = (sp.tipo && TIPOS_RESERVAVEIS.some((t) => t.valor === sp.tipo) ? sp.tipo : null) as TipoReservavel | null;

  const [linhas, resumo] = await Promise.all([
    listarAgenda(s.orgId, {
      escopo: abrangencia, de, ate, itemType: filtroTipo, status: sp.status ?? null }),
    resumoAgenda(s.orgId, abrangencia),
  ]);

  // uma coluna por dia da semana
  const dias = Array.from({ length: 7 }, (_, i) => {
    const d = new Date(de); d.setDate(d.getDate() + i);
    const fimDia = new Date(d); fimDia.setDate(fimDia.getDate() + 1);
    return {
      data: d,
      hoje: iso(d) === iso(new Date()),
      itens: linhas.filter((l) => new Date(l.inicio) < fimDia && new Date(l.fim) > d),
    };
  });

  const qs = (extra: Record<string, string | undefined>) => {
    const p = new URLSearchParams();
    if (sp.tipo) p.set("tipo", sp.tipo);
    if (sp.status) p.set("status", sp.status);
    for (const [k, v] of Object.entries(extra)) { if (v) p.set(k, v); else p.delete(k); }
    return p.toString() ? `?${p}` : "";
  };

  return (
    <div className="flex flex-col gap-4">
      {sp.erro && <Alert tone="error">{sp.erro}</Alert>}
      {sp.ok && <Alert tone="success">{sp.ok}</Alert>}

      <div className="flex flex-wrap items-center gap-3">
        <div>
          <h1 className="text-xl font-bold">Agenda</h1>
          <p className="text-sm text-muted-foreground">
            Reservas de salas, kits, bens e acessórios — com fila quando o horário já está tomado.
          </p>
        </div>
        <Button asChild className="ml-auto"><Link href="/agenda/nova"><Plus size={16} /> Nova reserva</Link></Button>
      </div>

      <div className="grid gap-3 sm:grid-cols-3">
        <StatCard label="Aguardando" value={resumo.pendentes} hint="aprovação ou fila" />
        <StatCard label="Confirmadas hoje" value={resumo.hoje} hint="começam hoje" />
        <StatCard label="Em uso" value={resumo.emUso} hint="retiradas e não devolvidas" />
      </div>

      <Card className="flex flex-wrap items-center gap-2 p-3">
        <Button asChild variant="outline" size="sm">
          <Link href={`/agenda${qs({ semana: iso(anterior) })}`}><ChevronLeft size={15} /> Semana anterior</Link>
        </Button>
        <Button asChild variant="outline" size="sm"><Link href={`/agenda${qs({ semana: undefined })}`}>Hoje</Link></Button>
        <Button asChild variant="outline" size="sm">
          <Link href={`/agenda${qs({ semana: iso(proxima) })}`}>Próxima semana <ChevronRight size={15} /></Link>
        </Button>

        <span className="ml-2 text-sm font-medium">
          {de.toLocaleDateString("pt-BR")} — {new Date(ate.getTime() - 1).toLocaleDateString("pt-BR")}
        </span>

        <form className="ml-auto flex flex-wrap items-end gap-2">
          {sp.semana && <input type="hidden" name="semana" value={sp.semana} />}
          <select name="tipo" defaultValue={sp.tipo ?? ""} className="h-9 rounded-md border bg-background px-2 text-sm">
            <option value="">Todos os tipos</option>
            {TIPOS_RESERVAVEIS.map((t) => <option key={t.valor} value={t.valor}>{t.rotulo}</option>)}
          </select>
          <select name="status" defaultValue={sp.status ?? ""} className="h-9 rounded-md border bg-background px-2 text-sm">
            <option value="">Todos os status</option>
            {Object.entries(STATUS_ROTULO).map(([k, v]) => <option key={k} value={k}>{v.rotulo}</option>)}
          </select>
          <Button type="submit" variant="outline" size="sm">Filtrar</Button>
        </form>
      </Card>

      <div className="grid gap-3 lg:grid-cols-7">
        {dias.map((dia) => (
          <Card key={iso(dia.data)} className={`p-3 ${dia.hoje ? "border-primary" : ""}`}>
            <div className="mb-2 border-b pb-2">
              <div className="text-xs uppercase tracking-wide text-muted-foreground">{DIAS[dia.data.getDay()]}</div>
              <div className={`text-lg font-bold ${dia.hoje ? "text-primary" : ""}`}>
                {dia.data.getDate()}/{String(dia.data.getMonth() + 1).padStart(2, "0")}
              </div>
            </div>
            {dia.itens.length === 0 ? (
              <p className="py-3 text-center text-xs text-muted-foreground">livre</p>
            ) : (
              <ul className="flex flex-col gap-2">
                {dia.itens.map((r) => {
                  const st = STATUS_ROTULO[r.status];
                  return (
                    <li key={r.id}>
                      <Link href={`/agenda/${r.id}`}
                        className="block rounded-md border-l-4 bg-muted/40 p-2 transition-colors hover:bg-muted"
                        style={{ borderLeftColor: st?.cor }}>
                        <div className="text-xs font-medium tabular-nums text-muted-foreground">
                          {hora(r.inicio)}–{hora(r.fim)}
                        </div>
                        <div className="truncate text-sm font-medium">{r.itemNome}</div>
                        <div className="truncate text-xs text-muted-foreground">{r.responsavel}</div>
                        {r.status !== "confirmada" && (
                          <span className="mt-1 inline-block text-[10px] font-medium" style={{ color: st?.cor }}>
                            {st?.rotulo}
                          </span>
                        )}
                      </Link>
                    </li>
                  );
                })}
              </ul>
            )}
          </Card>
        ))}
      </div>

      <Card className="overflow-hidden">
        <h2 className="border-b px-4 py-3 text-sm font-semibold">
          <CalendarClock size={15} className="mr-1.5 inline" /> Reservas da semana ({linhas.length})
        </h2>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b bg-muted/50 text-left text-xs uppercase tracking-wide text-muted-foreground">
                <th scope="col" className="px-3 py-2 font-medium">Período</th>
                <th scope="col" className="px-3 py-2 font-medium">Item</th>
                <th scope="col" className="px-3 py-2 font-medium">Para quem</th>
                <th scope="col" className="px-3 py-2 font-medium">Finalidade</th>
                <th scope="col" className="px-3 py-2 font-medium">Situação</th>
              </tr>
            </thead>
            <tbody>
              {linhas.length === 0 && (
                <tr><td colSpan={5} className="px-3 py-8 text-center text-muted-foreground">
                  <CalendarDays className="mx-auto mb-2 opacity-50" /> Nenhuma reserva nesta semana.
                </td></tr>
              )}
              {linhas.map((r) => (
                <tr key={r.id} className="border-b last:border-0 hover:bg-muted/40">
                  <td className="px-3 py-2 text-xs tabular-nums">
                    <Link href={`/agenda/${r.id}`} className="text-primary hover:underline">
                      {new Date(r.inicio).toLocaleDateString("pt-BR")} {hora(r.inicio)}–{hora(r.fim)}
                    </Link>
                  </td>
                  <td className="px-3 py-2 font-medium">
                    {r.itemNome}
                    {r.itemTag && <span className="ml-2 font-mono text-xs text-muted-foreground">{r.itemTag}</span>}
                  </td>
                  <td className="px-3 py-2">{r.responsavel}</td>
                  <td className="px-3 py-2 text-muted-foreground">{r.finalidade ?? "—"}</td>
                  <td className="px-3 py-2">
                    <Badge color={STATUS_ROTULO[r.status]?.cor}>{STATUS_ROTULO[r.status]?.rotulo}</Badge>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}
