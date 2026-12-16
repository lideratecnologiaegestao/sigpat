import Link from "next/link";
import { and, eq, desc, sql } from "drizzle-orm";
import { db } from "@/db";
import { movements, assets, users } from "@/db/schema";
import { requireUser } from "@/lib/auth";
import { Badge, Card } from "@/components/ui";
import { Paginacao } from "@/components/pagination";
import { PAGE_SIZE, offsetFor, pageFrom } from "@/lib/paginate";
import { formatDateTime } from "@/lib/utils";

const TYPE_LABEL: Record<string, { label: string; color: string }> = {
  checkout: { label: "Saída (check-out)", color: "#d97706" },
  checkin: { label: "Entrada (check-in)", color: "#16a34a" },
  transfer: { label: "Transferência", color: "#2563eb" },
  entry: { label: "Entrada", color: "#16a34a" },
  exit: { label: "Saída", color: "#d97706" },
  adjust: { label: "Ajuste", color: "#6b7280" },
  dispose: { label: "Baixa", color: "#dc2626" },
};

export default async function MovimentacoesPage({ searchParams }: { searchParams: Promise<{ page?: string }> }) {
  const { page: pageParam } = await searchParams;
  const s = await requireUser();
  const page = pageFrom(pageParam);
  const escopo = eq(movements.organizationId, s.orgId);

  const [rows, [{ total }]] = await Promise.all([
    db.select({
      id: movements.id, type: movements.movementType, itemType: movements.itemType, itemId: movements.itemId,
      assetName: assets.name, assetTag: assets.assetTag, note: movements.note,
      by: users.name, at: movements.performedAt, expected: movements.expectedReturn,
    })
      .from(movements)
      .leftJoin(assets, and(eq(movements.itemType, "asset"), eq(assets.id, movements.itemId), eq(assets.organizationId, movements.organizationId)))
      .leftJoin(users, eq(users.id, movements.performedBy))
      .where(escopo)
      .orderBy(desc(movements.performedAt))
      .limit(PAGE_SIZE).offset(offsetFor(page)),
    db.select({ total: sql<number>`count(*)::int` }).from(movements).where(escopo),
  ]);

  return (
    <div className="flex flex-col gap-4">
      <div>
        <h1 className="text-xl font-bold">Movimentações</h1>
        <p className="text-sm text-muted-foreground">Entradas, saídas, transferências e baixas.</p>
      </div>

      <Card className="overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b bg-muted/50 text-left text-xs uppercase tracking-wide text-muted-foreground">
                <th scope="col" className="px-3 py-2 font-medium">Tipo</th>
                <th scope="col" className="px-3 py-2 font-medium">Item</th>
                <th scope="col" className="px-3 py-2 font-medium">Observação</th>
                <th scope="col" className="px-3 py-2 font-medium">Por</th>
                <th scope="col" className="px-3 py-2 font-medium">Quando</th>
              </tr>
            </thead>
            <tbody>
              {rows.length === 0 && (
                <tr><td colSpan={5} className="px-3 py-8 text-center text-muted-foreground">
                  Nenhuma movimentação. Faça um check-out na ficha de um ativo.
                </td></tr>
              )}
              {rows.map((r) => {
                const t = TYPE_LABEL[r.type] ?? { label: r.type, color: "#6b7280" };
                return (
                  <tr key={r.id} className="border-b last:border-0 hover:bg-muted/40">
                    <td className="px-3 py-2"><Badge color={t.color}>{t.label}</Badge></td>
                    <td className="px-3 py-2">
                      {r.assetName
                        ? <Link href={`/ativos/${r.itemId}`} className="hover:underline">{r.assetName} <span className="font-mono text-xs text-muted-foreground">{r.assetTag}</span></Link>
                        : `${r.itemType}#${r.itemId}`}
                    </td>
                    <td className="px-3 py-2 text-muted-foreground">{r.note ?? "—"}</td>
                    <td className="px-3 py-2">{r.by ?? "sistema"}</td>
                    <td className="px-3 py-2 text-xs text-muted-foreground">{formatDateTime(r.at)}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </Card>
      <Paginacao base="/movimentacoes" page={page} total={total} />
    </div>
  );
}
