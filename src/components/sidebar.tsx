"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { Building2, ChevronDown } from "lucide-react";
import { cn } from "@/lib/utils";
import { gruposVisiveis, type NavFlags, type NavGroup, type RotulosMenu, type Acesso } from "./nav-items";
import { LogoSigpat, CreditoLidera } from "./marca";

const CHAVE = "sigpat-menu-aberto";

/**
 * O grupo que contém a rota atual — sempre aberto, para o usuário se localizar.
 * Devolve a **chave**, não o título: o título a organização pode renomear, e a
 * preferência de aberto/fechado não deve se perder por causa disso.
 */
function grupoDaRota(grupos: NavGroup[], path: string) {
  const dentro = (href: string) => path === href || path.startsWith(href + "/");
  // casa pelo item mais específico: /contabil/plano deve ganhar de /contabil
  let melhor: { chave: string; tamanho: number } | null = null;
  for (const g of grupos) {
    for (const it of g.itens) {
      if (dentro(it.href) && (!melhor || it.href.length > melhor.tamanho)) {
        melhor = { chave: g.chave, tamanho: it.href.length };
      }
    }
  }
  return melhor?.chave ?? null;
}

export function Sidebar(
  { orgName, flags, rotulos, acesso }: {
    orgName: string; flags?: NavFlags; rotulos?: RotulosMenu; acesso?: Acesso;
  },
) {
  const path = usePathname();
  const grupos = gruposVisiveis(flags, rotulos, acesso);
  const ativo = grupoDaRota(grupos, path);

  /*
   * O estado inicial vem só da rota — servidor e cliente chegam ao mesmo
   * resultado, sem descompasso de hidratação. A preferência salva entra
   * depois, no efeito.
   */
  const [abertos, setAbertos] = useState<Set<string>>(() => new Set(ativo ? [ativo] : []));
  const [carregado, setCarregado] = useState(false);

  useEffect(() => {
    try {
      const salvo = localStorage.getItem(CHAVE);
      if (salvo) setAbertos(new Set(JSON.parse(salvo) as string[]));
    } catch { /* armazenamento indisponível: segue só com a rota */ }
    setCarregado(true);
  }, []);

  // navegou para outro grupo: abre o novo sem fechar o que o usuário deixou aberto
  useEffect(() => {
    if (!ativo) return;
    setAbertos((atual) => (atual.has(ativo) ? atual : new Set([...atual, ativo])));
  }, [ativo]);

  useEffect(() => {
    if (!carregado) return; // não sobrescreve a preferência antes de lê-la
    try { localStorage.setItem(CHAVE, JSON.stringify([...abertos])); } catch { /* sem persistência */ }
  }, [abertos, carregado]);

  const alternar = (chave: string) => setAbertos((atual) => {
    const novo = new Set(atual);
    if (novo.has(chave)) novo.delete(chave); else novo.add(chave);
    return novo;
  });

  return (
    <aside className="hidden w-60 shrink-0 flex-col border-r bg-card md:flex">
      <div className="flex items-center justify-center border-b px-4 py-3">
        <Link href="/dashboard" aria-label="SIGPAT — ir para o início">
          <LogoSigpat className="h-11" />
        </Link>
      </div>

      <nav className="flex flex-1 flex-col gap-1 overflow-y-auto p-2" aria-label="Menu principal">
        {grupos.map((grupo, gi) => {
          const itens = grupo.itens.map((it) => {
            const active = path === it.href || path.startsWith(it.href + "/");
            const Icon = it.icon;
            return (
              <Link
                key={it.href}
                href={it.href}
                aria-current={active ? "page" : undefined}
                className={cn(
                  // `relative` sustenta a barra do item ativo, que fica colada na
                  // borda esquerda do menu
                  "relative flex items-center gap-3 rounded-md py-2 pl-4 pr-3 text-sm font-medium transition-colors",
                  active
                    ? "bg-accent font-semibold text-accent-foreground"
                    : "text-muted-foreground hover:bg-muted hover:text-foreground",
                )}
              >
                {/* Cor sozinha não basta para dizer onde a pessoa está: a barra
                    dá a mesma informação por forma e posição. */}
                {active && (
                  <span aria-hidden className="absolute left-0 top-1.5 bottom-1.5 w-1 rounded-full bg-primary" />
                )}
                <Icon size={18} aria-hidden className={cn("shrink-0", active && "text-primary")} />
                <span className="truncate">{it.label}</span>
              </Link>
            );
          });

          // O primeiro grupo não tem título: são os atalhos de uso constante,
          // que não devem poder ser escondidos.
          if (!grupo.titulo) {
            return <div key={`g${gi}`} className="flex flex-col gap-0.5">{itens}</div>;
          }

          const aberto = abertos.has(grupo.chave);
          const painelId = `menu-grupo-${gi}`;
          const temAtivo = grupo.chave === ativo;

          return (
            <div key={grupo.chave} className="mt-1">
              <button
                type="button"
                onClick={() => alternar(grupo.chave)}
                aria-expanded={aberto}
                aria-controls={painelId}
                className={cn(
                  "flex w-full items-center gap-2 rounded-md px-3 py-2 text-xs font-bold uppercase tracking-wide transition-colors",
                  "text-muted-foreground hover:bg-muted hover:text-foreground",
                  temAtivo && "text-foreground",
                )}
              >
                <span className="flex-1 text-left">{grupo.titulo}</span>
                {/* fechado com a rota dentro: o ponto avisa onde o usuário está */}
                {temAtivo && !aberto && <span className="h-2 w-2 rounded-full bg-primary" aria-hidden />}
                <ChevronDown size={15} aria-hidden className={cn("shrink-0 transition-transform", aberto && "rotate-180")} />
              </button>
              <div id={painelId} hidden={!aberto} className="mt-0.5 flex flex-col gap-0.5">
                {itens}
              </div>
            </div>
          );
        })}
      </nav>

      <div className="border-t">
        <div className="flex items-center gap-2 px-3 py-2 text-xs font-semibold text-foreground">
          <Building2 size={14} aria-hidden className="shrink-0 text-muted-foreground" />
          <span className="truncate" title={orgName}>{orgName}</span>
        </div>
        <CreditoLidera className="border-t" />
      </div>
    </aside>
  );
}
