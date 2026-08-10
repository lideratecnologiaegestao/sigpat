import Link from "next/link";
import { CalendarClock, Plus, Trash2, Check } from "lucide-react";
import { Badge, Button, Card } from "@/components/ui";
import { Field, Input, Select } from "@/components/form";
import { formatDate } from "@/lib/utils";
import { INTERVALOS } from "@/modules/maintenance";

export type Plano = {
  id: number; titulo: string; tipo: string;
  intervaloTipo: string; intervaloValor: number;
  proxima: Date | null; proximaMedida: number | null; ultima: Date | null; ativo: boolean;
};

/** Atalhos do que se combina na prática — ninguém pensa "a cada 180 dias". */
const PRESETS = [
  { rotulo: "Mensal", tipo: "months", valor: 1 },
  { rotulo: "Trimestral", tipo: "months", valor: 3 },
  { rotulo: "Semestral", tipo: "months", valor: 6 },
  { rotulo: "Anual", tipo: "months", valor: 12 },
];

const unidadeDe = (tipo: string) => INTERVALOS.find((i) => i.valor === tipo)?.unidade ?? tipo;

/**
 * Planos de manutenção periódica de um bem.
 *
 * Um bem tem **vários**: o ar-condicionado quer limpeza de seis em seis meses e
 * revisão anual; a mesa de som quer limpeza trimestral. Por isso a tela é uma
 * lista com um formulário embaixo, e não um par de campos no cadastro.
 */
export function PlanosPreventivos({
  itemId, itemType = "asset", planos, tipos, rotulos, acaoCriar, acaoConcluir, acaoRemover, podeEditar = true,
}: {
  itemId: number;
  itemType?: string;
  planos: Plano[];
  tipos: { codigo: string; rotulo: string; padrao?: boolean }[];
  rotulos: Record<string, string>;
  acaoCriar: (fd: FormData) => void;
  acaoConcluir: (fd: FormData) => void;
  acaoRemover: (fd: FormData) => void;
  podeEditar?: boolean;
}) {
  const agora = Date.now();

  return (
    <Card className="p-4">
      <div className="mb-1 flex flex-wrap items-baseline justify-between gap-2">
        <h2 className="flex items-center gap-2 text-sm font-bold">
          <CalendarClock size={16} /> Manutenção periódica
        </h2>
        <Link href="/manutencao/preventiva" className="text-xs font-semibold text-primary hover:underline">
          Todos os planos
        </Link>
      </div>
      <p className="mb-3 text-xs text-muted-foreground">
        O que este bem precisa de tempos em tempos. Cada plano avisa sozinho quando a data chega —
        na central de alertas e no painel.
      </p>

      {planos.length === 0 ? (
        <p className="mb-4 rounded-md border border-dashed p-3 text-sm text-muted-foreground">
          Nenhum plano cadastrado. Se este bem precisa de limpeza, revisão ou calibração de tempos
          em tempos, cadastre abaixo.
        </p>
      ) : (
        <ul className="mb-4 flex flex-col gap-2">
          {planos.map((p) => {
            const vencido = p.proxima != null && new Date(p.proxima).getTime() < agora;
            return (
              <li key={p.id} className="flex flex-wrap items-center gap-2 rounded-md border p-2.5">
                <div className="min-w-0 flex-1">
                  <p className="flex flex-wrap items-center gap-2 font-semibold">
                    {p.titulo}
                    <Badge color="#6b7280">{rotulos[p.tipo] ?? p.tipo}</Badge>
                    {vencido && <Badge color="#dc2626">vencida</Badge>}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    A cada <b>{p.intervaloValor} {unidadeDe(p.intervaloTipo)}</b>
                    {p.proxima && <> · próxima em <b className={vencido ? "text-destructive" : ""}>{formatDate(p.proxima)}</b></>}
                    {p.proximaMedida != null && <> · na marca de <b>{p.proximaMedida}</b></>}
                    {p.ultima && <> · última em {formatDate(p.ultima)}</>}
                  </p>
                </div>
                {podeEditar && (
                  <div className="flex gap-1">
                    <form action={acaoConcluir}>
                      <input type="hidden" name="id" value={p.id} />
                      <input type="hidden" name="voltarPara" value={`/ativos/${itemId}`} />
                      <Button type="submit" variant="outline" size="sm" title="Registrar como feita e agendar a próxima">
                        <Check size={14} /> Feita
                      </Button>
                    </form>
                    <form action={acaoRemover}>
                      <input type="hidden" name="id" value={p.id} />
                      <input type="hidden" name="voltarPara" value={`/ativos/${itemId}`} />
                      <Button type="submit" variant="ghost" size="sm" className="text-destructive" title="Remover plano">
                        <Trash2 size={14} />
                      </Button>
                    </form>
                  </div>
                )}
              </li>
            );
          })}
        </ul>
      )}

      {podeEditar && (
        <form action={acaoCriar} className="grid grid-cols-1 gap-3 border-t pt-4 sm:grid-cols-6">
          <input type="hidden" name="itemId" value={itemId} />
          <input type="hidden" name="itemType" value={itemType} />
          <input type="hidden" name="voltarPara" value={`/ativos/${itemId}`} />

          <div className="sm:col-span-3">
            <Field label="O que será feito" htmlFor="title" required>
              <Input id="title" name="title" required maxLength={200} placeholder="Ex.: Limpeza dos filtros" />
            </Field>
          </div>
          <div className="sm:col-span-3">
            <Field label="Tipo" htmlFor="maintenanceType">
              <Select id="maintenanceType" name="maintenanceType" defaultValue={tipos.find((t) => t.padrao)?.codigo ?? tipos[0]?.codigo ?? ""}>
                {tipos.map((t) => <option key={t.codigo} value={t.codigo}>{t.rotulo}</option>)}
              </Select>
            </Field>
          </div>

          <div className="sm:col-span-2">
            <Field label="A cada" htmlFor="intervalValue" required>
              <Input id="intervalValue" name="intervalValue" type="number" min={1} defaultValue={6} required />
            </Field>
          </div>
          <div className="sm:col-span-2">
            <Field label="Unidade" htmlFor="intervalType">
              <Select id="intervalType" name="intervalType" defaultValue="months">
                {INTERVALOS.map((i) => <option key={i.valor} value={i.valor}>{i.rotulo}</option>)}
              </Select>
            </Field>
          </div>
          <div className="sm:col-span-2">
            <Field label="Primeira vez em" htmlFor="nextDueAt" hint="Em branco, conta a partir de hoje.">
              <Input id="nextDueAt" name="nextDueAt" type="date" />
            </Field>
          </div>

          <div className="flex flex-wrap items-center gap-2 sm:col-span-6">
            <Button type="submit"><Plus size={15} /> Cadastrar plano</Button>
            <span className="text-xs text-muted-foreground">
              Atalhos:{" "}
              {PRESETS.map((x) => (
                <button key={x.rotulo} type="submit" name="preset" value={`${x.tipo}:${x.valor}`}
                  className="mx-0.5 rounded border px-1.5 py-0.5 font-semibold hover:bg-muted">
                  {x.rotulo}
                </button>
              ))}
            </span>
          </div>
        </form>
      )}
    </Card>
  );
}
