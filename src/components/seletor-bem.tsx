"use client";
import { useEffect, useRef, useState } from "react";
import { Search, X, Check, Loader2, PackageSearch } from "lucide-react";
import { cn } from "@/lib/utils";

/**
 * Campo que escolhe um bem.
 *
 * Substitui a lista ordenada, que só funciona enquanto os bens cabem numa tela.
 * Dois caminhos, na ordem em que a operação de fato acontece:
 *
 *  1. **o código** — quem está com o bem na mão lê a etiqueta e digita;
 *  2. **Buscar** — abre o modal com os filtros, para quem não tem o número.
 *
 * A busca fica na unidade ativa no cabeçalho, com um clique para ampliar: quem
 * trabalha em Manaus procura o bem de Manaus, e a rede inteira só atrapalharia.
 */

export type BemEscolhido = {
  id: number; etiqueta: string | null; nome: string; serie: string | null;
  categoria: string | null; local: string | null; situacao: string | null;
  marca: string | null; emUso: boolean;
};

type Opcao = { id: number; name: string };

export function SeletorBem({
  name, label = "Bem", required, inicial, unidade, filtros, somenteLivres, hint,
}: {
  name: string;
  label?: string;
  required?: boolean;
  inicial?: BemEscolhido | null;
  /** Nome da unidade do cabeçalho, para a tela dizer onde está procurando. */
  unidade?: string | null;
  filtros?: { categorias: Opcao[]; locais: Opcao[]; status: Opcao[] };
  somenteLivres?: boolean;
  hint?: string;
}) {
  const [escolhido, setEscolhido] = useState<BemEscolhido | null>(inicial ?? null);
  const [codigo, setCodigo] = useState("");
  const [erro, setErro] = useState<string | null>(null);
  const [buscando, setBuscando] = useState(false);
  const [aberto, setAberto] = useState(false);

  /** Procura pelo código digitado e escolhe quando houver um só resultado. */
  async function porCodigo() {
    const termo = codigo.trim();
    if (!termo) return;
    setBuscando(true); setErro(null);
    try {
      const r = await fetch(`/api/buscar/bens?q=${encodeURIComponent(termo)}&todos=1${somenteLivres ? "&livres=1" : ""}`);
      const { itens } = (await r.json()) as { itens: BemEscolhido[] };
      const exato = itens.find((i) => i.etiqueta?.toLowerCase() === termo.toLowerCase());
      if (exato) { setEscolhido(exato); setCodigo(""); }
      else if (itens.length === 1) { setEscolhido(itens[0]); setCodigo(""); }
      else if (itens.length === 0) setErro("Nenhum bem com esse código na sua área.");
      else { setAberto(true); setErro(null); }
    } catch {
      setErro("Não foi possível buscar agora.");
    } finally {
      setBuscando(false);
    }
  }

  return (
    <div className="flex flex-col gap-1.5">
      <span className="text-sm font-medium">
        {label} {required && <span className="text-destructive">*</span>}
      </span>

      {/* O valor que o formulário envia é sempre o id — nunca o texto digitado. */}
      <input type="hidden" name={name} value={escolhido?.id ?? ""} required={required} />

      {escolhido ? (
        <div className="flex items-center gap-3 rounded-md border bg-muted/40 p-2.5">
          <div className="min-w-0 flex-1">
            <p className="truncate font-semibold">{escolhido.nome}</p>
            <p className="truncate text-xs text-muted-foreground">
              <span className="font-mono">{escolhido.etiqueta ?? "sem etiqueta"}</span>
              {escolhido.categoria && ` · ${escolhido.categoria}`}
              {escolhido.local && ` · ${escolhido.local}`}
            </p>
          </div>
          <button type="button" onClick={() => { setEscolhido(null); setErro(null); }}
            className="shrink-0 rounded-md border px-2.5 py-1.5 text-xs font-semibold hover:bg-muted">
            Trocar
          </button>
        </div>
      ) : (
        <div className="flex gap-2">
          <input
            value={codigo}
            onChange={(e) => { setCodigo(e.target.value); setErro(null); }}
            onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); porCodigo(); } }}
            placeholder="Número de patrimônio"
            aria-label={`${label} — número de patrimônio`}
            className="h-10 flex-1 rounded-md border bg-background px-3 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring"
          />
          <button type="button" onClick={porCodigo} disabled={buscando || !codigo.trim()}
            className="grid h-10 w-10 shrink-0 place-items-center rounded-md border hover:bg-muted disabled:opacity-40"
            aria-label="Procurar pelo código">
            {buscando ? <Loader2 size={16} className="animate-spin" /> : <Check size={16} />}
          </button>
          <button type="button" onClick={() => setAberto(true)}
            className="inline-flex h-10 shrink-0 items-center gap-1.5 rounded-md border px-3 text-sm font-semibold hover:bg-muted">
            <Search size={15} /> Buscar
          </button>
        </div>
      )}

      {erro && <p className="text-xs font-medium text-destructive">{erro}</p>}
      {hint && !erro && <p className="text-xs text-muted-foreground">{hint}</p>}

      {aberto && (
        <ModalBusca
          termoInicial={codigo}
          unidade={unidade}
          filtros={filtros}
          somenteLivres={somenteLivres}
          aoEscolher={(b) => { setEscolhido(b); setCodigo(""); setAberto(false); }}
          aoFechar={() => setAberto(false)}
        />
      )}
    </div>
  );
}

