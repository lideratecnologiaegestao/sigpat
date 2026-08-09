import { sql, and, isNull, isNotNull, eq, desc } from "drizzle-orm";
import { db } from "@/db";
import { assets, statusLabels, auditLog, users } from "@/db/schema";
import { requireUserComEscopo } from "@/lib/auth";
import { escopoDe_, condicaoAuditoria } from "@/modules/escopo";
import { StatCard, Card } from "@/components/ui";
import { formatDateTime } from "@/lib/utils";

export default async function DashboardPage() {
  const { s, escopo: abrangencia } = await requireUserComEscopo();
  const org = s.orgId;
  // os contadores seguem a abrangência: número que inclui filial alheia
  // não ajuda ninguém e ainda revela o que existe do outro lado
  const rec = escopoDe_.assets(abrangencia);

  const [[total], [emUso], [manut], recent] = await Promise.all([
    db.select({ n: sql<number>`count(*)` }).from(assets).where(and(eq(assets.organizationId, org), isNull(assets.deletedAt), rec)),
    db.select({ n: sql<number>`count(*)` }).from(assets).where(and(eq(assets.organizationId, org), isNull(assets.deletedAt), isNotNull(assets.assignedToId), rec)),
    db.select({ n: sql<number>`count(*)` })
      .from(assets).innerJoin(statusLabels, eq(statusLabels.id, assets.statusId))
      .where(and(eq(assets.organizationId, org), isNull(assets.deletedAt), eq(statusLabels.type, "pending"), rec)),
    db.select({
      id: auditLog.id, action: auditLog.action, table: auditLog.tableName,
      recordId: auditLog.recordId, at: auditLog.occurredAt, actor: users.name,
    }).from(auditLog).leftJoin(users, eq(users.id, auditLog.actorId))
      // a trilha só mostra o que a pessoa alcança; o que é de administração
      // (papéis, tipos, plano de contas) fica para quem enxerga tudo
      .where(and(eq(auditLog.organizationId, org), condicaoAuditoria(abrangencia)))
      .orderBy(desc(auditLog.occurredAt)).limit(8),
  ]);

  const disponiveis = Number(total.n) - Number(emUso.n);

  return (
    <div className="flex flex-col gap-5">
      <div>
        <h1 className="text-xl font-bold">Dashboard</h1>
        <p className="text-sm text-muted-foreground">Visão geral do patrimônio.</p>
      </div>

      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <StatCard label="Ativos" value={Number(total.n)} hint="cadastrados (ativos)" />
        <StatCard label="Em uso" value={Number(emUso.n)} hint="atribuídos" />
        <StatCard label="Disponíveis" value={disponiveis} hint="prontos p/ uso" />
        <StatCard label="Manutenção" value={Number(manut.n)} hint="status pendente" />
      </div>

      <Card className="p-4">
        <h2 className="mb-3 text-sm font-semibold">Atividade recente (trilha de auditoria)</h2>
        <ul className="divide-y text-sm">
          {recent.length === 0 && <li className="py-3 text-muted-foreground">Sem atividade ainda.</li>}
          {recent.map((r) => (
            <li key={r.id} className="flex items-center gap-3 py-2">
              <span className="font-mono text-xs text-muted-foreground">{r.action}</span>
              <span className="text-muted-foreground">{r.table}#{r.recordId}</span>
              <span className="ml-auto text-xs text-muted-foreground">{r.actor ?? "sistema"} · {formatDateTime(r.at)}</span>
            </li>
          ))}
        </ul>
      </Card>
    </div>
  );
}
