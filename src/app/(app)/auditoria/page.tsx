import { and, eq, desc, sql } from "drizzle-orm";
import { db } from "@/db";
import { auditLog, users } from "@/db/schema";
import { requireUserComEscopo } from "@/lib/auth";
import { condicaoAuditoria } from "@/modules/escopo";
import { Badge, Card } from "@/components/ui";
import { Paginacao } from "@/components/pagination";
import { PAGE_SIZE, offsetFor, pageFrom } from "@/lib/paginate";
import { formatDateTime } from "@/lib/utils";

const ACTION_COLORS: Record<string, string> = {
  INSERT: "#16a34a", UPDATE: "#2563eb", SOFT_DELETE: "#d97706", RESTORE: "#0d9488",
  DELETE: "#dc2626", PURGE: "#dc2626", LOGIN: "#6b7280", LOGIN_FAIL: "#dc2626",
};

export default async function AuditoriaPage({ searchParams }: { searchParams: Promise<{ page?: string }> }) {
  const { page: pageParam } = await searchParams;
  const { s, escopo: abrangencia } = await requireUserComEscopo();
  const page = pageFrom(pageParam);
  // a trilha segue o registro: quem não alcança o bem não vê a alteração dele
  const escopo = and(eq(auditLog.organizationId, s.orgId), condicaoAuditoria(abrangencia));

  const [rows, [{ total }]] = await Promise.all([
    db.select({
      id: auditLog.id, action: auditLog.action, table: auditLog.tableName, recordId: auditLog.recordId,
      changed: auditLog.changedFields, actor: users.name, ip: auditLog.actorIp, at: auditLog.occurredAt,
    })
      .from(auditLog)
      .leftJoin(users, eq(users.id, auditLog.actorId))
      .where(escopo)
      .orderBy(desc(auditLog.occurredAt))
      .limit(PAGE_SIZE).offset(offsetFor(page)),
    db.select({ total: sql<number>`count(*)::int` }).from(auditLog).where(escopo),
  ]);

  return (
    <div className="flex flex-col gap-4">
      <div>
        <h1 className="text-xl font-bold">Trilha de auditoria</h1>
        <p className="text-sm text-muted-foreground">
          Journal imutável gravado por trigger no banco. Quem, o quê, quando e de onde — em tudo.
        </p>
      </div>

      <Card className="overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b bg-muted/50 text-left text-xs uppercase tracking-wide text-muted-foreground">
                <th scope="col" className="px-3 py-2 font-medium">Ação</th>
                <th scope="col" className="px-3 py-2 font-medium">Registro</th>
                <th scope="col" className="px-3 py-2 font-medium">Campos alterados</th>
                <th scope="col" className="px-3 py-2 font-medium">Ator</th>
                <th scope="col" className="px-3 py-2 font-medium">IP</th>
                <th scope="col" className="px-3 py-2 font-medium">Quando</th>
              </tr>
            </thead>
            <tbody>
              {rows.length === 0 && (
                <tr><td colSpan={6} className="px-3 py-8 text-center text-muted-foreground">Sem eventos.</td></tr>
              )}
              {rows.map((r) => (
                <tr key={r.id} className="border-b last:border-0 hover:bg-muted/40">
                  <td className="px-3 py-2"><Badge color={ACTION_COLORS[r.action] ?? "#6b7280"}>{r.action}</Badge></td>
                  <td className="px-3 py-2 font-mono text-xs text-muted-foreground">{r.table}#{r.recordId ?? "—"}</td>
                  <td className="px-3 py-2 text-xs text-muted-foreground">{r.changed?.join(", ") ?? "—"}</td>
                  <td className="px-3 py-2">{r.actor ?? "sistema"}</td>
                  <td className="px-3 py-2 font-mono text-xs text-muted-foreground">{r.ip ?? "—"}</td>
                  <td className="px-3 py-2 text-xs text-muted-foreground">{formatDateTime(r.at)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
      <Paginacao base="/auditoria" page={page} total={total} />
    </div>
  );
}
