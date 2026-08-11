"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { Home, Package, ScanLine, ClipboardList, Menu, X } from "lucide-react";
import { cn } from "@/lib/utils";
import { gruposVisiveis, type NavFlags, type RotulosMenu, type Acesso } from "./nav-items";
import { podeAbrir } from "@/lib/rotas";

const PRIMARY = [
  { href: "/dashboard", label: "Início", icon: Home },
  { href: "/ativos", label: "Ativos", icon: Package },
  { href: "/scan", label: "Escanear", icon: ScanLine, center: true },
  { href: "/inventario", label: "Inventário", icon: ClipboardList },
];

export function MobileNav(
  { flags, rotulos, acesso }: { flags?: NavFlags; rotulos?: RotulosMenu; acesso?: Acesso },
) {
  const path = usePathname();
  const grupos = gruposVisiveis(flags, rotulos, acesso);
  const [open, setOpen] = useState(false);
  const isActive = (href: string) => path === href || path.startsWith(href + "/");

  // A barra de baixo segue a mesma regra do menu: atalho para tela que a pessoa
  // não abre é convite para levar um "sem permissão".
  const atalhosPermitidos = PRIMARY.filter(
    (it) => podeAbrir(it.href, acesso?.permissoes ?? [], acesso?.irrestrito ?? acesso === undefined),
  );

  return (
    <>
      {open && (
        <div className="fixed inset-0 z-50 md:hidden">
          <div className="absolute inset-0 bg-black/50" onClick={() => setOpen(false)} aria-hidden />
          <div className="absolute inset-x-0 bottom-0 max-h-[82vh] overflow-y-auto rounded-t-3xl bg-card p-4 pb-6 shadow-2xl">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-lg font-bold">Menu</h2>
              <button onClick={() => setOpen(false)} aria-label="Fechar menu" className="grid h-10 w-10 place-items-center rounded-full border">
                <X size={20} />
              </button>
            </div>
            {grupos.map((grupo, gi) => (
              <div key={grupo.titulo || `g${gi}`} className="mb-5">
                {grupo.titulo && (
                  <h3 className="mb-2 px-1 text-xs font-bold uppercase tracking-wide text-muted-foreground">
                    {grupo.titulo}
                  </h3>
                )}
                <div className="grid grid-cols-3 gap-3">
                  {grupo.itens.map((it) => {
                    const Icon = it.icon;
                    const active = isActive(it.href);
                    return (
                      <Link key={it.href} href={it.href} onClick={() => setOpen(false)}
                        className={cn("flex flex-col items-center gap-2 rounded-2xl border p-3 text-center transition-colors",
                          active ? "border-2 border-primary bg-accent" : "hover:bg-muted")}>
                        <span className={cn("grid h-14 w-14 place-items-center rounded-2xl",
                          active ? "bg-primary text-primary-foreground" : "bg-accent text-accent-foreground")}>
                          <Icon size={26} />
                        </span>
                        <span className={cn("text-xs leading-tight", active ? "font-bold text-accent-foreground" : "font-semibold")}>{it.label}</span>
                      </Link>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      <nav className="fixed inset-x-0 bottom-0 z-40 flex h-[4.5rem] items-stretch border-t bg-card pb-[env(safe-area-inset-bottom)] md:hidden" aria-label="Navegação principal">
        {atalhosPermitidos.map((it) => {
          const Icon = it.icon;
          const active = isActive(it.href);
          if (it.center) {
            return (
              <Link key={it.href} href={it.href} className="flex flex-1 flex-col items-center justify-center gap-0.5">
                <span className="-mt-7 grid h-16 w-16 place-items-center rounded-full bg-primary text-primary-foreground shadow-lg ring-4 ring-background">
                  <Icon size={30} />
                </span>
                <span className="text-xs font-bold text-primary">{it.label}</span>
              </Link>
            );
          }
          return (
            <Link key={it.href} href={it.href}
              className={cn("flex flex-1 flex-col items-center justify-center gap-1",
                active ? "font-bold text-primary" : "font-semibold text-muted-foreground")}>
              <Icon size={24} strokeWidth={active ? 2.4 : 2} />
              <span className="text-xs">{it.label}</span>
            </Link>
          );
        })}
        <button onClick={() => setOpen(true)} className="flex flex-1 flex-col items-center justify-center gap-1 font-semibold text-muted-foreground" aria-label="Abrir menu">
          <Menu size={24} />
          <span className="text-xs">Menu</span>
        </button>
      </nav>
    </>
  );
}
