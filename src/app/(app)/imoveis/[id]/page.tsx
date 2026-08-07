import Link from "next/link";
import { notFound } from "next/navigation";
import { and, eq } from "drizzle-orm";
import { db } from "@/db";
import { realEstate, users } from "@/db/schema";
import { requireUser } from "@/lib/auth";
import { getOrgSettings } from "@/modules/org-settings";
import { Badge, Button, Card } from "@/components/ui";
import { formatDateTime } from "@/lib/utils";
import { deactivateRealEstateAction } from "../actions";
import { ChevronLeft, Pencil, Trash2, MapPin } from "lucide-react";

const KIND: Record<string, string> = { building: "Edificação", land: "Terreno", room: "Sala", other: "Outro" };
const OCC: Record<string, { label: string; color: string }> = {
  own: { label: "Próprio", color: "#16a34a" }, rented: { label: "Alugado", color: "#d97706" }, lent: { label: "Cedido", color: "#2563eb" },
};

export default async function ImovelFichaPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const s = await requireUser();
  const [r] = await db.select().from(realEstate)
    .where(and(eq(realEstate.id, Number(id)), eq(realEstate.organizationId, s.orgId)));
  if (!r) notFound();
  const settings = await getOrgSettings(s.orgId);
  const resp = r.responsibleId ? (await db.select({ name: users.name }).from(users).where(eq(users.id, r.responsibleId)))[0]?.name : null;
  const occ = OCC[r.occupancy ?? "own"];
  const mapUrl = r.geoLat && r.geoLng ? `https://www.google.com/maps?q=${r.geoLat},${r.geoLng}` : r.address ? `https://www.google.com/maps?q=${encodeURIComponent(r.address)}` : null;

  return (
    <div className="flex flex-col gap-5">
      <div>
        <Link href="/imoveis" className="mb-1 inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground">
          <ChevronLeft size={14} /> Bens imóveis
        </Link>
        <div className="flex flex-wrap items-center gap-3">
          <h1 className="text-xl font-bold">{r.name}</h1>
          <Badge color={occ.color}>{occ.label}</Badge>
          <span className="text-sm text-muted-foreground">{KIND[r.kind]}</span>
          <div className="ml-auto flex gap-2">
            <Button asChild variant="outline" size="sm"><Link href={`/imoveis/${r.id}/editar`}><Pencil size={14} /> Editar</Link></Button>
            <form action={deactivateRealEstateAction}><input type="hidden" name="id" value={r.id} /><Button variant="ghost" size="sm" className="text-destructive hover:bg-destructive/10"><Trash2 size={14} /> Desativar</Button></form>
          </div>
        </div>
      </div>

      <Card className="p-4">
        <h2 className="mb-3 text-sm font-semibold">Detalhes</h2>
        <dl className="grid grid-cols-2 gap-x-6 gap-y-3 text-sm sm:grid-cols-3">
          {[
            ["Matrícula", r.registrationNumber], ["Inscrição IPTU", r.iptuRegistration], ["Responsável", resp],
            ["Área total", r.areaTotal ? `${r.areaTotal} m²` : null], ["Área construída", r.areaBuilt ? `${r.areaBuilt} m²` : null],
            ...(settings.showValues ? [["Aquisição", r.acquisitionValue ? `R$ ${r.acquisitionValue}` : null], ["Valor venal", r.venalValue ? `R$ ${r.venalValue}` : null]] : []),
            ["Data de aquisição", r.acquisitionDate ? formatDateTime(r.acquisitionDate) : null],
          ].map(([k, v]) => (
            <div key={k as string}><dt className="text-xs uppercase tracking-wide text-muted-foreground">{k}</dt><dd className="mt-0.5">{(v as string) ?? "—"}</dd></div>
          ))}
        </dl>
        {r.address && <p className="mt-4 border-t pt-3 text-sm">{r.address}</p>}
        {mapUrl && <a href={mapUrl} target="_blank" rel="noopener noreferrer" className="mt-2 inline-flex items-center gap-1 text-sm text-primary hover:underline"><MapPin size={14} /> Ver no mapa</a>}
        {r.notes && <p className="mt-3 text-sm text-muted-foreground">{r.notes}</p>}
      </Card>
    </div>
  );
}
