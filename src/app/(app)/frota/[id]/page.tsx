import Link from "next/link";
import { notFound } from "next/navigation";
import { and, eq, isNull, asc, desc } from "drizzle-orm";
import { db } from "@/db";
import { vehicles, vehicleFuelings, users, suppliers, maintenances } from "@/db/schema";
import { requireUserComEscopo } from "@/lib/auth";
import { alcanca } from "@/modules/escopo";
import { alcanceDeViagens } from "@/lib/guarda";
import { can } from "@/lib/rbac";
import { getOrgSettings } from "@/modules/org-settings";
import {
  viagemAberta, historicoViagens, consumoDoVeiculo, pneusDoVeiculo, segurosDoVeiculo,
  pecasDoVeiculo, multasDoVeiculo, documentosDoVeiculo, custoTotalDoVeiculo,
  POSICOES_PNEU,
} from "@/modules/frota";
import { opcoesDe, rotulosDeVarios } from "@/modules/tipos";
import { Alert, Badge, Button, Card, StatCard } from "@/components/ui";
import { Field, Input, Select, Textarea } from "@/components/form";
import { formatDateTime, formatBRL } from "@/lib/utils";
import {
  addFuelingAction, setDriverAction, deactivateVehicleAction, registrarPneuAction,
  registrarSeguroAction, registrarPecaAction, registrarMultaAction, registrarDocumentoAction,
} from "../actions";
import {
  ChevronLeft, Fuel, Pencil, Trash2, UserCog, CarFront, Gauge, CircleDot,
  ShieldCheck, Wrench, FileText, TriangleAlert, LogOut, LogIn,
} from "lucide-react";

const KM = (v: number | null) => v == null ? "—" : `${v.toLocaleString("pt-BR")} km`;

const ABAS = [
  { id: "resumo", rotulo: "Resumo" },
  { id: "viagens", rotulo: "Viagens" },
  { id: "abastecimentos", rotulo: "Abastecimentos" },
  { id: "pecas", rotulo: "Peças e óleo" },
  { id: "pneus", rotulo: "Pneus" },
  { id: "seguros", rotulo: "Seguros" },
  { id: "multas", rotulo: "Multas" },
  { id: "documentos", rotulo: "Documentos" },
];

