import Link from "next/link";
import { and, eq, isNull, desc, sql } from "drizzle-orm";
import { db } from "@/db";
import { licenses, licenseSeats, categories } from "@/db/schema";
import { requireUser } from "@/lib/auth";
import { Badge, Button, Card } from "@/components/ui";
import { Paginacao } from "@/components/pagination";
import { PAGE_SIZE, offsetFor, pageFrom } from "@/lib/paginate";
import { KeyRound, Plus } from "lucide-react";
import { formatDateTime } from "@/lib/utils";

export default async function LicencasPage({ searchParams }: { searchParams: Promise<{ page?: string }> }) {
  const { page: pageParam } = await searchParams;
  const s = await requireUser();
  const page = pageFrom(pageParam);
  const escopo = and(eq(licenses.organizationId, s.orgId), isNull(licenses.deletedAt));

  const [rows, [{ total }]] = await Promise.all([
    db.select({
      id: licenses.id, name: licenses.name, seats: licenses.seats,
      used: sql<number>`count(${licenseSeats.assignedToId})`,
      expiration: licenses.expirationDate, category: categories.name,
    })
      .from(licenses)
      .leftJoin(licenseSeats, and(eq(licenseSeats.licenseId, licenses.id), isNull(licenseSeats.deletedAt)))
      .leftJoin(categories, eq(categories.id, licenses.categoryId))
      .where(escopo)
      .groupBy(licenses.id, categories.name)
      .orderBy(desc(licenses.id))
      .limit(PAGE_SIZE).offset(offsetFor(page)),
    db.select({ total: sql<number>`count(*)::int` }).from(licenses).where(escopo),
  ]);

  const now = Date.now();
  const soon = now + 30 * 24 * 3600 * 1000;

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center gap-3">
        <div>
          <h1 className="text-xl font-bold">Licenças</h1>
          <p className="text-sm text-muted-foreground">{total} licença(s) de software.</p>
        </div>
        <Button asChild className="ml-auto"><Link href="/licencas/novo"><Plus size={16} /> Nova licença</Link></Button>
      </div>

      <Card className="overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b bg-muted/50 text-left text-xs uppercase tracking-wide text-muted-foreground">
                <th scope="col" className="px-3 py-2 font-medium">Licença</th>
                <th scope="col" className="px-3 py-2 font-medium">Categoria</th>
                <th scope="col" className="px-3 py-2 font-medium text-right">Assentos</th>
                <th scope="col" className="px-3 py-2 font-medium">Vencimento</th>
              </tr>
            </thead>
            <tbody>
              {rows.length === 0 && (
                <tr><td colSpan={4} className="px-3 py-8 text-center text-muted-foreground">
                  <KeyRound className="mx-auto mb-2 opacity-50" /> Nenhuma licença. Clique em “Nova licença”.
                </td></tr>
              )}
              {rows.map((r) => {
                const used = Number(r.used);
                const free = r.seats - used;
                const exp = r.expiration ? new Date(r.expiration).getTime() : null;
                return (
                  <tr key={r.id} className="border-b last:border-0 hover:bg-muted/40">
                    <td className="px-3 py-2 font-medium">
                      <Link href={`/licencas/${r.id}`} className="hover:underline">{r.name}</Link>
                    </td>
                    <td className="px-3 py-2 text-muted-foreground">{r.category ?? "—"}</td>
                    <td className="px-3 py-2 text-right tabular-nums">
                      <span className={free <= 0 ? "text-destructive font-medium" : "font-medium"}>{free}</span>
                      <span className="text-muted-foreground"> livre / {r.seats}</span>
                    </td>
                    <td className="px-3 py-2">
                      {exp
                        ? (exp < now
                          ? <Badge color="#dc2626">Vencida · {formatDateTime(r.expiration)}</Badge>
                          : exp < soon
                            ? <Badge color="#d97706">Vence em breve</Badge>
                            : <span className="text-muted-foreground">{formatDateTime(r.expiration)}</span>)
                        : "—"}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </Card>
      <Paginacao base="/licencas" page={page} total={total} />
    </div>
  );
}
