import Link from "next/link";
import { requireUserComEscopo } from "@/lib/auth";
import { contextoAtivo, locaisDaFilial } from "@/modules/contexto";
import { FiltroDeUnidade } from "@/components/filtro-unidade";
import { Alert, Badge, Button, Card } from "@/components/ui";
import { Field, Input, Select, Textarea } from "@/components/form";
import { PhotoCapture } from "@/components/photo-capture";
import { veiculosDisponiveis, condutoresDisponiveis, condutorDoUsuario } from "@/modules/frota";
import { alcanceDeViagens } from "@/lib/guarda";
import { opcoesDe, rotulosDe } from "@/modules/tipos";
import { assetFormOptions } from "@/modules/lookups";
import { registrarSaidaAction } from "../actions";
import { ChevronLeft, CarFront, TriangleAlert } from "lucide-react";


export default async function SaidaPage({
  searchParams,
}: { searchParams: Promise<{ veiculo?: string; erro?: string; todas?: string }> }) {
  const { s, escopo: abrangencia } = await requireUserComEscopo();
  const sp = await searchParams;

  // A chave do carro está na unidade onde a pessoa está.
  const contexto = await contextoAtivo(s, abrangencia);
  const soDaUnidade = sp.todas !== "1" && contexto.locationId != null;
  const unidade = soDaUnidade
    ? (await locaisDaFilial(s.orgId, contexto.locationId!)).map((l) => l.id)
    : null;
  const [disponiveis, condutores, opts, NIVEIS_TANQUE, CAT] = await Promise.all([
    veiculosDisponiveis(s.orgId, abrangencia, unidade), condutoresDisponiveis(s.orgId), assetFormOptions(s.orgId, abrangencia),
    opcoesDe(s.orgId, "nivel_tanque"), rotulosDe(s.orgId, "vehicle_category"),
  ]);
  const locais = opts.locations;
  const escolhido = disponiveis.find((v) => v.id === Number(sp.veiculo));
  // o Condutor (só trip:own) sai como ele mesmo — não escolhe quem dirige
  const soProprias = (await alcanceDeViagens(s)) === "proprias";
  const eu = soProprias ? await condutorDoUsuario(s.orgId, s.userId) : null;
  const euNome = eu
    ? (eu.tipo === "person" ? condutores.pessoas.find((p) => p.id === eu.id)?.nome : condutores.usuarios.find((u) => u.id === eu.id)?.nome) ?? s.name
    : null;
  const hoje = new Date();
  const vencidas = condutores.pessoas.filter((p) => p.validade && p.validade < hoje);

  return (
    <div className="flex flex-col gap-4">
      <div>
        <Link href="/frota" className="mb-1 inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground">
          <ChevronLeft size={14} /> Frota
        </Link>
        <h1 className="text-xl font-bold">Saída de veículo</h1>
        <p className="text-sm text-muted-foreground">
          {disponiveis.length} veículo(s) disponível(is). O hodômetro informado passa a ser o do veículo.
        </p>
      </div>

      {sp.erro && <Alert>{sp.erro}</Alert>}

      <FiltroDeUnidade unidade={contexto.localNome} ativo={soDaUnidade} caminho="/frota/saida"
        params={{ veiculo: sp.veiculo }} />

      {disponiveis.length === 0 ? (
        <Card className="p-8 text-center">
          <CarFront className="mx-auto mb-2 opacity-40" />
          <p className="text-sm text-muted-foreground">
            Nenhum veículo disponível. Todos estão em uso, em manutenção ou não liberados para saída.
          </p>
          <Button asChild variant="outline" size="sm" className="mt-3"><Link href="/frota">Ver a frota</Link></Button>
        </Card>
      ) : (
        <div className="grid gap-4 lg:grid-cols-[22rem_1fr]">
          <Card className="h-fit overflow-hidden">
            <h2 className="border-b px-4 py-3 text-sm font-semibold">Escolha o veículo</h2>
            <div className="max-h-[28rem] overflow-y-auto">
              {disponiveis.map((v) => (
                <Link key={v.id} href={`/frota/saida?veiculo=${v.id}`}
                  className={`flex items-center gap-3 border-b px-4 py-3 last:border-0 hover:bg-muted/50 ${v.id === escolhido?.id ? "bg-accent" : ""}`}>
                  <div className="min-w-0 flex-1">
                    <div className="truncate text-sm font-medium">{[v.marca, v.modelo].filter(Boolean).join(" ") || "Veículo"}</div>
                    <div className="flex flex-wrap items-center gap-1.5 text-xs text-muted-foreground">
                      <span className="font-mono">{v.placa}</span>
                      {v.tag && <Badge color="#0d9488">{v.tag}</Badge>}
                      <span>· {CAT[v.categoria ?? ""] ?? v.categoria}</span>
                    </div>
                  </div>
                  <span className="shrink-0 text-right text-xs tabular-nums text-muted-foreground">
                    {v.odometro.toLocaleString("pt-BR")} km
                  </span>
                </Link>
              ))}
            </div>
          </Card>

          {!escolhido ? (
            <Card className="grid place-items-center p-10 text-center text-sm text-muted-foreground">
              Escolha um veículo à esquerda para registrar a saída.
            </Card>
          ) : (
            <Card className="p-5">
              <div className="mb-4 flex flex-wrap items-center gap-2 border-b pb-3">
                <h2 className="font-semibold">{[escolhido.marca, escolhido.modelo].filter(Boolean).join(" ")}</h2>
                <span className="font-mono text-sm text-muted-foreground">{escolhido.placa}</span>
                {escolhido.cnhExigida && <Badge color="#d97706">Exige CNH {escolhido.cnhExigida}</Badge>}
              </div>

              <form action={registrarSaidaAction} className="grid gap-4 sm:grid-cols-2">
                <input type="hidden" name="vehicleId" value={escolhido.id} />

                {eu ? (
                  <Field label="Condutor" htmlFor="condutor"
                    hint="A viagem é registrada no seu nome.">
                    <Input id="condutor" value={euNome ?? ""} readOnly />
                  </Field>
                ) : (
                <Field label="Condutor" htmlFor="condutor" required
                  hint={escolhido.cnhExigida ? `Este veículo exige CNH categoria ${escolhido.cnhExigida}.` : "Quem vai dirigir."}>
                  <Select id="condutor" name="condutor" required defaultValue="">
                    <option value="" disabled>Escolha…</option>
                    {condutores.pessoas.length > 0 && (
                      <optgroup label="Pessoas">
                        {condutores.pessoas.map((p) => (
                          <option key={`p${p.id}`} value={`person:${p.id}`}>
                            {p.nome}{p.categoria ? ` — CNH ${p.categoria}` : ""}
                            {p.validade && p.validade < hoje ? " (vencida)" : ""}
                          </option>
                        ))}
                      </optgroup>
                    )}
                    <optgroup label="Usuários do sistema">
                      {condutores.usuarios.map((u) => <option key={`u${u.id}`} value={`user:${u.id}`}>{u.nome}</option>)}
                    </optgroup>
                  </Select>
                </Field>
                )}

                <Field label="Hodômetro na saída (km)" htmlFor="odometroSaida" required
                  hint={`Registrado: ${escolhido.odometro.toLocaleString("pt-BR")} km. Não aceita valor menor.`}>
                  <Input id="odometroSaida" name="odometroSaida" type="number" min={escolhido.odometro}
                    defaultValue={escolhido.odometro} required />
                </Field>

                <Field label="Origem" htmlFor="origem"><Input id="origem" name="origem" placeholder="Sede" /></Field>
                <Field label="Destino" htmlFor="destino"><Input id="destino" name="destino" placeholder="Ex.: Hospital Municipal" /></Field>

                <div className="sm:col-span-2">
                  <Field label="Motivo" htmlFor="motivo" hint="Para que o veículo está saindo.">
                    <Textarea id="motivo" name="motivo" rows={2} placeholder="Ex.: transporte de equipe para o evento" />
                  </Field>
                </div>

                <Field label="Local de saída" htmlFor="locationId">
                  <Select id="locationId" name="locationId" defaultValue="">
                    <option value="">—</option>
                    {locais.map((l) => <option key={l.id} value={l.id}>{l.name}</option>)}
                  </Select>
                </Field>
                <Field label="Nível do tanque" htmlFor="nivelTanqueSaida">
                  <Select id="nivelTanqueSaida" name="nivelTanqueSaida" defaultValue="">
                    <option value="">—</option>
                    {NIVEIS_TANQUE.map((n) => <option key={n.codigo} value={n.codigo}>{n.rotulo}</option>)}
                  </Select>
                </Field>

                <Field label="Previsão de retorno" htmlFor="previsaoRetorno">
                  <Input id="previsaoRetorno" name="previsaoRetorno" type="datetime-local" />
                </Field>
                <Field label="Passageiros" htmlFor="passageiros">
                  <Input id="passageiros" name="passageiros" type="number" min="0" />
                </Field>

                <div className="sm:col-span-2">
                  <Field label="Observações da saída" htmlFor="observacaoSaida"
                    hint="Estado do veículo, avarias já existentes, itens levados.">
                    <Textarea id="observacaoSaida" name="observacaoSaida" rows={2} />
                  </Field>
                </div>

                <div className="sm:col-span-2 border-t pt-4">
                  <PhotoCapture destino={`frota/${escolhido.id}`} rotulo="Foto do veículo na saída" />
                </div>

                <div className="flex gap-2 sm:col-span-2">
                  <Button type="submit">Registrar saída</Button>
                  <Button asChild variant="outline"><Link href="/frota">Cancelar</Link></Button>
                </div>
              </form>
            </Card>
          )}
        </div>
      )}

      {!eu && vencidas.length > 0 && (
        <p className="flex items-start gap-2 rounded-md bg-amber-500/10 p-3 text-sm">
          <TriangleAlert size={16} className="mt-0.5 shrink-0 text-amber-600" />
          <span>
            {vencidas.length} condutor(es) com CNH vencida: {vencidas.map((p) => p.nome).join(", ")}.
            O sistema não bloqueia a saída — a decisão é de quem opera —, mas a validade fica registrada na viagem.
          </span>
        </p>
      )}
    </div>
  );
}
