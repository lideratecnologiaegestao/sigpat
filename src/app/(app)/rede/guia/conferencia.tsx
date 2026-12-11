import { formatDateTime } from "@/lib/utils";
import { Button, Card } from "@/components/ui";
import { Field, Textarea } from "@/components/form";
import type { Conferencia } from "@/modules/guia";
import { conferirEntradaAction } from "./actions";

/**
 * Cartão "Conferência da equipe" do Manual de TI (FR-06): o mesmo para guia e
 * roteiro. Quem tem `network:execute` marca ou desfaz; o histórico fica.
 */
export function CartaoDeConferencia({
  alvo, id, slug, conferencia: c, historico, hashAtual, podeConferir, oQue,
}: {
  alvo: "guia" | "roteiro";
  id: number;
  slug?: string;
  conferencia: Conferencia;
  historico: { id: number; status: string; note: string | null; contentHash: string; em: Date; por: string }[];
  hashAtual: string;
  podeConferir: boolean;
  /** "o guia", "o roteiro" — para as frases. */
  oQue: string;
}) {
  return (
    <Card className="flex flex-col gap-3 p-5">
      <h2 className="text-sm font-semibold">Conferência da equipe</h2>
      {c.conferido
        ? <p className="text-sm">Conferido por <b>{c.por}</b> em {formatDateTime(c.em)}{c.nota ? `: ${c.nota}` : "."}</p>
        : c.mudou
          ? <p className="text-sm">{oQue[0].toUpperCase() + oQue.slice(1)} mudou depois da última conferência ({c.por}, {formatDateTime(c.em)}). Precisa ser conferido de novo.</p>
          : <p className="text-sm text-muted-foreground">Ninguém da equipe conferiu {oQue} ainda.</p>}
      {podeConferir && (
        <form action={conferirEntradaAction} className="flex flex-col gap-2">
          <input type="hidden" name="alvo" value={alvo} />
          <input type="hidden" name="id" value={id} />
          {slug && <input type="hidden" name="slug" value={slug} />}
          <input type="hidden" name="conferido" value={c.conferido ? "0" : "1"} />
          <Field label={c.conferido ? "Por que desfazer? (opcional)" : "Onde testou? (opcional)"} htmlFor="nota">
            <Textarea id="nota" name="nota" rows={2} maxLength={1000}
              placeholder={c.conferido ? "" : "Ex.: Huawei S5735, firmware V200R021"} />
          </Field>
          <div>
            <Button type="submit" variant={c.conferido ? "outline" : "default"}>
              {c.conferido ? "Desfazer a conferência" : "Marcar como conferido"}
            </Button>
          </div>
        </form>
      )}
      {historico.length > 0 && (
        <details className="text-sm">
          <summary className="cursor-pointer text-muted-foreground">Histórico ({historico.length})</summary>
          <ul className="mt-2 flex flex-col gap-1">
            {historico.map((h) => (
              <li key={h.id}>
                {formatDateTime(h.em)} — {h.por}: {h.status === "conferido" ? "conferiu" : "desfez a conferência"}
                {h.contentHash !== hashAtual ? " (outra versão)" : ""}
                {h.note ? ` — ${h.note}` : ""}
              </li>
            ))}
          </ul>
        </details>
      )}
    </Card>
  );
}
