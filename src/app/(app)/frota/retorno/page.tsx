import Link from "next/link";
import { requireUser } from "@/lib/auth";
import { Alert, Badge, Button, Card } from "@/components/ui";
import { Field, Input, Select, Textarea } from "@/components/form";
import { PhotoCapture } from "@/components/photo-capture";
import { viagensAbertas } from "@/modules/frota";
import { alcanceDeViagens } from "@/lib/guarda";
import { opcoesDe } from "@/modules/tipos";
import { formatDateTime } from "@/lib/utils";
import { registrarRetornoAction, cancelarViagemAction } from "../actions";
import { ChevronLeft, CarFront, Clock } from "lucide-react";

/** Há quanto tempo o veículo está fora, em texto curto. */
function haQuantoTempo(desde: Date) {
  const min = Math.floor((Date.now() - desde.getTime()) / 60000);
  if (min < 60) return `${min} min`;
  const h = Math.floor(min / 60);
  if (h < 24) return `${h}h${String(min % 60).padStart(2, "0")}`;
  return `${Math.floor(h / 24)}d ${h % 24}h`;
}

export default async function RetornoPage({
  searchParams,
}: { searchParams: Promise<{ viagem?: string; erro?: string }> }) {
  const s = await requireUser();
  const sp = await searchParams;
  // o Condutor vê só as viagens em que ele dirige
  const soProprias = (await alcanceDeViagens(s)) === "proprias";
  const [abertas, NIVEIS_TANQUE] = await Promise.all([
    viagensAbertas(s.orgId, soProprias ? s.userId : null), opcoesDe(s.orgId, "nivel_tanque"),
  ]);
  const escolhida = abertas.find((t) => t.id === Number(sp.viagem)) ?? (abertas.length === 1 ? abertas[0] : undefined);
  const agora = new Date();

  return (
    <div className="flex flex-col gap-4">
      <div>
        <Link href="/frota" className="mb-1 inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground">
          <ChevronLeft size={14} /> Frota
        </Link>
        <h1 className="text-xl font-bold">Retorno de veículo</h1>
        <p className="text-sm text-muted-foreground">
          {abertas.length} veículo(s) na rua agora.
        </p>
      </div>

      {sp.erro && <Alert>{sp.erro}</Alert>}

      {abertas.length === 0 ? (
        <Card className="p-8 text-center">
          <CarFront className="mx-auto mb-2 opacity-40" />
          <p className="text-sm text-muted-foreground">Nenhum veículo em viagem no momento.</p>
          <Button asChild variant="outline" size="sm" className="mt-3"><Link href="/frota/saida">Registrar uma saída</Link></Button>
        </Card>
      ) : (
        <div className="grid gap-4 lg:grid-cols-[24rem_1fr]">
          <Card className="h-fit overflow-hidden">
            <h2 className="border-b px-4 py-3 text-sm font-semibold">Veículos na rua</h2>
            <div className="max-h-[30rem] overflow-y-auto">
              {abertas.map((t) => {
                const atrasado = t.previsaoRetorno != null && t.previsaoRetorno < agora;
                return (
                  <Link key={t.id} href={`/frota/retorno?viagem=${t.id}`}
                    className={`block border-b px-4 py-3 last:border-0 hover:bg-muted/50 ${t.id === escolhida?.id ? "bg-accent" : ""}`}>
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-medium">{[t.marca, t.modelo].filter(Boolean).join(" ") || "Veículo"}</span>
                      <span className="font-mono text-xs text-muted-foreground">{t.placa}</span>
                      {atrasado && <Badge color="#dc2626">atrasado</Badge>}
                    </div>
                    <div className="mt-0.5 text-xs text-muted-foreground">
                      Com <b>{t.condutorNome}</b>{t.destino ? ` · para ${t.destino}` : ""}
                    </div>
                    <div className="mt-1 flex items-center gap-1 text-xs text-muted-foreground">
                      <Clock size={11} /> fora há {haQuantoTempo(t.saidaEm)} · saiu com {t.odometroSaida.toLocaleString("pt-BR")} km
                    </div>
                  </Link>
                );
              })}
            </div>
          </Card>

          {!escolhida ? (
            <Card className="grid place-items-center p-10 text-center text-sm text-muted-foreground">
              Escolha o veículo que voltou.
            </Card>
          ) : (
            <Card className="p-5">
              <div className="mb-4 border-b pb-3">
                <div className="flex flex-wrap items-center gap-2">
                  <h2 className="font-semibold">{[escolhida.marca, escolhida.modelo].filter(Boolean).join(" ")}</h2>
                  <span className="font-mono text-sm text-muted-foreground">{escolhida.placa}</span>
                </div>
                <p className="mt-1 text-sm text-muted-foreground">
                  Saiu em {formatDateTime(escolhida.saidaEm)} com <b>{escolhida.condutorNome}</b>,
                  hodômetro {escolhida.odometroSaida.toLocaleString("pt-BR")} km.
                  {escolhida.motivo && <> Motivo: {escolhida.motivo}</>}
                </p>
              </div>

              <form action={registrarRetornoAction} className="grid gap-4 sm:grid-cols-2">
                <input type="hidden" name="tripId" value={escolhida.id} />
                <input type="hidden" name="vehicleId" value={escolhida.vehicleId} />

                <Field label="Hodômetro no retorno (km)" htmlFor="odometroRetorno" required
                  hint={`Saiu com ${escolhida.odometroSaida.toLocaleString("pt-BR")} km. Não aceita valor menor.`}>
                  <Input id="odometroRetorno" name="odometroRetorno" type="number"
                    min={escolhida.odometroSaida} defaultValue={escolhida.odometroSaida} required />
                </Field>
                <Field label="Destino efetivo" htmlFor="destinoReal"
                  hint={escolhida.destino ? `Previsto: ${escolhida.destino}` : "Preencha se mudou o destino."}>
                  <Input id="destinoReal" name="destinoReal" defaultValue={escolhida.destino ?? ""} />
                </Field>

                <Field label="Nível do tanque" htmlFor="nivelTanqueRetorno">
                  <Select id="nivelTanqueRetorno" name="nivelTanqueRetorno" defaultValue="">
                    <option value="">—</option>
                    {NIVEIS_TANQUE.map((n) => <option key={n.codigo} value={n.codigo}>{n.rotulo}</option>)}
                  </Select>
                </Field>
                <Field label="Observações do retorno" htmlFor="observacaoRetorno">
                  <Input id="observacaoRetorno" name="observacaoRetorno" />
                </Field>

                <div className="sm:col-span-2 rounded-md border border-amber-500/40 bg-amber-500/5 p-3">
                  <Field label="Avarias constatadas" htmlFor="avarias"
                    hint="Descreva o que voltou danificado. Deixe em branco se está tudo certo.">
                    <Textarea id="avarias" name="avarias" rows={2} placeholder="Ex.: risco na porta traseira direita" />
                  </Field>
                  <label className="mt-2 flex items-start gap-2 text-sm">
                    <input type="checkbox" name="abrirManutencao" defaultChecked className="mt-0.5 h-4 w-4" />
                    <span>
                      Abrir ordem de manutenção quando houver avaria
                      <span className="mt-0.5 block text-xs text-muted-foreground">
                        O veículo fica em manutenção e sai da lista de disponíveis até a ordem ser concluída.
                      </span>
                    </span>
                  </label>
                </div>

                <div className="sm:col-span-2 border-t pt-4">
                  <h3 className="text-sm font-semibold">Avaliação do condutor</h3>
                  <p className="mb-3 text-xs text-muted-foreground">
                    Como {escolhida.condutorNome} conduziu e devolveu o veículo. Alimenta o histórico por condutor.
                  </p>
                  <div className="grid gap-4 sm:grid-cols-2">
                    <Field label="Nota" htmlFor="avaliacaoNota">
                      <Select id="avaliacaoNota" name="avaliacaoNota" defaultValue="">
                        <option value="">— não avaliar —</option>
                        <option value="5">5 — Excelente</option>
                        <option value="4">4 — Bom</option>
                        <option value="3">3 — Regular</option>
                        <option value="2">2 — Ruim</option>
                        <option value="1">1 — Péssimo</option>
                      </Select>
                    </Field>
                    <Field label="Comentário" htmlFor="avaliacaoObservacao">
                      <Input id="avaliacaoObservacao" name="avaliacaoObservacao" placeholder="Ex.: devolveu limpo e no horário" />
                    </Field>
                  </div>
                </div>

                <div className="sm:col-span-2 border-t pt-4">
                  <PhotoCapture destino={`frota/${escolhida.vehicleId}`} rotulo="Foto do veículo no retorno" />
                </div>

                <div className="flex flex-wrap gap-2 sm:col-span-2">
                  <Button type="submit">Registrar retorno</Button>
                  <Button asChild variant="outline"><Link href="/frota">Cancelar</Link></Button>
                </div>
              </form>

              {/* cancelar devolve o hodômetro: fica com quem fecha as viagens de todos */}
              {!soProprias && <form action={cancelarViagemAction} className="mt-4 flex flex-wrap items-end gap-2 border-t pt-4">
                <input type="hidden" name="tripId" value={escolhida.id} />
                <input type="hidden" name="vehicleId" value={escolhida.vehicleId} />
                <Field label="Cancelar esta saída" htmlFor="motivo"
                  hint="Use quando a saída foi lançada por engano — o hodômetro volta ao valor anterior.">
                  <Input id="motivo" name="motivo" placeholder="Motivo do cancelamento" />
                </Field>
                <Button variant="ghost" size="sm" type="submit" className="text-destructive hover:bg-destructive/10">
                  Cancelar saída
                </Button>
              </form>}
            </Card>
          )}
        </div>
      )}
    </div>
  );
}
