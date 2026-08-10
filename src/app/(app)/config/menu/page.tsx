import Link from "next/link";
import { ChevronLeft, ListTree, RotateCcw, Save } from "lucide-react";
import { requireUser } from "@/lib/auth";
import { getOrgSettings } from "@/modules/org-settings";
import { NAV_GROUPS } from "@/components/nav-items";
import { Button, Card } from "@/components/ui";
import { salvarRotulosAction, restaurarRotulosAction } from "./actions";

export const metadata = { title: "Nomes dos menus" };

export default async function MenuPage({ searchParams }: { searchParams: Promise<{ ok?: string }> }) {
  const s = await requireUser();
  const [settings, sp] = await Promise.all([getOrgSettings(s.orgId), searchParams]);
  const { itens = {}, grupos = {} } = settings.menuRotulos;

  // Grupos de módulo desligado continuam na tela: quem liga a contabilidade
  // depois não deveria ter de voltar aqui para renomeá-la.
  const total = Object.keys(itens).length + Object.keys(grupos).length;

  return (
    <div className="flex flex-col gap-4">
      <div>
        <Link href="/config" className="mb-1 inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground">
          <ChevronLeft size={14} /> Configurações
        </Link>
        <h1 className="flex items-center gap-2 text-xl font-bold"><ListTree size={20} /> Nomes dos menus</h1>
        <p className="text-sm text-muted-foreground">
          Use o vocabulário da sua entidade. A igreja chama de <em>Ministérios</em> o que a escola
          chama de <em>Departamentos</em> — o sistema não precisa insistir no nome dele.
        </p>
      </div>

      {sp.ok && (
        <p className="max-w-2xl rounded-md border border-green-600/30 bg-green-600/10 px-3 py-2 text-sm font-medium text-green-800 dark:text-green-400">
          {sp.ok}
        </p>
      )}

      <form action={salvarRotulosAction} className="flex max-w-3xl flex-col gap-4">
        {NAV_GROUPS.map((g) => (
          <Card key={g.chave} className="p-4">
            {g.titulo ? (
              <label className="mb-3 flex flex-col gap-1 border-b pb-3 sm:flex-row sm:items-center sm:gap-3">
                <span className="w-44 shrink-0 text-xs font-bold uppercase tracking-wide text-muted-foreground">
                  Seção
                </span>
                <span className="w-40 shrink-0 truncate text-sm text-muted-foreground" title={g.titulo}>
                  {g.titulo}
                </span>
                <input
                  name={`grupo:${g.chave}`}
                  defaultValue={grupos[g.chave] ?? ""}
                  placeholder={g.titulo}
                  maxLength={32}
                  className="h-9 w-full rounded-md border bg-background px-2 text-sm font-semibold outline-none focus-visible:ring-2 focus-visible:ring-ring"
                />
              </label>
            ) : (
              <p className="mb-3 border-b pb-3 text-xs font-bold uppercase tracking-wide text-muted-foreground">
                Atalhos do topo
              </p>
            )}

            <div className="flex flex-col gap-2">
              {g.itens.map((it) => {
                const Icon = it.icon;
                return (
                  <label key={it.href} className="flex flex-col gap-1 sm:flex-row sm:items-center sm:gap-3">
                    <span className="flex w-44 shrink-0 items-center gap-2 text-sm">
                      <Icon size={16} className="shrink-0 text-muted-foreground" />
                      <span className="truncate" title={it.label}>{it.label}</span>
                    </span>
                    <span className="hidden w-40 shrink-0 truncate font-mono text-xs text-muted-foreground sm:block">
                      {it.href}
                    </span>
                    <input
                      name={`item:${it.href}`}
                      defaultValue={itens[it.href] ?? ""}
                      placeholder={it.label}
                      maxLength={32}
                      className="h-9 w-full rounded-md border bg-background px-2 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring"
                    />
                  </label>
                );
              })}
            </div>
          </Card>
        ))}

        <div className="sticky bottom-4 flex flex-wrap items-center gap-3 rounded-md border bg-card p-3 shadow-sm">
          <Button type="submit"><Save size={16} /> Salvar nomes</Button>
          <span className="text-sm text-muted-foreground">
            Campo em branco usa o nome padrão. {total > 0 && `Hoje há ${total} nome(s) personalizado(s).`}
          </span>
        </div>
      </form>

      <form action={restaurarRotulosAction} className="max-w-3xl">
        <Button type="submit" variant="outline"><RotateCcw size={16} /> Restaurar todos os nomes padrão</Button>
      </form>

      <p className="max-w-3xl text-xs text-muted-foreground">
        A troca vale para todos os usuários desta organização e muda apenas o que aparece no menu —
        os endereços das telas continuam os mesmos, então links salvos nos favoritos seguem valendo.
      </p>
    </div>
  );
}
