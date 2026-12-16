import Link from "next/link";
import { isNull, asc } from "drizzle-orm";
import { db } from "@/db";
import { organizations } from "@/db/schema";
import { exigirPlataforma } from "@/lib/guarda";
import { Badge, Button, Card } from "@/components/ui";
import { deactivateOrganizationAction } from "./actions";
import { ChevronLeft, Plus, Building2 } from "lucide-react";

const TYPE: Record<string, string> = { church: "Igreja", school: "Escola", company: "Empresa" };

export default async function OrganizacoesPage() {
  const s = await exigirPlataforma();
  const rows = await db.select({
    id: organizations.id, name: organizations.name, type: organizations.type, slug: organizations.slug, active: organizations.isActive,
  }).from(organizations).where(isNull(organizations.deletedAt)).orderBy(asc(organizations.name));

  return (
    <div className="flex flex-col gap-4">
      <div>
        <Link href="/config" className="mb-1 inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground"><ChevronLeft size={14} /> Configurações</Link>
        <div className="flex items-center gap-3">
          <div>
            <h1 className="text-xl font-bold">Organizações</h1>
            <p className="text-sm text-muted-foreground">{rows.length} organização(ões). Novas já nascem com Termo padrão, status e papéis.</p>
          </div>
          <Button asChild className="ml-auto"><Link href="/config/organizacoes/novo"><Plus size={16} /> Nova organização</Link></Button>
        </div>
      </div>

      <Card className="overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b bg-muted/50 text-left text-xs uppercase tracking-wide text-muted-foreground">
                <th scope="col" className="px-3 py-2 font-medium">Nome</th>
                <th scope="col" className="px-3 py-2 font-medium">Tipo</th>
                <th scope="col" className="px-3 py-2 font-medium">Identificador</th>
                <th scope="col" className="px-3 py-2 font-medium">Situação</th>
                <th scope="col" className="px-3 py-2 font-medium text-right">Ações</th>
              </tr>
            </thead>
            <tbody>
              {rows.length === 0 && (
                <tr><td colSpan={5} className="px-3 py-8 text-center text-muted-foreground"><Building2 className="mx-auto mb-2 opacity-50" /> Nenhuma organização.</td></tr>
              )}
              {rows.map((o) => (
                <tr key={o.id} className="border-b last:border-0 hover:bg-muted/40">
                  <td className="px-3 py-2 font-medium">{o.name}{o.id === s.orgId && <Badge color="#0d9488" className="ml-2">atual</Badge>}</td>
                  <td className="px-3 py-2 text-muted-foreground">{TYPE[o.type]}</td>
                  <td className="px-3 py-2 font-mono text-xs text-muted-foreground">{o.slug}</td>
                  <td className="px-3 py-2">{o.active ? <Badge color="#16a34a">Ativa</Badge> : <Badge color="#6b7280">Inativa</Badge>}</td>
                  <td className="px-3 py-2 text-right">
                    {o.id !== s.orgId && (
                      <form action={deactivateOrganizationAction}><input type="hidden" name="id" value={o.id} /><Button variant="ghost" size="sm" type="submit" className="text-destructive hover:bg-destructive/10">Desativar</Button></form>
                    )}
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