export default async function VeiculoFichaPage({
  params, searchParams,
}: { params: Promise<{ id: string }>; searchParams: Promise<{ aba?: string; ok?: string; erro?: string }> }) {
  const { id } = await params;
  const { s, escopo: abrangencia } = await requireUserComEscopo();
  const sp = await searchParams;
  const vid = Number(id);
  let aba = ABAS.find((a) => a.id === sp.aba)?.id ?? "resumo";

  const [v] = await db.select().from(vehicles)
    .where(and(eq(vehicles.id, vid), eq(vehicles.organizationId, s.orgId)));
  if (!v) notFound();
  // esconder da lista não basta: sem esta conferência bastaria saber o
  // id para abrir a ficha pela barra de endereços
  if (!alcanca(abrangencia, { locationId: v.locationId, categoryId: v.categoryId })) notFound();

  // PERF-04: viagens e multas são recursos próprios. O Condutor (trip:own) vê
  // só as viagens em que dirigiu; quem não tem fine:view não vê as multas.
  const [alcanceViagens, veMultas] = await Promise.all([alcanceDeViagens(s), can(s, "fine:view")]);
  const soDoCondutor = alcanceViagens === "proprias" ? s.userId : null;
  const abas = ABAS.filter((a) =>
    (a.id !== "viagens" || alcanceViagens !== "nenhuma") && (a.id !== "multas" || veMultas));
  if (!abas.some((a) => a.id === aba)) aba = "resumo";

  const [settings, aberta, viagens, consumo, pneus, seguros, pecas, multas, docs, custos, fuelings, drivers, fornecedores, ordens] =
    await Promise.all([
      getOrgSettings(s.orgId),
      viagemAberta(s.orgId, vid),
      alcanceViagens === "nenhuma" ? Promise.resolve([]) : historicoViagens(s.orgId, vid, 30, soDoCondutor),
      consumoDoVeiculo(s.orgId, vid),
      pneusDoVeiculo(s.orgId, vid),
      segurosDoVeiculo(s.orgId, vid),
      pecasDoVeiculo(s.orgId, vid),
      veMultas ? multasDoVeiculo(s.orgId, vid) : Promise.resolve([]),
      documentosDoVeiculo(s.orgId, vid),
      custoTotalDoVeiculo(s.orgId, vid),
      db.select().from(vehicleFuelings).where(and(eq(vehicleFuelings.vehicleId, vid), isNull(vehicleFuelings.deletedAt)))
        .orderBy(desc(vehicleFuelings.date)).limit(50),
      db.select({ id: users.id, name: users.name }).from(users)
        .where(and(eq(users.organizationId, s.orgId), isNull(users.deletedAt))).orderBy(asc(users.name)),
      db.select({ id: suppliers.id, name: suppliers.name }).from(suppliers)
        .where(and(eq(suppliers.organizationId, s.orgId), isNull(suppliers.deletedAt))).orderBy(asc(suppliers.name)),
      db.select().from(maintenances)
        .where(and(eq(maintenances.itemType, "vehicle"), eq(maintenances.itemId, vid),
          eq(maintenances.organizationId, s.orgId), isNull(maintenances.deletedAt)))
        .orderBy(desc(maintenances.startDate)).limit(20),
    ]);

  // as listas de classificação vêm do cadastro de tipos
  const DOMINIOS = ["vehicle_category", "fuel_type", "nivel_tanque", "veiculo_situacao", "vehicle_part_type"];
  const [rot, TIPOS_PECA, TIPOS_DOC, SIT] = await Promise.all([
    rotulosDeVarios(s.orgId, DOMINIOS),
    opcoesDe(s.orgId, "vehicle_part_type"),
    opcoesDe(s.orgId, "vehicle_doc_type"),
    opcoesDe(s.orgId, "veiculo_situacao"),
  ]);
  const CAT = rot.vehicle_category, FUEL = rot.fuel_type, NIVEL = rot.nivel_tanque;

  const driverName = drivers.find((d) => d.id === v.driverId)?.name;
  const situacao = SIT.find((x) => x.codigo === v.situacao);
  const mostrar = settings.showValues;
  const nome = [v.brand, v.model].filter(Boolean).join(" ") || "Veículo";
  const pneusAtivos = pneus.filter((p) => p.status !== "descartado");
  const seguroVigente = seguros.find((x) => x.fimVigencia && x.fimVigencia > new Date());
  const link = (a: string) => `/frota/${vid}?aba=${a}`;

  return (
    <div className="flex flex-col gap-4">
      <div>
        <Link href="/frota" className="mb-1 inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground">
          <ChevronLeft size={14} /> Frota
        </Link>
        <div className="flex flex-wrap items-center gap-2">
          <h1 className="text-xl font-bold">{nome}</h1>
          <span className="font-mono text-sm text-muted-foreground">{v.plate}</span>
          {v.assetTag && <Badge color="#0d9488">{v.assetTag}</Badge>}
          <Badge color={situacao?.cor ?? "#6b7280"}>{situacao?.rotulo ?? v.situacao}</Badge>
          {driverName && <Badge color="#2563eb">Resp.: {driverName}</Badge>}
          <div className="ml-auto flex flex-wrap gap-2">
            {aberta
              ? <Button asChild size="sm"><Link href={`/frota/retorno?viagem=${aberta.id}`}><LogIn size={14} /> Registrar retorno</Link></Button>
              : <Button asChild size="sm"><Link href={`/frota/saida?veiculo=${vid}`}><LogOut size={14} /> Registrar saída</Link></Button>}
            <Button asChild variant="outline" size="sm"><Link href={`/frota/${vid}/editar`}><Pencil size={14} /> Editar</Link></Button>
            <form action={deactivateVehicleAction}>
              <input type="hidden" name="id" value={vid} />
              <Button variant="ghost" size="sm" className="text-destructive hover:bg-destructive/10"><Trash2 size={14} /> Desativar</Button>
            </form>
          </div>
        </div>
      </div>

      {sp.ok && <Alert tone="success">{sp.ok}</Alert>}
      {sp.erro && <Alert>{sp.erro}</Alert>}

      {aberta && (
        <Card className="border-blue-500/40 bg-blue-500/5 p-4">
          <h2 className="flex items-center gap-2 font-semibold"><CarFront size={16} className="text-blue-600" /> Em viagem</h2>
          <p className="mt-1 text-sm">
            Com <b>{aberta.condutorNome}</b> desde {formatDateTime(aberta.saidaEm)}, saiu com {KM(aberta.odometroSaida)}.
            {aberta.destino && <> Destino: {aberta.destino}.</>}
            {aberta.previsaoRetorno && <> Previsão de volta: {formatDateTime(aberta.previsaoRetorno)}.</>}
          </p>
        </Card>
      )}

      <nav aria-label="Seções do veículo" className="flex flex-wrap gap-1 border-b pb-2 text-sm">
        {abas.map((a) => (
          <Link key={a.id} href={link(a.id)}
            className={`rounded-md px-3 py-1.5 ${a.id === aba ? "bg-accent font-medium text-accent-foreground" : "text-muted-foreground hover:bg-muted hover:text-foreground"}`}>
            {a.rotulo}
          </Link>
        ))}
      </nav>

      {/* ------------------------------------------------------------ RESUMO */}
      {aba === "resumo" && (
        <div className="flex flex-col gap-4">
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            <StatCard label="Hodômetro" value={KM(v.odometer)} hint="Atualizado a cada saída e retorno" />
            <StatCard label="Consumo médio" value={consumo.medio ? `${consumo.medio.toFixed(2)} km/l` : "—"}
              hint={consumo.abastecimentos < 2 ? "Precisa de 2 abastecimentos" : `${consumo.abastecimentos} abastecimentos`} />
            {mostrar && <StatCard label="Custo por km" value={consumo.custoPorKm ? formatBRL(consumo.custoPorKm) : "—"} hint="Só combustível" />}
            {mostrar && <StatCard label="Custo acumulado" value={formatBRL(custos.total)} hint="Tudo somado" />}
          </div>

          <div className="grid gap-4 lg:grid-cols-3">
            <Card className="p-4 lg:col-span-2">
              <h2 className="mb-3 text-sm font-semibold">Detalhes</h2>
              <dl className="grid grid-cols-2 gap-x-6 gap-y-3 text-sm sm:grid-cols-3">
                {[
                  ["Patrimônio", v.assetTag], ["Categoria", CAT[v.category ?? ""] ?? v.category], ["Combustível", FUEL[v.fuel ?? ""] ?? v.fuel],
                  ["Cor", v.color], ["Ano", v.yearManufacture ? `${v.yearManufacture}/${v.yearModel ?? ""}` : null],
                  ["RENAVAM", v.renavam], ["Chassi", v.chassi],
                  ["CNH exigida", v.cnhCategoriaExigida],
                  ["Tanque", v.capacidadeTanque ? `${Number(v.capacidadeTanque)} L` : null],
                  ["Consumo de referência", v.consumoReferencia ? `${Number(v.consumoReferencia)} km/l` : null],
                  ["CRLV", v.crlvExpiry ? formatDateTime(v.crlvExpiry) : null],
                  ["Seguro até", v.insuranceExpiry ? formatDateTime(v.insuranceExpiry) : null],
                ].map(([k, val]) => (
                  <div key={k as string}>
                    <dt className="text-xs uppercase tracking-wide text-muted-foreground">{k}</dt>
                    <dd className="mt-0.5">{(val as string) || "—"}</dd>
                  </div>
                ))}
              </dl>
              {v.notes && <p className="mt-4 border-t pt-3 text-sm text-muted-foreground">{v.notes}</p>}

              {settings.contabilAtivo && mostrar && (
                <div className="mt-4 border-t pt-3">
                  <h3 className="mb-2 text-xs font-semibold uppercase tracking-wide text-muted-foreground">Contabilidade</h3>
                  <dl className="grid grid-cols-2 gap-x-6 gap-y-3 text-sm sm:grid-cols-3">
                    {[
                      ["Custo de aquisição", v.purchaseCost ? formatBRL(v.purchaseCost) : null],
                      ["Valor justo", v.valorJusto ? formatBRL(v.valorJusto) : null],
                      ["Vida útil", v.vidaUtilMeses ? `${v.vidaUtilMeses} meses` : null],
                      ["Valor residual", v.valorResidual ? formatBRL(v.valorResidual) : null],
                      ["Início da depreciação", v.inicioDepreciacao ? formatDateTime(v.inicioDepreciacao) : null],
                    ].map(([k, val]) => (
                      <div key={k as string}>
                        <dt className="text-xs uppercase tracking-wide text-muted-foreground">{k}</dt>
                        <dd className="mt-0.5">{(val as string) || "—"}</dd>
                      </div>
                    ))}
                  </dl>
                </div>
              )}
            </Card>

            <div className="flex flex-col gap-4">
              {mostrar && (
                <Card className="p-4">
                  <h2 className="mb-3 text-sm font-semibold">Custo por origem</h2>
                  <dl className="flex flex-col gap-1.5 text-sm">
                    {([["Combustível", custos.combustivel], ["Peças e óleo", custos.pecas],
                      ["Manutenção", custos.manutencao], ["Seguro", custos.seguro], ["Multas", custos.multas]] as const)
                      .map(([k, val]) => (
                        <div key={k} className="flex justify-between gap-3">
                          <dt className="text-muted-foreground">{k}</dt>
                          <dd className="tabular-nums">{formatBRL(val)}</dd>
                        </div>
                      ))}
                    <div className="mt-1 flex justify-between gap-3 border-t pt-1.5 font-semibold">
                      <dt>Total</dt><dd className="tabular-nums">{formatBRL(custos.total)}</dd>
                    </div>
                  </dl>
                </Card>
              )}

              <Card className="p-4">
                <h2 className="mb-3 flex items-center gap-2 text-sm font-semibold"><UserCog size={16} /> Responsável</h2>
                <form action={setDriverAction} className="flex flex-col gap-2">
                  <input type="hidden" name="vehicleId" value={vid} />
                  <Select name="driverId" defaultValue={v.driverId != null ? String(v.driverId) : ""}>
                    <option value="">— sem responsável —</option>
                    {drivers.map((d) => <option key={d.id} value={d.id}>{d.name}</option>)}
                  </Select>
                  <Button type="submit" size="sm" variant="outline">Definir</Button>
                </form>
              </Card>

              <Card className="p-4">
                <h2 className="mb-1 flex items-center gap-2 text-sm font-semibold"><ShieldCheck size={16} /> Seguro</h2>
                {seguroVigente ? (
                  <p className="text-sm">
                    <b>{seguroVigente.seguradora}</b>
                    {seguroVigente.apolice && <> · apólice {seguroVigente.apolice}</>}
                    <span className="mt-0.5 block text-xs text-muted-foreground">
                      Vigente até {formatDateTime(seguroVigente.fimVigencia!)}
                    </span>
                  </p>
                ) : (
                  <p className="text-sm text-muted-foreground">Nenhuma apólice vigente.</p>
                )}
                <Button asChild variant="outline" size="sm" className="mt-2"><Link href={link("seguros")}>Gerenciar</Link></Button>
              </Card>

              <Card className="p-4">
                <h2 className="mb-1 flex items-center gap-2 text-sm font-semibold"><CircleDot size={16} /> Pneus</h2>
                <p className="text-sm text-muted-foreground">{pneusAtivos.length} pneu(s) em uso registrado(s).</p>
                <Button asChild variant="outline" size="sm" className="mt-2"><Link href={link("pneus")}>Gerenciar</Link></Button>
              </Card>
            </div>
          </div>

          {ordens.length > 0 && (
            <Card className="overflow-hidden">
              <h2 className="flex items-center gap-2 border-b px-4 py-3 text-sm font-semibold"><Wrench size={16} /> Ordens de manutenção</h2>
              <table className="w-full text-sm">
                <tbody>
                  {ordens.map((o) => (
                    <tr key={o.id} className="border-b last:border-0">
                      <td className="px-3 py-2">{o.title}</td>
                      <td className="px-3 py-2 text-xs text-muted-foreground">{o.startDate ? formatDateTime(o.startDate) : "—"}</td>
                      <td className="px-3 py-2"><Badge color={o.status === "done" ? "#16a34a" : "#d97706"}>{o.status}</Badge></td>
                      {mostrar && <td className="px-3 py-2 text-right tabular-nums">{o.cost ? formatBRL(o.cost) : "—"}</td>}
                    </tr>
                  ))}
                </tbody>
              </table>
            </Card>
          )}
        </div>
      )}

      {/* ----------------------------------------------------------- VIAGENS */}
      {aba === "viagens" && (
        <Card className="overflow-hidden">
          <div className="flex items-center gap-2 border-b px-4 py-3">
            <h2 className="text-sm font-semibold">Histórico de uso</h2>
            <span className="ml-auto text-xs text-muted-foreground">{viagens.length} viagem(ns)</span>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b bg-muted/50 text-left text-xs uppercase tracking-wide text-muted-foreground">
                  <th scope="col" className="px-3 py-2 font-medium">Saída</th>
                  <th scope="col" className="px-3 py-2 font-medium">Condutor</th>
                  <th scope="col" className="px-3 py-2 font-medium">Trajeto</th>
                  <th scope="col" className="px-3 py-2 font-medium">Motivo</th>
                  <th scope="col" className="px-3 py-2 font-medium text-right">Km</th>
                  <th scope="col" className="px-3 py-2 font-medium">Retorno</th>
                  <th scope="col" className="px-3 py-2 font-medium">Nota</th>
                </tr>
              </thead>
              <tbody>
                {viagens.length === 0 && (
                  <tr><td colSpan={7} className="px-3 py-8 text-center text-muted-foreground">Nenhuma viagem registrada.</td></tr>
                )}
                {viagens.map((t) => {
                  const km = t.odometroRetorno != null ? t.odometroRetorno - t.odometroSaida : null;
                  return (
                    <tr key={t.id} className="border-b last:border-0 align-top hover:bg-muted/40">
                      <td className="px-3 py-2 text-xs text-muted-foreground">
                        {formatDateTime(t.saidaEm)}
                        <span className="mt-0.5 block tabular-nums">{KM(t.odometroSaida)}</span>
                      </td>
                      <td className="px-3 py-2">
                        {t.condutorNome}
                        {t.condutorCnhCategoria && <span className="mt-0.5 block text-xs text-muted-foreground">CNH {t.condutorCnhCategoria}</span>}
                      </td>
                      <td className="px-3 py-2 text-xs">
                        {[t.origem, t.destinoReal ?? t.destino].filter(Boolean).join(" → ") || "—"}
                        {t.nivelTanqueSaida && (
                          <span className="mt-0.5 block text-muted-foreground">
                            tanque {NIVEL[t.nivelTanqueSaida] ?? t.nivelTanqueSaida}{t.nivelTanqueRetorno ? ` → ${NIVEL[t.nivelTanqueRetorno] ?? t.nivelTanqueRetorno}` : ""}
                          </span>
                        )}
                      </td>
                      <td className="px-3 py-2 text-xs text-muted-foreground">{t.motivo ?? "—"}</td>
                      <td className="px-3 py-2 text-right tabular-nums font-medium">{km != null ? km.toLocaleString("pt-BR") : "—"}</td>
                      <td className="px-3 py-2 text-xs">
                        {t.status === "cancelada"
                          ? <Badge color="#6b7280">cancelada</Badge>
                          : t.retornoEm
                            ? <>{formatDateTime(t.retornoEm)}<span className="mt-0.5 block tabular-nums text-muted-foreground">{KM(t.odometroRetorno)}</span></>
                            : <Badge color="#2563eb">na rua</Badge>}
                        {t.avarias && (
                          <span className="mt-1 flex items-start gap-1 text-destructive">
                            <TriangleAlert size={11} className="mt-0.5 shrink-0" />{t.avarias}
                          </span>
                        )}
                      </td>
                      <td className="px-3 py-2">
                        {t.avaliacaoNota
                          ? <Badge color={t.avaliacaoNota >= 4 ? "#16a34a" : t.avaliacaoNota >= 3 ? "#d97706" : "#dc2626"}>{t.avaliacaoNota}/5</Badge>
                          : <span className="text-xs text-muted-foreground">—</span>}
                        {t.avaliacaoObservacao && <span className="mt-0.5 block text-xs text-muted-foreground">{t.avaliacaoObservacao}</span>}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </Card>
      )}

      {/* --------------------------------------------------- ABASTECIMENTOS */}
      {aba === "abastecimentos" && (
        <div className="grid gap-4 lg:grid-cols-[20rem_1fr]">
          <Card className="h-fit p-4">
            <h2 className="mb-3 flex items-center gap-2 text-sm font-semibold"><Fuel size={16} /> Abastecer</h2>
            <form action={addFuelingAction} className="flex flex-col gap-2">
              <input type="hidden" name="vehicleId" value={vid} />
              <Field label="Hodômetro" htmlFor="odometer"><Input id="odometer" name="odometer" type="number" min="0" defaultValue={v.odometer} /></Field>
              <Field label="Litros" htmlFor="liters"><Input id="liters" name="liters" type="number" step="0.01" min="0" /></Field>
              {mostrar && <Field label="Preço/litro" htmlFor="pricePerLiter"><Input id="pricePerLiter" name="pricePerLiter" type="number" step="0.001" min="0" /></Field>}
              <Field label="Posto" htmlFor="station"><Input id="station" name="station" /></Field>
              <Button type="submit" size="sm">Registrar</Button>
            </form>
          </Card>

          <Card className="overflow-hidden">
            <div className="flex flex-wrap items-center gap-3 border-b px-4 py-3">
              <h2 className="flex items-center gap-2 text-sm font-semibold"><Gauge size={16} /> Consumo</h2>
              {consumo.medio && (
                <span className="text-sm text-muted-foreground">
                  Média real: <b className="text-foreground">{consumo.medio.toFixed(2)} km/l</b>
                  {v.consumoReferencia && <> · referência {Number(v.consumoReferencia)} km/l</>}
                </span>
              )}
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b bg-muted/50 text-left text-xs uppercase tracking-wide text-muted-foreground">
                    <th scope="col" className="px-3 py-2 font-medium">Data</th>
                    <th scope="col" className="px-3 py-2 font-medium text-right">Hodômetro</th>
                    <th scope="col" className="px-3 py-2 font-medium text-right">Litros</th>
                    {mostrar && <th scope="col" className="px-3 py-2 font-medium text-right">Total</th>}
                    <th scope="col" className="px-3 py-2 font-medium text-right">km/l do trecho</th>
                    <th scope="col" className="px-3 py-2 font-medium">Posto</th>
                  </tr>
                </thead>
                <tbody className="tabular-nums">
                  {fuelings.length === 0 && (
                    <tr><td colSpan={6} className="px-3 py-8 text-center text-muted-foreground">Sem abastecimentos.</td></tr>
                  )}
                  {fuelings.map((f) => {
                    const trecho = consumo.trechos.find((t) => t.ate === f.odometer);
                    return (
                      <tr key={f.id} className="border-b last:border-0">
                        <td className="px-3 py-2 text-xs text-muted-foreground">{formatDateTime(f.date)}</td>
                        <td className="px-3 py-2 text-right">{KM(f.odometer)}</td>
                        <td className="px-3 py-2 text-right">{f.liters ?? "—"}</td>
                        {mostrar && <td className="px-3 py-2 text-right">{f.total ? formatBRL(f.total) : "—"}</td>}
                        <td className="px-3 py-2 text-right">
                          {trecho ? <b>{trecho.kmPorLitro.toFixed(2)}</b> : <span className="text-muted-foreground">—</span>}
                        </td>
                        <td className="px-3 py-2 text-muted-foreground">{f.station ?? "—"}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
            <p className="border-t px-4 py-2 text-xs text-muted-foreground">
              O km/l é medido de um abastecimento ao seguinte — o primeiro da lista nunca tem,
              porque não há trecho anterior para comparar.
            </p>
          </Card>
        </div>
      )}

      {/* ------------------------------------------------------ PEÇAS E ÓLEO */}
      {aba === "pecas" && (
        <div className="grid gap-4 lg:grid-cols-[22rem_1fr]">
          <Card className="h-fit p-4">
            <h2 className="mb-3 flex items-center gap-2 text-sm font-semibold"><Wrench size={16} /> Registrar troca</h2>
            <form action={registrarPecaAction} className="flex flex-col gap-2">
              <input type="hidden" name="vehicleId" value={vid} />
              <Field label="Tipo" htmlFor="tipo">
                <Select id="tipo" name="tipo" defaultValue="peca">
                  {TIPOS_PECA.map((t) => <option key={t.codigo} value={t.codigo}>{t.rotulo}</option>)}
                </Select>
              </Field>
              <Field label="Descrição" htmlFor="descricao" required>
                <Input id="descricao" name="descricao" required placeholder="Ex.: Óleo 5W30 sintético" />
              </Field>
              <div className="grid grid-cols-2 gap-2">
                <Field label="Marca" htmlFor="marca"><Input id="marca" name="marca" /></Field>
                <Field label="Código" htmlFor="codigoPeca"><Input id="codigoPeca" name="codigoPeca" /></Field>
              </div>
              <div className="grid grid-cols-2 gap-2">
                <Field label="Qtd." htmlFor="quantidade"><Input id="quantidade" name="quantidade" type="number" step="0.01" defaultValue="1" /></Field>
                <Field label="Unidade" htmlFor="unidade"><Input id="unidade" name="unidade" defaultValue="un" /></Field>
              </div>
              {mostrar && <Field label="Custo unitário" htmlFor="custoUnitario"><Input id="custoUnitario" name="custoUnitario" type="number" step="0.01" /></Field>}
              <Field label="Hodômetro" htmlFor="odometro"><Input id="odometro" name="odometro" type="number" defaultValue={v.odometer} /></Field>
              <Field label="Fornecedor" htmlFor="supplierId">
                <Select id="supplierId" name="supplierId" defaultValue="">
                  <option value="">—</option>
                  {fornecedores.map((f) => <option key={f.id} value={f.id}>{f.name}</option>)}
                </Select>
              </Field>
              <div className="grid grid-cols-2 gap-2">
                <Field label="Próxima em (km)" htmlFor="proximaKm" hint="Vence o que chegar primeiro.">
                  <Input id="proximaKm" name="proximaKm" type="number" />
                </Field>
                <Field label="Próxima em (data)" htmlFor="proximaEm"><Input id="proximaEm" name="proximaEm" type="date" /></Field>
              </div>
              <Field label="Observações" htmlFor="notas"><Textarea id="notas" name="notas" rows={2} /></Field>
              <Button type="submit" size="sm">Registrar</Button>
            </form>
          </Card>

          <Card className="overflow-hidden">
            <h2 className="border-b px-4 py-3 text-sm font-semibold">Trocas registradas</h2>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b bg-muted/50 text-left text-xs uppercase tracking-wide text-muted-foreground">
                    <th scope="col" className="px-3 py-2 font-medium">Data</th>
                    <th scope="col" className="px-3 py-2 font-medium">Item</th>
                    <th scope="col" className="px-3 py-2 font-medium text-right">Hodômetro</th>
                    {mostrar && <th scope="col" className="px-3 py-2 font-medium text-right">Custo</th>}
                    <th scope="col" className="px-3 py-2 font-medium">Próxima</th>
                  </tr>
                </thead>
                <tbody>
                  {pecas.length === 0 && (
                    <tr><td colSpan={5} className="px-3 py-8 text-center text-muted-foreground">Nenhuma troca registrada.</td></tr>
                  )}
                  {pecas.map((p) => {
                    const faltamKm = p.proximaKm != null ? p.proximaKm - v.odometer : null;
                    const vencida = (faltamKm != null && faltamKm <= 0) || (p.proximaEm != null && p.proximaEm < new Date());
                    return (
                      <tr key={p.id} className="border-b last:border-0 align-top">
                        <td className="px-3 py-2 text-xs text-muted-foreground">{formatDateTime(p.trocadoEm)}</td>
                        <td className="px-3 py-2">
                          <span className="font-medium">{p.descricao}</span>
                          <span className="mt-0.5 block text-xs text-muted-foreground">
                            {TIPOS_PECA.find((t) => t.codigo === p.tipo)?.rotulo ?? p.tipo}
                            {p.marca && ` · ${p.marca}`}
                            {Number(p.quantidade) !== 1 && ` · ${Number(p.quantidade)} ${p.unidade}`}
                          </span>
                        </td>
                        <td className="px-3 py-2 text-right tabular-nums">{KM(p.odometro)}</td>
                        {mostrar && <td className="px-3 py-2 text-right tabular-nums">{p.custoTotal ? formatBRL(p.custoTotal) : "—"}</td>}
                        <td className="px-3 py-2 text-xs">
                          {p.proximaKm == null && p.proximaEm == null ? <span className="text-muted-foreground">—</span> : (
                            <span className={vencida ? "font-medium text-destructive" : ""}>
                              {p.proximaKm != null && <>{p.proximaKm.toLocaleString("pt-BR")} km{faltamKm != null && ` (${faltamKm > 0 ? `faltam ${faltamKm.toLocaleString("pt-BR")}` : "vencida"})`}</>}
                              {p.proximaKm != null && p.proximaEm != null && " · "}
                              {p.proximaEm != null && formatDateTime(p.proximaEm)}
                            </span>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </Card>
        </div>
      )}

      {/* ------------------------------------------------------------- PNEUS */}
      {aba === "pneus" && (
        <div className="grid gap-4 lg:grid-cols-[22rem_1fr]">
          <Card className="h-fit p-4">
            <h2 className="mb-3 flex items-center gap-2 text-sm font-semibold"><CircleDot size={16} /> Instalar pneu</h2>
            <p className="mb-3 text-xs text-muted-foreground">
              Instalar na mesma posição aposenta automaticamente o pneu que estava lá.
            </p>
            <form action={registrarPneuAction} className="flex flex-col gap-2">
              <input type="hidden" name="vehicleId" value={vid} />
              <Field label="Posição" htmlFor="posicao" required>
                <Input id="posicao" name="posicao" required list="posicoes" placeholder="Dianteiro esquerdo" />
                <datalist id="posicoes">{POSICOES_PNEU.map((p) => <option key={p} value={p} />)}</datalist>
              </Field>
              <div className="grid grid-cols-2 gap-2">
                <Field label="Marca" htmlFor="marca"><Input id="marca" name="marca" /></Field>
                <Field label="Medida" htmlFor="medida"><Input id="medida" name="medida" placeholder="205/55 R16" /></Field>
              </div>
              <Field label="Série / DOT" htmlFor="serie"><Input id="serie" name="serie" /></Field>
              <div className="grid grid-cols-2 gap-2">
                <Field label="Hodômetro" htmlFor="odometroInstalacao"><Input id="odometroInstalacao" name="odometroInstalacao" type="number" defaultValue={v.odometer} /></Field>
                <Field label="Vida útil (km)" htmlFor="kmVidaUtil"><Input id="kmVidaUtil" name="kmVidaUtil" type="number" placeholder="40000" /></Field>
              </div>
              <div className="grid grid-cols-2 gap-2">
                {mostrar && <Field label="Custo" htmlFor="custo"><Input id="custo" name="custo" type="number" step="0.01" /></Field>}
                <Field label="Sulco (mm)" htmlFor="sulcoMm"><Input id="sulcoMm" name="sulcoMm" type="number" step="0.1" /></Field>
              </div>
              <Button type="submit" size="sm">Instalar</Button>
            </form>
          </Card>

          <Card className="overflow-hidden">
            <h2 className="border-b px-4 py-3 text-sm font-semibold">Pneus do veículo</h2>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b bg-muted/50 text-left text-xs uppercase tracking-wide text-muted-foreground">
                    <th scope="col" className="px-3 py-2 font-medium">Posição</th>
                    <th scope="col" className="px-3 py-2 font-medium">Pneu</th>
                    <th scope="col" className="px-3 py-2 font-medium">Situação</th>
                    <th scope="col" className="px-3 py-2 font-medium text-right">Rodou</th>
                    <th scope="col" className="px-3 py-2 font-medium text-right">Vida útil</th>
                  </tr>
                </thead>
                <tbody>
                  {pneus.length === 0 && (
                    <tr><td colSpan={5} className="px-3 py-8 text-center text-muted-foreground">Nenhum pneu registrado.</td></tr>
                  )}
                  {pneus.map((p) => {
                    const fim = p.odometroRemocao ?? v.odometer;
                    const rodou = p.odometroInstalacao != null ? fim - p.odometroInstalacao : null;
                    const gasto = rodou != null && p.kmVidaUtil ? rodou / p.kmVidaUtil : null;
                    return (
                      <tr key={p.id} className="border-b last:border-0">
                        <td className="px-3 py-2 font-medium">{p.posicao}</td>
                        <td className="px-3 py-2 text-xs text-muted-foreground">
                          {[p.marca, p.medida].filter(Boolean).join(" · ") || "—"}
                          {p.serie && <span className="mt-0.5 block font-mono">{p.serie}</span>}
                        </td>
                        <td className="px-3 py-2">
                          <Badge color={p.status === "descartado" ? "#6b7280" : p.status === "estepe" ? "#2563eb" : "#16a34a"}>{p.status}</Badge>
                        </td>
                        <td className="px-3 py-2 text-right tabular-nums">{rodou != null ? KM(rodou) : "—"}</td>
                        <td className="px-3 py-2 text-right text-xs">
                          {gasto == null ? "—" : (
                            <span className={gasto >= 1 ? "font-medium text-destructive" : gasto >= 0.8 ? "text-amber-600" : "text-muted-foreground"}>
                              {(gasto * 100).toFixed(0)}% de {p.kmVidaUtil!.toLocaleString("pt-BR")} km
                            </span>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </Card>
        </div>
      )}

      {/* ----------------------------------------------------------- SEGUROS */}
      {aba === "seguros" && (
        <div className="grid gap-4 lg:grid-cols-[22rem_1fr]">
          <Card className="h-fit p-4">
            <h2 className="mb-3 flex items-center gap-2 text-sm font-semibold"><ShieldCheck size={16} /> Nova apólice</h2>
            <form action={registrarSeguroAction} className="flex flex-col gap-2">
              <input type="hidden" name="vehicleId" value={vid} />
              <Field label="Seguradora" htmlFor="seguradora" required><Input id="seguradora" name="seguradora" required /></Field>
              <Field label="Apólice" htmlFor="apolice"><Input id="apolice" name="apolice" /></Field>
              <Field label="Corretor" htmlFor="corretor"><Input id="corretor" name="corretor" /></Field>
              <div className="grid grid-cols-2 gap-2">
                <Field label="Início" htmlFor="inicioVigencia"><Input id="inicioVigencia" name="inicioVigencia" type="date" /></Field>
                <Field label="Fim" htmlFor="fimVigencia"><Input id="fimVigencia" name="fimVigencia" type="date" /></Field>
              </div>
              {mostrar && (
                <div className="grid grid-cols-2 gap-2">
                  <Field label="Prêmio" htmlFor="premio"><Input id="premio" name="premio" type="number" step="0.01" /></Field>
                  <Field label="Franquia" htmlFor="franquia"><Input id="franquia" name="franquia" type="number" step="0.01" /></Field>
                </div>
              )}
              <Field label="Assistência 24h" htmlFor="telefoneAssistencia"><Input id="telefoneAssistencia" name="telefoneAssistencia" /></Field>
              <Field label="Coberturas" htmlFor="coberturas"><Textarea id="coberturas" name="coberturas" rows={2} /></Field>
              <Button type="submit" size="sm">Registrar</Button>
            </form>
          </Card>

          <Card className="overflow-hidden">
            <h2 className="border-b px-4 py-3 text-sm font-semibold">Apólices</h2>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b bg-muted/50 text-left text-xs uppercase tracking-wide text-muted-foreground">
                    <th scope="col" className="px-3 py-2 font-medium">Seguradora</th>
                    <th scope="col" className="px-3 py-2 font-medium">Vigência</th>
                    {mostrar && <th scope="col" className="px-3 py-2 font-medium text-right">Prêmio</th>}
                    {mostrar && <th scope="col" className="px-3 py-2 font-medium text-right">Franquia</th>}
                    <th scope="col" className="px-3 py-2 font-medium">Assistência</th>
                  </tr>
                </thead>
                <tbody>
                  {seguros.length === 0 && (
                    <tr><td colSpan={5} className="px-3 py-8 text-center text-muted-foreground">Nenhuma apólice registrada.</td></tr>
                  )}
                  {seguros.map((sg) => {
                    const vigente = sg.fimVigencia != null && sg.fimVigencia > new Date();
                    return (
                      <tr key={sg.id} className="border-b last:border-0">
                        <td className="px-3 py-2">
                          <span className="font-medium">{sg.seguradora}</span>
                          {sg.apolice && <span className="mt-0.5 block font-mono text-xs text-muted-foreground">{sg.apolice}</span>}
                        </td>
                        <td className="px-3 py-2 text-xs">
                          {sg.inicioVigencia ? formatDateTime(sg.inicioVigencia) : "—"} → {sg.fimVigencia ? formatDateTime(sg.fimVigencia) : "—"}
                          <span className="mt-0.5 block">{vigente ? <Badge color="#16a34a">vigente</Badge> : <Badge color="#6b7280">encerrada</Badge>}</span>
                        </td>
                        {mostrar && <td className="px-3 py-2 text-right tabular-nums">{sg.premio ? formatBRL(sg.premio) : "—"}</td>}
                        {mostrar && <td className="px-3 py-2 text-right tabular-nums">{sg.franquia ? formatBRL(sg.franquia) : "—"}</td>}
                        <td className="px-3 py-2 text-xs text-muted-foreground">{sg.telefoneAssistencia ?? "—"}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </Card>
        </div>
      )}

      {/* ------------------------------------------------------------ MULTAS */}
      {aba === "multas" && (
        <div className="grid gap-4 lg:grid-cols-[22rem_1fr]">
          <Card className="h-fit p-4">
            <h2 className="mb-3 flex items-center gap-2 text-sm font-semibold"><TriangleAlert size={16} /> Registrar multa</h2>
            <p className="mb-3 text-xs text-muted-foreground">
              Com a data e a hora da infração, o sistema encontra quem estava com o veículo e indica o condutor.
            </p>
            <form action={registrarMultaAction} className="flex flex-col gap-2">
              <input type="hidden" name="vehicleId" value={vid} />
              <Field label="Descrição" htmlFor="descricao" required><Input id="descricao" name="descricao" required placeholder="Ex.: Excesso de velocidade" /></Field>
              <Field label="Auto de infração" htmlFor="autoInfracao"><Input id="autoInfracao" name="autoInfracao" /></Field>
              <Field label="Data e hora" htmlFor="ocorridaEm"><Input id="ocorridaEm" name="ocorridaEm" type="datetime-local" /></Field>
              <Field label="Local" htmlFor="local"><Input id="local" name="local" /></Field>
              <div className="grid grid-cols-2 gap-2">
                {mostrar && <Field label="Valor" htmlFor="valor"><Input id="valor" name="valor" type="number" step="0.01" /></Field>}
                <Field label="Pontos" htmlFor="pontos"><Input id="pontos" name="pontos" type="number" /></Field>
              </div>
              <Field label="Vencimento" htmlFor="vencimento"><Input id="vencimento" name="vencimento" type="date" /></Field>
              <Button type="submit" size="sm">Registrar</Button>
            </form>
          </Card>

          <Card className="overflow-hidden">
            <h2 className="border-b px-4 py-3 text-sm font-semibold">Multas</h2>
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b bg-muted/50 text-left text-xs uppercase tracking-wide text-muted-foreground">
                  <th scope="col" className="px-3 py-2 font-medium">Infração</th>
                  <th scope="col" className="px-3 py-2 font-medium">Quando</th>
                  <th scope="col" className="px-3 py-2 font-medium">Condutor</th>
                  {mostrar && <th scope="col" className="px-3 py-2 font-medium text-right">Valor</th>}
                  <th scope="col" className="px-3 py-2 font-medium">Vencimento</th>
                </tr>
              </thead>
              <tbody>
                {multas.length === 0 && (
                  <tr><td colSpan={5} className="px-3 py-8 text-center text-muted-foreground">Nenhuma multa registrada.</td></tr>
                )}
                {multas.map((mt) => (
                  <tr key={mt.id} className="border-b last:border-0">
                    <td className="px-3 py-2">
                      {mt.descricao}
                      {mt.autoInfracao && <span className="mt-0.5 block font-mono text-xs text-muted-foreground">{mt.autoInfracao}</span>}
                    </td>
                    <td className="px-3 py-2 text-xs text-muted-foreground">
                      {mt.ocorridaEm ? formatDateTime(mt.ocorridaEm) : "—"}
                      {mt.local && <span className="mt-0.5 block">{mt.local}</span>}
                    </td>
                    <td className="px-3 py-2 text-xs">
                      {mt.condutorId
                        ? <Link href={`/frota/${vid}?aba=viagens`} className="underline">identificado pela viagem</Link>
                        : <span className="text-muted-foreground">não identificado</span>}
                    </td>
                    {mostrar && <td className="px-3 py-2 text-right tabular-nums">{mt.valor ? formatBRL(mt.valor) : "—"}</td>}
                    <td className="px-3 py-2 text-xs">
                      {mt.vencimento ? formatDateTime(mt.vencimento) : "—"}
                      {mt.pagaEm && <Badge color="#16a34a">paga</Badge>}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </Card>
        </div>
      )}

      {/* -------------------------------------------------------- DOCUMENTOS */}
      {aba === "documentos" && (
        <div className="grid gap-4 lg:grid-cols-[22rem_1fr]">
          <Card className="h-fit p-4">
            <h2 className="mb-3 flex items-center gap-2 text-sm font-semibold"><FileText size={16} /> Novo documento</h2>
            <form action={registrarDocumentoAction} className="flex flex-col gap-2">
              <input type="hidden" name="vehicleId" value={vid} />
              <Field label="Tipo" htmlFor="tipo" required hint="CRLV, IPVA, licenciamento, tacógrafo, ANTT…">
                <Select id="tipo" name="tipo" required defaultValue={TIPOS_DOC.find((t) => t.padrao)?.codigo ?? ""}>
                  {TIPOS_DOC.map((t) => <option key={t.codigo} value={t.codigo}>{t.rotulo}</option>)}
                </Select>
              </Field>
              <Field label="Número" htmlFor="numero"><Input id="numero" name="numero" /></Field>
              <div className="grid grid-cols-2 gap-2">
                <Field label="Emissão" htmlFor="emitidoEm"><Input id="emitidoEm" name="emitidoEm" type="date" /></Field>
                <Field label="Validade" htmlFor="validoAte"><Input id="validoAte" name="validoAte" type="date" /></Field>
              </div>
              {mostrar && <Field label="Valor" htmlFor="valor"><Input id="valor" name="valor" type="number" step="0.01" /></Field>}
              <Button type="submit" size="sm">Registrar</Button>
            </form>
          </Card>

          <Card className="overflow-hidden">
            <h2 className="border-b px-4 py-3 text-sm font-semibold">Documentos</h2>
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b bg-muted/50 text-left text-xs uppercase tracking-wide text-muted-foreground">
                  <th scope="col" className="px-3 py-2 font-medium">Tipo</th>
                  <th scope="col" className="px-3 py-2 font-medium">Número</th>
                  <th scope="col" className="px-3 py-2 font-medium">Validade</th>
                  {mostrar && <th scope="col" className="px-3 py-2 font-medium text-right">Valor</th>}
                </tr>
              </thead>
              <tbody>
                {docs.length === 0 && (
                  <tr><td colSpan={4} className="px-3 py-8 text-center text-muted-foreground">Nenhum documento registrado.</td></tr>
                )}
                {docs.map((d) => {
                  const vencido = d.validoAte != null && d.validoAte < new Date();
                  return (
                    <tr key={d.id} className="border-b last:border-0">
                      <td className="px-3 py-2 font-medium">{d.tipo}</td>
                      <td className="px-3 py-2 font-mono text-xs text-muted-foreground">{d.numero ?? "—"}</td>
                      <td className="px-3 py-2 text-xs">
                        {d.validoAte ? formatDateTime(d.validoAte) : "—"}
                        {vencido && <Badge color="#dc2626">vencido</Badge>}
                      </td>
                      {mostrar && <td className="px-3 py-2 text-right tabular-nums">{d.valor ? formatBRL(d.valor) : "—"}</td>}
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </Card>
        </div>
      )}
    </div>
  );
}
