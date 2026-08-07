import type { ReactNode } from "react";
import Link from "next/link";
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
import { logoutAction } from "./actions";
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
  const unreadCount = Number(unread);
  const orgName = org?.name ?? "—";
  const flags = { contabil: settings.contabilAtivo };
  return (
    <div className="flex min-h-screen">
      <Sidebar orgName={orgName} flags={flags} />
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
            <span className="hidden text-sm text-muted-foreground sm:inline">{s.name}</span>
            <ThemeToggle />
            <form action={logoutAction}>
              <Button variant="outline" size="sm"><LogOut size={14} /> Sair</Button>
            </form>
          </div>
        </header>
        <main className="min-w-0 flex-1 p-4 pb-24 sm:p-5 md:pb-5">{children}</main>
      </div>
      <MobileNav flags={flags} />
    </div>
  );
}
