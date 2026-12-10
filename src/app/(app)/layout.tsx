import type { ReactNode } from "react";
import Link from "next/link";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { and, eq, isNull, or, sql } from "drizzle-orm";
import { requireUser } from "@/lib/auth";
import { db } from "@/db";
import { notifications, organizations } from "@/db/schema";
import { Sidebar } from "@/components/sidebar";
import { MobileNav } from "@/components/mobile-nav";
import { ThemeToggle } from "@/components/theme-toggle";
import { LogoSigpat } from "@/components/marca";
import { Button } from "@/components/ui";
import { getOrgSettings } from "@/modules/org-settings";
import { escopoDe, descreverEscopo } from "@/modules/escopo";
import { contextoAtivo } from "@/modules/contexto";
import { SeletorContexto } from "@/components/seletor-contexto";
import { trocarContextoAction } from "./contexto-actions";
import { logoutAction } from "./actions";
import { loadPermissions } from "@/lib/rbac";
import { permissaoDaRota, podeAbrir } from "@/lib/rotas";
import { SemPermissao } from "@/components/sem-permissao";
import { ehContaDeTv } from "@/modules/painel";
import { rotaLiberadaParaTv } from "@/lib/modo-tv";
import { LogOut, Bell } from "lucide-react";

export default async function AppLayout({ children }: { children: ReactNode }) {
  const s = await requireUser();
  const [[{ n: unread }], [org], settings] = await Promise.all([
    // alertas operacionais são da organização (userId nulo); os endereçados a
    // alguém só aparecem para essa pessoa
    db.select({ n: sql<number>`count(*)` }).from(notifications)
      .where(and(
        eq(notifications.organizationId, s.orgId),
        isNull(notifications.readAt),
        isNull(notifications.deletedAt),
        or(isNull(notifications.userId), eq(notifications.userId, s.userId)),
      )),
    db.select({ name: organizations.name }).from(organizations).where(eq(organizations.id, s.orgId)),
    getOrgSettings(s.orgId),
  ]);

  // Quem tem abrangência limitada precisa saber disso o tempo todo: sem o
  // aviso, uma lista curta parece perda de dados em vez de recorte.
  const abrangencia = await escopoDe(s);
  const areas = await descreverEscopo(s.orgId, abrangencia);
  // onde a pessoa está trabalhando agora — alimenta os formulários
  const contexto = await contextoAtivo(s, abrangencia);
  const unreadCount = Number(unread);
  const orgName = org?.name ?? "—";
  const flags = { contabil: settings.contabilAtivo };
  const rotulos = settings.menuRotulos;

  /*
   * Permissões da pessoa, lidas uma vez por requisição e usadas para duas
   * coisas que precisam concordar: montar o menu e guardar a rota.
   *
   * A guarda mora aqui, e não em cada uma das quase cem telas, porque uma
   * regra repetida noventa vezes é uma regra esquecida na nonagésima. As
   * gravações continuam conferindo por conta própria nas ações — é lá que o
   * estrago aconteceria.
   */
  const permissoes = s.isSuperAdmin ? new Set<string>() : await loadPermissions(s.userId);
  const rota = (await headers()).get("x-sigpat-rota") ?? "/dashboard";
  // A conta da TV da portaria (PERF-09) não passeia pelo sistema: volta à TV.
  if (!rotaLiberadaParaTv(rota) && (await ehContaDeTv(s))) redirect("/dashboard/tv");
  const liberado = podeAbrir(rota, permissoes, s.isSuperAdmin);
  const exigida = permissaoDaRota(rota);

  const acesso = { permissoes: [...permissoes], irrestrito: s.isSuperAdmin };
  return (
    <div className="flex min-h-screen">
      <Sidebar orgName={orgName} flags={flags} rotulos={rotulos} acesso={acesso} />
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="flex h-14 items-center gap-3 border-b bg-card px-4">
          <Link href="/dashboard" className="md:hidden" aria-label="SIGPAT — ir para o início">
            <LogoSigpat className="h-8" />
          </Link>
          <div className="ml-auto flex items-center gap-3">
            <Link href="/notificacoes" aria-label={`Notificações (${unreadCount})`} className="relative grid h-9 w-9 place-items-center rounded-md border hover:bg-muted">
              <Bell size={16} />
              {unreadCount > 0 && (
                <span className="absolute -right-1 -top-1 grid h-4 min-w-4 place-items-center rounded-full bg-destructive px-1 text-[10px] font-bold text-destructive-foreground">{unreadCount}</span>
              )}
            </Link>
            <SeletorContexto contexto={contexto} acao={trocarContextoAction} />
            {areas.length > 0 && (
              <span className="hidden max-w-xs truncate rounded-md border border-amber-600/50 bg-amber-500/15 px-2 py-1 text-xs font-semibold text-amber-900 lg:inline dark:text-amber-200"
                title={`Você enxerga apenas: ${areas.join(" | ")}`}>
                Área: {areas.join(" | ")}
              </span>
            )}
            <span className="hidden text-sm font-semibold sm:inline">{s.name}</span>
            <ThemeToggle />
            <form action={logoutAction}>
              <Button variant="outline" size="sm"><LogOut size={14} /> Sair</Button>
            </form>
          </div>
        </header>
        <main className="min-w-0 flex-1 p-4 pb-24 sm:p-5 md:pb-5">
          {liberado ? children : <SemPermissao permissao={exigida ?? "—"} />}
        </main>
      </div>
      <MobileNav flags={flags} rotulos={rotulos} acesso={acesso} />
    </div>
  );
}
