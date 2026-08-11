import Link from "next/link";
import { Building2, Globe } from "lucide-react";

/**
 * Aviso de que a lista está limitada à unidade do cabeçalho, com a saída.
 *
 * Nasceu de uma confusão real: a tela de empréstimos mostrava bens de três
 * unidades enquanto o cabeçalho dizia uma. Filtrar em silêncio seria trocar uma
 * confusão por outra — "cadê o bem que eu sei que existe?" —, então a regra
 * aqui é dizer o que está sendo mostrado e como ver o resto.
 */
export function FiltroDeUnidade({
  unidade, ativo, caminho, params,
}: {
  /** Nome da unidade ativa. Sem ela não há o que avisar. */
  unidade: string | null;
  /** Verdadeiro quando a lista está limitada à unidade. */
  ativo: boolean;
  caminho: string;
  /** Parâmetros da tela, preservados no link. */
  params?: Record<string, string | undefined>;
}) {
  if (!unidade) return null;

  const url = (todas: boolean) => {
    const p = new URLSearchParams();
    for (const [k, v] of Object.entries(params ?? {})) if (v && k !== "todas") p.set(k, v);
    if (todas) p.set("todas", "1");
    const q = p.toString();
    return q ? `${caminho}?${q}` : caminho;
  };

  return (
    <p className="flex flex-wrap items-center gap-x-2 gap-y-1 rounded-md border bg-muted/40 px-3 py-2 text-sm">
      {ativo ? (
        <>
          <Building2 size={15} className="shrink-0 text-muted-foreground" />
          <span>
            Mostrando o que está em <b>{unidade}</b>.
          </span>
          <Link href={url(true)} className="font-semibold text-primary hover:underline">
            Ver toda a minha área
          </Link>
        </>
      ) : (
        <>
          <Globe size={15} className="shrink-0 text-muted-foreground" />
          <span>Mostrando <b>toda a sua área de atuação</b>.</span>
          <Link href={url(false)} className="font-semibold text-primary hover:underline">
            Ver só {unidade}
          </Link>
        </>
      )}
    </p>
  );
}
