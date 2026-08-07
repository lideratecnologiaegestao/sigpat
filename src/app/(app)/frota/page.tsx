import Link from "next/link";
import { and, eq, isNull, desc, sql } from "drizzle-orm";
import { db } from "@/db";
import { vehicles, users } from "@/db/schema";
import { requireUser } from "@/lib/auth";
import { Badge, Button, Card } from "@/components/ui";
import { Paginacao } from "@/components/pagination";
import { PAGE_SIZE, offsetFor, pageFrom } from "@/lib/paginate";
import { formatDateTime } from "@/lib/utils";
import { Car, Plus, AlertTriangle } from "lucide-react";

const CAT: Record<string, string> = { car: "Carro", van: "Van", bus: "Ônibus", truck: "Caminhão", motorcycle: "Moto", other: "Outro" };

export default async function FrotaPage({ searchParams }: { searchParams: Promise<{ page?: string }> }) {
  const { page: pageParam } = await searchParams;
  const s = await requireUser();
  const page = pageFrom(pageParam);
  const escopo = and(eq(vehicles.organizationId, s.orgId), isNull(vehicles.deletedAt));

  const [rows, [{ total }]] = await Promise.all([
    db.select({
      id: vehicles.id, plate: vehicles.plate, brand: vehicles.brand, model: vehicles.model,
      category: vehicles.category, odometer: vehicles.odometer, crlv: vehicles.crlvExpiry,
      driver: users.name,
    })
      .from(vehicles).leftJoin(users, eq(users.id, vehicles.driverId))
      .where(escopo)
      .orderBy(desc(vehicles.id))
      .limit(PAGE_SIZE).offset(offsetFor(page)),
    db.select({ total: sql<number>`count(*)::int` }).from(vehicles).where(escopo),
  ]);

  const now = Date.now(), soon = now + 30 * 864e5;

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center gap-3">
        <div>
          <h1 className="text-xl font-bold">Frota</h1>
          <p className="text-sm text-muted-foreground">{total} veículo(s).</p>
        </div>
        <Button asChild className="ml-auto"><Link href="/frota/novo"><Plus size={16} /> Novo veículo</Link></Button>
      </div>

      <Card className="overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b bg-muted/50 text-left text-xs uppercase tracking-wide text-muted-foreground">
                <th scope="col" className="px-3 py-2 font-medium">Placa</th>
                <th scope="col" className="px-3 py-2 font-medium">Veículo</th>
                <th scope="col" className="px-3 py-2 font-medium">Tipo</th>
                <th scope="col" className="px-3 py-2 font-medium">Condutor</th>
                <th scope="col" className="px-3 py-2 font-medium text-right">Hodômetro</th>
                <th scope="col" className="px-3 py-2 font-medium">CRLV</th>
              </tr>
            </thead>
            <tbody>
              {rows.length === 0 && (
                <tr><td colSpan={6} className="px-3 py-8 text-center text-muted-foreground">
                  <Car className="mx-auto mb-2 opacity-50" /> Nenhum veículo. Clique em “Novo veículo”.
                </td></tr>
              )}
              {rows.map((r) => {
                const crlv = r.crlv ? new Date(r.crlv).getTime() : null;
                return (
                  <tr key={r.id} className="border-b last:border-0 hover:bg-muted/40">
                    <td className="px-3 py-2 font-mono font-medium"><Link href={`/frota/${r.id}`} className="text-primary hover:underline">{r.plate}</Link></td>
                    <td className="px-3 py-2">{[r.brand, r.model].filter(Boolean).join(" ") || "—"}</td>
                    <td className="px-3 py-2 text-muted-foreground">{CAT[r.category ?? "car"]}</td>
                    <td className="px-3 py-2 text-muted-foreground">{r.driver ?? "—"}</td>
                    <td className="px-3 py-2 text-right tabular-nums">{r.odometer.toLocaleString("pt-BR")} km</td>
                    <td className="px-3 py-2">
                      {crlv
                        ? (crlv < now ? <Badge color="#dc2626"><AlertTriangle size={12} /> Vencido</Badge>
                          : crlv < soon ? <Badge color="#d97706">Vence em breve</Badge>
                          : <span className="text-xs text-muted-foreground">{formatDateTime(r.crlv)}</span>)
                        : "—"}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </Card>
      <Paginacao base="/frota" page={page} total={total} />
    </div>
  );
}