function ModalBusca({
  termoInicial, unidade, filtros, somenteLivres, aoEscolher, aoFechar,
}: {
  termoInicial: string;
  unidade?: string | null;
  filtros?: { categorias: Opcao[]; locais: Opcao[]; status: Opcao[] };
  somenteLivres?: boolean;
  aoEscolher: (b: BemEscolhido) => void;
  aoFechar: () => void;
}) {
  const [termo, setTermo] = useState(termoInicial);
  const [categoria, setCategoria] = useState("");
  const [local, setLocal] = useState("");
  const [status, setStatus] = useState("");
  const [todos, setTodos] = useState(false);
  const [itens, setItens] = useState<BemEscolhido[] | null>(null);
  const [carregando, setCarregando] = useState(false);
  const campo = useRef<HTMLInputElement>(null);

  useEffect(() => { campo.current?.focus(); }, []);
  useEffect(() => {
    const esc = (e: KeyboardEvent) => { if (e.key === "Escape") aoFechar(); };
    document.addEventListener("keydown", esc);
    return () => document.removeEventListener("keydown", esc);
  }, [aoFechar]);

  async function procurar() {
    setCarregando(true);
    const p = new URLSearchParams();
    if (termo.trim()) p.set("q", termo.trim());
    if (categoria) p.set("categoria", categoria);
    if (local) p.set("local", local);
    if (status) p.set("status", status);
    if (todos) p.set("todos", "1");
    if (somenteLivres) p.set("livres", "1");
    try {
      const r = await fetch(`/api/buscar/bens?${p.toString()}`);
      const dados = (await r.json()) as { itens: BemEscolhido[] };
      setItens(dados.itens);
    } finally {
      setCarregando(false);
    }
  }

  // Primeira carga: já traz o que existe na unidade, sem exigir um clique.
  // Roda uma vez só — `procurar` fora das dependências de propósito, senão a
  // consulta se repetiria a cada tecla digitada no filtro.
  useEffect(() => {
    procurar();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const campoCls = "h-9 w-full rounded-md border bg-background px-2 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring";

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center p-0 sm:items-center sm:p-4" role="dialog" aria-modal="true" aria-label="Buscar bem">
      <div className="absolute inset-0 bg-black/50" onClick={aoFechar} aria-hidden />
      <div className="relative flex max-h-[92vh] w-full max-w-3xl flex-col rounded-t-2xl border bg-card shadow-2xl sm:rounded-2xl">
        <div className="flex items-center justify-between gap-3 border-b px-4 py-3">
          <h2 className="flex items-center gap-2 text-base font-bold"><PackageSearch size={18} /> Buscar bem</h2>
          <button type="button" onClick={aoFechar} aria-label="Fechar"
            className="grid h-9 w-9 place-items-center rounded-md border hover:bg-muted">
            <X size={17} />
          </button>
        </div>

        <div className="border-b p-4">
          <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-4">
            <label className="flex flex-col gap-1 text-xs lg:col-span-2">
              <span className="font-bold">Patrimônio, nome ou série</span>
              <input ref={campo} value={termo} onChange={(e) => setTermo(e.target.value)}
                onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); procurar(); } }}
                className={campoCls} placeholder="CS-000123" />
            </label>
            {filtros && (
              <>
                <label className="flex flex-col gap-1 text-xs">
                  <span className="font-bold">Categoria</span>
                  <select value={categoria} onChange={(e) => setCategoria(e.target.value)} className={campoCls}>
                    <option value="">Todas</option>
                    {filtros.categorias.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
                  </select>
                </label>
                <label className="flex flex-col gap-1 text-xs">
                  <span className="font-bold">Local</span>
                  <select value={local} onChange={(e) => setLocal(e.target.value)} className={campoCls}>
                    <option value="">Todos</option>
                    {filtros.locais.map((l) => <option key={l.id} value={l.id}>{l.name}</option>)}
                  </select>
                </label>
                <label className="flex flex-col gap-1 text-xs">
                  <span className="font-bold">Situação</span>
                  <select value={status} onChange={(e) => setStatus(e.target.value)} className={campoCls}>
                    <option value="">Todas</option>
                    {filtros.status.map((x) => <option key={x.id} value={x.id}>{x.name}</option>)}
                  </select>
                </label>
              </>
            )}
          </div>

          <div className="mt-3 flex flex-wrap items-center gap-3">
            <button type="button" onClick={procurar} disabled={carregando}
              className="inline-flex h-9 items-center gap-1.5 rounded-md bg-primary px-4 text-sm font-semibold text-primary-foreground hover:opacity-90 disabled:opacity-60">
              {carregando ? <Loader2 size={15} className="animate-spin" /> : <Search size={15} />} Buscar
            </button>
            <label className="inline-flex items-center gap-2 text-sm">
              <input type="checkbox" checked={todos} onChange={(e) => { setTodos(e.target.checked); }} className="h-4 w-4" />
              Procurar em toda a minha área
            </label>
            {!todos && unidade && (
              <span className="text-xs text-muted-foreground">Procurando em <b className="text-foreground">{unidade}</b></span>
            )}
          </div>
        </div>

        <div className="min-h-0 flex-1 overflow-y-auto">
          {itens == null || carregando ? (
            <p className="p-8 text-center text-sm text-muted-foreground">Procurando…</p>
          ) : itens.length === 0 ? (
            <p className="p-8 text-center text-sm text-muted-foreground">
              Nada encontrado{!todos && unidade ? <> em <b>{unidade}</b>. Marque <b>procurar em toda a minha área</b>.</> : "."}
            </p>
          ) : (
            <table className="w-full text-sm">
              <thead className="sticky top-0 bg-muted/80 backdrop-blur">
                <tr className="border-b text-left text-xs uppercase tracking-wide text-muted-foreground">
                  <th className="px-3 py-2 font-bold">Patrimônio</th>
                  <th className="px-3 py-2 font-bold">Bem</th>
                  <th className="px-3 py-2 font-bold">Local</th>
                  <th className="px-3 py-2 font-bold">Situação</th>
                  <th className="px-3 py-2"><span className="sr-only">Escolher</span></th>
                </tr>
              </thead>
              <tbody>
                {itens.map((b) => (
                  <tr key={b.id} className="border-b last:border-0 hover:bg-muted/40">
                    <td className="px-3 py-2 font-mono text-xs">{b.etiqueta ?? "—"}</td>
                    <td className="px-3 py-2">
                      <span className="font-medium">{b.nome}</span>
                      {b.categoria && <span className="block text-xs text-muted-foreground">{b.categoria}</span>}
                    </td>
                    <td className="px-3 py-2 text-xs text-muted-foreground">{b.local ?? "—"}</td>
                    <td className="px-3 py-2 text-xs">
                      <span className={cn(b.emUso && "font-semibold text-amber-700 dark:text-amber-400")}>
                        {b.emUso ? "Em uso" : b.situacao ?? "—"}
                      </span>
                    </td>
                    <td className="px-3 py-2 text-right">
                      <button type="button" onClick={() => aoEscolher(b)}
                        className="rounded-md border px-3 py-1.5 text-xs font-semibold hover:bg-accent hover:text-accent-foreground">
                        Escolher
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </div>
  );
}
