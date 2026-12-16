"use client";
import { useActionState } from "react";
import { KeyRound } from "lucide-react";
import { Alert, Button, Card } from "@/components/ui";
import { Field, Input, Select } from "@/components/form";
import { formatDateTime } from "@/lib/utils";
import { emitirTokenAction, type ResultadoEmissao } from "./actions";

const vazio: ResultadoEmissao = {};

/** Formulário de emissão. O token emitido aparece aqui uma única vez. */
export function EmitirToken({ escopos, validades }: {
  escopos: { chave: string; rotulo: string }[];
  validades: readonly number[];
}) {
  const [r, emitir, pendente] = useActionState(emitirTokenAction, vazio);

  return (
    <Card className="p-4">
      <h2 className="mb-3 flex items-center gap-2 text-sm font-semibold"><KeyRound size={16} /> Emitir token</h2>

      {r.token && (
        <div className="mb-4 flex flex-col gap-2" role="status">
          <Alert tone="success">
            Token <strong>{r.nome}</strong> emitido, válido até {formatDateTime(r.expiraEm)}.
            Copie agora: ele não será mostrado de novo.
          </Alert>
          <label htmlFor="token-emitido" className="text-xs font-medium text-muted-foreground">Token</label>
          <input id="token-emitido" readOnly value={r.token}
            onFocus={(e) => e.currentTarget.select()}
            className="h-10 w-full rounded-md border bg-muted px-3 font-mono text-xs" />
          <p className="text-xs text-muted-foreground">
            Use no cabeçalho <code className="font-mono">Authorization: Bearer &lt;token&gt;</code>.
          </p>
        </div>
      )}

      <form action={emitir} className="grid max-w-xl gap-3">
        <Field label="Para que serve" htmlFor="nome">
          <Input id="nome" name="nome" required maxLength={120} placeholder="Ex.: Painel do almoxarifado" />
        </Field>
        <fieldset className="flex flex-col gap-2">
          <legend className="mb-1 text-sm font-medium">O que o token pode fazer</legend>
          {escopos.map((e) => (
            <label key={e.chave} className="flex items-start gap-2 text-sm">
              <input type="checkbox" name="escopos" value={e.chave} className="mt-1" />
              <span><span className="font-mono text-xs">{e.chave}</span> — {e.rotulo}</span>
            </label>
          ))}
        </fieldset>
        <Field label="Validade" htmlFor="dias">
          <Select id="dias" name="dias" defaultValue="90">
            {validades.map((d) => <option key={d} value={d}>{d} dias</option>)}
          </Select>
        </Field>
        {r.erro && <Alert>{r.erro}</Alert>}
        <div><Button type="submit" disabled={pendente}>{pendente ? "Emitindo…" : "Emitir token"}</Button></div>
      </form>
    </Card>
  );
}
