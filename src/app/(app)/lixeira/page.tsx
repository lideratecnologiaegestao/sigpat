import { and, eq, isNotNull, desc } from "drizzle-orm";
import { db } from "@/db";
import { assets } from "@/db/schema";
import { requireUser } from "@/lib/auth";
import { Button, Card } from "@/components/ui";
import { restoreAssetAction } from "./actions";
import { formatDateTime } from "@/lib/utils";
import { RotateCcw, Trash2 } from "lucide-react";

export default async function LixeiraPage() {
  const s = await requireUser();
  const rows = await db
    .select({ id: assets.id, tag: assets.assetTag, name: assets.name, deletedAt: assets.deletedAt })
    .from(assets)
    .where(and(eq(assets.organizationId, s.orgId), isNotNull(assets.deletedAt)))
    .orderBy(desc(assets.deletedAt));

  return (
    <div className="flex flex-col gap-4">
      <div>
        <h1 className="text-xl font-bold">Desativados (lixeira lógica)</h1>
        <p className="text-sm text-muted-foreground">
          Itens desativados por soft-delete. Nada é apagado — tudo pode ser restaurado.
        </p>
      </div>

      <Card className="overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b bg-muted/50 text-left text-xs uppercase tracking-wide text-muted-foreground">
                <th scope="col" className="px-3 py-2 font-medium">Etiqueta</th>
                <th scope="col" className="px-3 py-2 font-medium">Nome</th>
                <th scope="col" className="px-3 py-2 font-medium">Desativado em</th>
                <th scope="col" className="px-3 py-2 font-medium text-right">Ações</th>
              </tr>
            </thead>
            <tbody>
              {rows.length === 0 && (
                <tr><td colSpan={4} className="px-3 py-8 text-center text-muted-foreground">
                  <Trash2 className="mx-auto mb-2 opacity-50" /> Nada desativado.
                </td></tr>
              )}
              {rows.map((r) => (
                <tr key={r.id} className="border-b last:border-0 hover:bg-muted/40">
                  <td className="px-3 py-2 font-mono text-xs">{r.tag}</td>
                  <td className="px-3 py-2 font-medium">{r.name}</td>
                  <td className="px-3 py-2 text-muted-foreground">{formatDateTime(r.deletedAt)}</td>
                  <td className="px-3 py-2 text-right">
                    <form action={restoreAssetAction} className="inline">
                      <input type="hidden" name="id" value={r.id} />
                      <Button variant="outline" size="sm" type="submit"><RotateCcw size={14} /> Restaurar</Button>
                    </form>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}
