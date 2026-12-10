import Link from "next/link";
import { and, eq, inArray, isNull, desc, sql } from "drizzle-orm";
import { db } from "@/db";
import { vehicles, users } from "@/db/schema";
import { requireUserComEscopo } from "@/lib/auth";
import { escopoDe_ } from "@/modules/escopo";
import { recorteDaUnidade } from "@/modules/contexto";
import { FiltroDeUnidade } from "@/components/filtro-unidade";
import { Alert, Badge, Button, Card, StatCard } from "@/components/ui";
import { Paginacao } from "@/components/pagination";
import { PAGE_SIZE, offsetFor, pageFrom } from "@/lib/paginate";
import { formatDateTime } from "@/lib/utils";
import { resumoFrota, viagensAbertas, trocasPendentes } from "@/modules/frota";
import { alcanceDeViagens } from "@/lib/guarda";
import { opcoesDe, rotulosDe } from "@/modules/tipos";
import { Car, Plus, AlertTriangle, LogOut, LogIn, Users, Wrench } from "lucide-react";


export default async function FrotaPage({
  searchParams,
}: { searchParams: Promise<{ page?: string; ok?: string; erro?: string; todas?: string }> }) {
  const sp = await searchParams;
  const { s, escopo: abrangencia } = await requireUserComEscopo();
  const page = pageFrom(sp.page);
  // o recorte do grupo entra aqui: quem só responde por uma filial
  // não vê o que é das outras
  // A lista começa pela unidade do cabeçalho; "ver toda a minha área" amplia.
  const { contexto, soDaUnidade, unidade } = await recorteDaUnidade(s, abrangencia, sp.todas);
  const escopo = and(eq(vehicles.organizationId, s.orgId), isNull(vehicles.deletedAt),
    escopoDe_.vehicles(abrangencia),
    unidade?.length ? inArray(vehicles.locationId, unidade) : undefined);

  // a lista de quem está na rua segue o alcance de viagens (PERF-04)
  const alcanceViagens = await alcanceDeViagens(s);
  const [rows, [{ total }], resumo, abertas, trocas] = await Promise.all([
    db.select({
      id: vehicles.id, plate: vehicles.plate, tag: vehicles.assetTag,
      brand: vehicles.brand, model: vehicles.model,
      category: vehicles.category, odometer: vehicles.odometer, crlv: vehicles.crlvExpiry,
      seguro: vehicles.insuranceExpiry, situacao: vehicles.situacao, driver: users.name,
    })
      .from(vehicles).leftJoin(users, eq(users.id, vehicles.driverId))
      .where(escopo)
      .orderBy(desc(vehicles.id))
      .limit(PAGE_SIZE).offset(offsetFor(page)),
    db.select({ total: sql<number>`count(*)::int` }).from(vehicles).where(escopo),
    resumoFrota(s.orgId),
    alcanceViagens === "nenhuma" ? Promise.resolve([])
      : viagensAbertas(s.orgId, alcanceViagens === "proprias" ? s.userId : null),
    trocasPendentes(s.orgId),
  ]);

  // rótulos do cadastro de tipos; o fallback mostra o próprio código quando
  // alguém apagou a linha da lista, em vez de deixar a célula vazia
  const [CAT, SIT] = await Promise.all([
    rotulosDe(s.orgId, "vehicle_category"),
    opcoesDe(s.orgId, "veiculo_situacao"),
  ]);

  const now = Date.now(), soon = now + 30 * 864e5;
  const vencidas = trocas.filter((t) => t.vencido);
  const agora = new Date();

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center gap-3">
        <div>
          <h1 className="text-xl font-bold">Frota</h1>
          <p className="text-sm text-muted-foreground">{total} veículo(s).</p>
        </div>
        <div className="ml-auto flex flex-wrap gap-2">
          <Button asChild><Link href="/frota/saida"><LogOut size={16} /> Saída</Link></Button>
          <Button asChild variant="outline"><Link href="/frota/retorno"><LogIn size={16} /> Retorno</Link></Button>
          <Button asChild variant="outline"><Link href="/frota/condutores"><Users size={16} /> Condutores</Link></Button>
          <Button asChild variant="outline"><Link href="/frota/novo"><Plus size={16} /> Novo</Link></Button>
        </div>
      </div>

      {sp.ok && <Alert tone="success">{sp.ok}</Alert>}
      {sp.erro && <Alert>{sp.erro}</Alert>}

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard label="Disponíveis" value={resumo.disponiveis} hint="Prontos para sair" />
        <StatCard label="Na rua" value={resumo.emUso} hint={abertas.length ? `${abertas.length} viagem(ns) aberta(s)` : "Nenhuma viagem"} />
        <StatCard label="Em manutenção" value={resumo.manutencao} hint="Fora de operação" />
        <StatCard label="Trocas vencidas" value={vencidas.length} hint={`${trocas.length} pendência(s) no total`} />
      </div>

      <FiltroDeUnidade unidade={contexto.localNome} ativo={soDaUnidade} caminho="/frota" />

      {abertas.length > 0 && (
        <Card className="overflow-hidden">
          <h2 className="border-b px-4 py-3 text-sm font-semibold">Na rua agora</h2>
          <table className="w-full text-sm">
            <tbody>
              {abertas.map((t) => {
                const atrasado = t.previsaoRetorno != null && t.previsaoRetorno < agora;
                return (
                  <tr key={t.id} className="border-b last:border-0 hover:bg-muted/40">
                    <td className="px-3 py-2">
                      <Link href={`/frota/${t.vehicleId}`} className="font-mono font-medium text-primary hover:underline">{t.placa}</Link>
                      <span className="ml-2 text-muted-foreground">{[t.marca, t.modelo].filter(Boolean).join(" ")}</span>
                    </td>
                    <td className="px-3 py-2">{t.condutorNome}</td>
                    <td className="px-3 py-2 text-xs text-muted-foreground">{t.destino ?? "—"}</td>
                    <td className="px-3 py-2 text-xs text-muted-foreground">saiu {formatDateTime(t.saidaEm)}</td>
                    <td className="px-3 py-2">{atrasado && <Badge color="#dc2626">atrasado</Badge>}</td>
                    <td className="px-3 py-2 text-right">
                      <Button asChild size="sm" variant="outline"><Link href={`/frota/retorno?viagem=${t.id}`}>Registrar retorno</Link></Button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </Card>
      )}

      {trocas.length > 0 && (
        <Card className="border-amber-500/40 bg-amber-500/5 p-4">
          <h2 className="flex items-center gap-2 font-semibold"><Wrench size={16} className="text-amber-600" /> Trocas a vencer</h2>
          <ul className="mt-2 flex flex-col gap-1 text-sm">
            {trocas.slice(0, 8).map((t) => (
              <li key={t.id}>
                <Link href={`/frota/${t.vehicleId}?aba=pecas`} className="hover:underline">
                  <b className="font-mono">{t.placa}</b> — {t.descricao}
                  {t.vencido
                    ? <span className="ml-1 font-medium text-destructive">vencida</span>
                    : t.faltamKm != null
                      ? <span className="ml-1 text-muted-foreground">faltam {t.faltamKm.toLocaleString("pt-BR")} km</span>
                      : <span className="ml-1 text-muted-foreground">faltam {t.faltamDias} dia(s)</span>}
                </Link>
              </li>
            ))}
          </ul>
          {trocas.length > 8 && <p className="mt-2 text-xs text-muted-foreground">e mais {trocas.length - 8}.</p>}
        </Card>
      )}

      <Card className="overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b bg-muted/50 text-left text-xs uppercase tracking-wide text-muted-foreground">
                <th scope="col" className="px-3 py-2 font-medium">Placa</th>
                <th scope="col" className="px-3 py-2 font-medium">Patrimônio</th>
                <th scope="col" className="px-3 py-2 font-medium">Veículo</th>
                <th scope="col" className="px-3 py-2 font-medium">Tipo</th>
                <th scope="col" className="px-3 py-2 font-medium">Situação</th>
                <th scope="col" className="px-3 py-2 font-medium">Responsável</th>
                <th scope="col" className="px-3 py-2 font-medium text-right">Hodômetro</th>
                <th scope="col" className="px-3 py-2 font-medium">CRLV</th>
                <th scope="col" className="px-3 py-2 font-medium">Seguro</th>
              </tr>
            </thead>
            <tbody>
              {rows.length === 0 && (
                <tr><td colSpan={9} className="px-3 py-8 text-center text-muted-foreground">
                  <Car className="mx-auto mb-2 opacity-50" /> Nenhum veículo. Clique em “Novo”.
                </td></tr>
              )}
              {rows.map((r) => {
                const crlv = r.crlv ? new Date(r.crlv).getTime() : null;
                const seg = r.seguro ? new Date(r.seguro).getTime() : null;
                const sit = SIT.find((x) => x.codigo === r.situacao);
                const validade = (t: number | null) =>
                  t == null ? <span className="text-muted-foreground">—</span>
                    : t < now ? <Badge color="#dc2626"><AlertTriangle size={12} /> Vencido</Badge>
                    : t < soon ? <Badge color="#d97706">Vence em breve</Badge>
                    : <span className="text-xs text-muted-foreground">{formatDateTime(new Date(t))}</span>;
                return (
                  <tr key={r.id} className="border-b last:border-0 hover:bg-muted/40">
                    <td className="px-3 py-2 font-mono font-medium">
                      <Link href={`/frota/${r.id}`} className="text-primary hover:underline">{r.plate}</Link>
                    </td>
                    <td className="px-3 py-2">{r.tag ? <Badge color="#0d9488">{r.tag}</Badge> : <span className="text-xs text-muted-foreground">—</span>}</td>
                    <td className="px-3 py-2">{[r.brand, r.model].filter(Boolean).join(" ") || "—"}</td>
                    <td className="px-3 py-2 text-muted-foreground">{CAT[r.category ?? ""] ?? r.category ?? "—"}</td>
                    <td className="px-3 py-2"><Badge color={sit?.cor ?? "#6b7280"}>{sit?.rotulo ?? r.situacao}</Badge></td>
                    <td className="px-3 py-2 text-muted-foreground">{r.driver ?? "—"}</td>
                    <td className="px-3 py-2 text-right tabular-nums">{r.odometer.toLocaleString("pt-BR")} km</td>
                    <td className="px-3 py-2">{validade(crlv)}</td>
                    <td className="px-3 py-2">{validade(seg)}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </Card>
      <Paginacao base="/frota" page={page} total={total} extra={{ todas: sp.todas }} />

      {resumo.semTag > 0 && (
        <p className="text-xs text-muted-foreground">
          {resumo.semTag} veículo(s) sem número de patrimônio. Veículo é bem patrimonial e entra no
          inventário e na depreciação como qualquer outro — vale numerá-los.
        </p>
      )}
    </div>
  );
}
