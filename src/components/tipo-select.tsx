import Link from "next/link";
import { Field, Select } from "@/components/form";
import type { Tipo } from "@/modules/tipos";

/**
 * Lista de seleção alimentada pelo cadastro de tipos.
 *
 * Quando o registro guarda um código que saiu da lista (o tipo foi desativado,
 * ou veio de uma importação antiga), o valor é acrescentado como opção extra —
 * senão o navegador escolheria o primeiro item sozinho e a edição trocaria o
 * dado sem ninguém pedir.
 */
export function TipoSelect({
  name, label, opcoes, valor, hint, required, rotulos, semRotulo,
}: {
  name: string;
  label: string;
  opcoes: Tipo[];
  /** Código gravado no registro. */
  valor?: string | null;
  hint?: string;
  required?: boolean;
  /** Código → rótulo, incluindo desativados, para nomear o valor órfão. */
  rotulos?: Record<string, string>;
  /** Não oferecer "—": use quando o campo aceita ficar vazio. */
  semRotulo?: boolean;
}) {
  const padrao = opcoes.find((o) => o.padrao)?.codigo;
  const atual = valor ?? padrao ?? "";
  const orfao = atual && !opcoes.some((o) => o.codigo === atual);

  return (
    <Field label={label} htmlFor={name} required={required} hint={hint}>
      <Select id={name} name={name} defaultValue={atual} required={required}>
        {!required && !semRotulo && <option value="">—</option>}
        {opcoes.map((o) => <option key={o.codigo} value={o.codigo}>{o.rotulo}</option>)}
        {orfao && (
          <option value={atual}>
            {rotulos?.[atual] ?? atual} (fora da lista)
          </option>
        )}
      </Select>
    </Field>
  );
}

/** Aviso mostrado quando a lista está vazia, com o caminho para preenchê-la. */
export function ListaVazia({ titulo, dominio }: { titulo: string; dominio: string }) {
  return (
    <p className="text-xs text-muted-foreground">
      Nenhum item em “{titulo}”.{" "}
      <Link href={`/config/tipos?d=${dominio}`} className="underline">Cadastre em Listas do sistema</Link>.
    </p>
  );
}
