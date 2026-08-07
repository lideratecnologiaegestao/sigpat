"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { Building2, ChevronDown } from "lucide-react";
import { cn } from "@/lib/utils";
import { gruposVisiveis, type NavFlags, type NavGroup } from "./nav-items";
import { LogoSigpat, CreditoLidera } from "./marca";

const CHAVE = "sigpat-menu-aberto";

/** O grupo que contém a rota atual — sempre aberto, para o usuário se localizar. */
function grupoDaRota(grupos: NavGroup[], path: string) {
  const dentro = (href: string) => path === href || path.startsWith(href + "/");
  // casa pelo item mais específico: /contabil/plano deve ganhar de /contabil
  let melhor: { titulo: string; tamanho: number } | null = null;
  for (const g of grupos) {
    for (const it of g.itens) {
      if (dentro(it.href) && (!melhor || it.href.length > melhor.tamanho)) {
        melhor = { titulo: g.titulo, tamanho: it.href.length };
      }
    }
  }
  return melhor?.titulo ?? null;
}

export function Sidebar({ orgName, flags }: { orgName: string; flags?: NavFlags }) {
  const path = usePathname();
  const grupos = gruposVisiveis(flags);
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

  const alternar = (titulo: string) => setAbertos((atual) => {
    const novo = new Set(atual);
    if (novo.has(titulo)) novo.delete(titulo); else novo.add(titulo);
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
                  "flex items-center gap-3 rounded-md px-3 py-2 text-sm transition-colors",
                  active ? "bg-accent font-medium text-accent-foreground" : "text-muted-foreground hover:bg-muted hover:text-foreground",
                )}
              >
                <Icon size={17} aria-hidden />
                {it.label}
              </Link>
            );
          });

          // O primeiro grupo não tem título: são os atalhos de uso constante,
          // que não devem poder ser escondidos.
          if (!grupo.titulo) {
            return <div key={`g${gi}`} className="flex flex-col gap-0.5">{itens}</div>;
          }

          const aberto = abertos.has(grupo.titulo);
          const painelId = `menu-grupo-${gi}`;
          const temAtivo = grupo.titulo === ativo;

          return (
            <div key={grupo.titulo} className="mt-1">
              <button
                type="button"
                onClick={() => alternar(grupo.titulo)}
                aria-expanded={aberto}
                aria-controls={painelId}
                className={cn(
                  "flex w-full items-center gap-2 rounded-md px-3 py-1.5 text-[10px] font-semibold uppercase tracking-wider transition-colors",
                  "text-muted-foreground/70 hover:bg-muted hover:text-foreground",
                  temAtivo && !aberto && "text-foreground",
                )}
              >
                <span className="flex-1 text-left">{grupo.titulo}</span>
                {/* fechado com a rota dentro: o ponto avisa onde o usuário está */}
                {temAtivo && !aberto && <span className="h-1.5 w-1.5 rounded-full bg-primary" aria-hidden />}
                <ChevronDown size={14} aria-hidden className={cn("shrink-0 transition-transform", aberto && "rotate-180")} />
              </button>
              <div id={painelId} hidden={!aberto} className="mt-0.5 flex flex-col gap-0.5">
                {itens}
              </div>
            </div>
          );
        })}
      </nav>

      <div className="border-t">
        <div className="flex items-center gap-2 px-3 py-2 text-xs text-muted-foreground">
          <Building2 size={14} aria-hidden />
          <span className="truncate" title={orgName}>{orgName}</span>
        </div>
        <CreditoLidera className="border-t" />
      </div>
    </aside>
  );
}
