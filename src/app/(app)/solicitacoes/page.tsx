import { and, eq, isNull, desc, sql } from "drizzle-orm";
import { db } from "@/db";
import { requests, users } from "@/db/schema";
import { requireUser } from "@/lib/auth";
import { can } from "@/lib/rbac";
import { Badge, Button, Card } from "@/components/ui";
import { Paginacao } from "@/components/pagination";
import { PAGE_SIZE, offsetFor, pageFrom } from "@/lib/paginate";
import { Field, Input, Textarea } from "@/components/form";
import { formatDateTime } from "@/lib/utils";
import { createRequestAction, decideRequestAction } from "./actions";

const RS: Record<string, { label: string; color: string }> = {
  pending: { label: "Pendente", color: "#d97706" },
  approved: { label: "Aprovada", color: "#16a34a" },
  denied: { label: "Negada", color: "#dc2626" },
  fulfilled: { label: "Atendida", color: "#2563eb" },
  canceled: { label: "Cancelada", color: "#6b7280" },
};

export default async function SolicitacoesPage({ searchParams }: { searchParams: Promise<{ page?: string }> }) {
  const { page: pageParam } = await searchParams;
  const s = await requireUser();
  const page = pageFrom(pageParam);
  const canDecide = await can(s, "asset:checkout");
  const escopo = and(eq(requests.organizationId, s.orgId), isNull(requests.deletedAt));

  const [rows, [{ total }]] = await Promise.all([
    db.select({
      id: requests.id, item: requests.itemName, qty: requests.qty, reason: requests.reason,
      status: requests.status, at: requests.createdAt, requester: users.name,
    })
      .from(requests).leftJoin(users, eq(users.id, requests.requesterId))
      .where(escopo)
      .orderBy(desc(requests.id))
      .limit(PAGE_SIZE).offset(offsetFor(page)),
    db.select({ total: sql<number>`count(*)::int` }).from(requests).where(escopo),
  ]);

  return (
    <div className="flex flex-col gap-4">
      <div>
        <h1 className="text-xl font-bold">Solicitações</h1>
        <p className="text-sm text-muted-foreground">Pedidos de itens e aprovação.</p>
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        <div className="flex flex-col gap-3 lg:col-span-2">
        <Card className="overflow-hidden p-0">
          <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b bg-muted/50 text-left text-xs uppercase tracking-wide text-muted-foreground">
                <th scope="col" className="px-3 py-2 font-medium">Item</th>
                <th scope="col" className="px-3 py-2 font-medium">Solicitante</th>
                <th scope="col" className="px-3 py-2 font-medium text-right">Qtd</th>
                <th scope="col" className="px-3 py-2 font-medium">Situação</th>
                <th scope="col" className="px-3 py-2 font-medium text-right">Ações</th>
              </tr>
            </thead>
            <tbody>
              {rows.length === 0 && <tr><td colSpan={5} className="px-3 py-8 text-center text-muted-foreground">Nenhuma solicitação.</td></tr>}
              {rows.map((r) => {
                const st = RS[r.status];
                return (
                  <tr key={r.id} className="border-b last:border-0">
                    <td className="px-3 py-2 font-medium">{r.item}{r.reason && <div className="text-xs text-muted-foreground">{r.reason}</div>}</td>
                    <td className="px-3 py-2 text-muted-foreground">{r.requester ?? "—"}</td>
                    <td className="px-3 py-2 text-right tabular-nums">{r.qty}</td>
                    <td className="px-3 py-2"><Badge color={st.color}>{st.label}</Badge></td>
                    <td className="px-3 py-2 text-right">
                      {canDecide && r.status === "pending" && (
                        <div className="flex justify-end gap-1">
                          <form action={decideRequestAction}><input type="hidden" name="id" value={r.id} /><input type="hidden" name="status" value="approved" /><Button variant="ghost" size="sm" type="submit" className="text-green-600">Aprovar</Button></form>
                          <form action={decideRequestAction}><input type="hidden" name="id" value={r.id} /><input type="hidden" name="status" value="denied" /><Button variant="ghost" size="sm" type="submit" className="text-destructive">Negar</Button></form>
                        </div>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
          </div>
        </Card>
        <Paginacao base="/solicitacoes" page={page} total={total} />
        </div>

        <Card className="p-4">
          <h2 className="mb-3 text-sm font-semibold">Nova solicitação</h2>
          <form action={createRequestAction} className="flex flex-col gap-3">
            <Field label="Item" htmlFor="itemName" required><Input id="itemName" name="itemName" required placeholder="Ex.: Notebook para novo colaborador" /></Field>
            <Field label="Quantidade" htmlFor="qty"><Input id="qty" name="qty" type="number" min="1" defaultValue="1" /></Field>
            <Field label="Justificativa" htmlFor="reason"><Textarea id="reason" name="reason" /></Field>
            <Button type="submit">Enviar pedido</Button>
          </form>
        </Card>
      </div>
    </div>
  );
}
