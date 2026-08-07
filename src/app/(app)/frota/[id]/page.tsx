import Link from "next/link";
import { notFound } from "next/navigation";
import { and, eq, isNull, asc, desc } from "drizzle-orm";
import { db } from "@/db";
import { vehicles, vehicleFuelings, users } from "@/db/schema";
import { requireUser } from "@/lib/auth";
import { getOrgSettings } from "@/modules/org-settings";
import { Badge, Button, Card } from "@/components/ui";
import { Field, Input, Select } from "@/components/form";
import { formatDateTime } from "@/lib/utils";
import { addFuelingAction, setDriverAction, deactivateVehicleAction } from "../actions";
import { ChevronLeft, Fuel, Pencil, Trash2, UserCog } from "lucide-react";

const CAT: Record<string, string> = { car: "Carro", van: "Van", bus: "Ônibus", truck: "Caminhão", motorcycle: "Moto", other: "Outro" };
const FUEL: Record<string, string> = { flex: "Flex", gasoline: "Gasolina", ethanol: "Etanol", diesel: "Diesel", electric: "Elétrico", gnv: "GNV" };

export default async function VeiculoFichaPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const s = await requireUser();
  const vid = Number(id);

  const [v] = await db.select().from(vehicles)
    .where(and(eq(vehicles.id, vid), eq(vehicles.organizationId, s.orgId)));
  if (!v) notFound();
  const settings = await getOrgSettings(s.orgId);

  const [fuelings, drivers] = await Promise.all([
    db.select({ id: vehicleFuelings.id, date: vehicleFuelings.date, odo: vehicleFuelings.odometer, liters: vehicleFuelings.liters, total: vehicleFuelings.total, station: vehicleFuelings.station })
      .from(vehicleFuelings).where(eq(vehicleFuelings.vehicleId, vid)).orderBy(desc(vehicleFuelings.date)).limit(50),
    db.select({ id: users.id, name: users.name }).from(users)
      .where(and(eq(users.organizationId, s.orgId), isNull(users.deletedAt))).orderBy(asc(users.name)),
  ]);
  const driverName = drivers.find((d) => d.id === v.driverId)?.name;

  return (
    <div className="flex flex-col gap-5">
      <div>
        <Link href="/frota" className="mb-1 inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground">
          <ChevronLeft size={14} /> Frota
        </Link>
        <div className="flex flex-wrap items-center gap-3">
          <h1 className="text-xl font-bold">{[v.brand, v.model].filter(Boolean).join(" ") || "Veículo"}</h1>
          <span className="font-mono text-sm text-muted-foreground">{v.plate}</span>
          {driverName && <Badge color="#2563eb">Com {driverName}</Badge>}
          <div className="ml-auto flex gap-2">
            <Button asChild variant="outline" size="sm"><Link href={`/frota/${v.id}/editar`}><Pencil size={14} /> Editar</Link></Button>
            <form action={deactivateVehicleAction}><input type="hidden" name="id" value={v.id} /><Button variant="ghost" size="sm" className="text-destructive hover:bg-destructive/10"><Trash2 size={14} /> Desativar</Button></form>
          </div>
        </div>
      </div>

      <div className="grid gap-5 lg:grid-cols-3">
        <Card className="p-4 lg:col-span-2">
          <h2 className="mb-3 text-sm font-semibold">Detalhes</h2>
          <dl className="grid grid-cols-2 gap-x-6 gap-y-3 text-sm sm:grid-cols-3">
            {[
              ["Categoria", CAT[v.category ?? "car"]], ["Combustível", FUEL[v.fuel ?? "flex"]], ["Cor", v.color],
              ["Ano", v.yearManufacture ? `${v.yearManufacture}/${v.yearModel ?? ""}` : null],
              ["Hodômetro", `${v.odometer.toLocaleString("pt-BR")} km`],
              ["RENAVAM", v.renavam], ["Chassi", v.chassi],
              ["CRLV", v.crlvExpiry ? formatDateTime(v.crlvExpiry) : null],
              ["Seguro", v.insuranceExpiry ? formatDateTime(v.insuranceExpiry) : null],
            ].map(([k, val]) => (
              <div key={k as string}><dt className="text-xs uppercase tracking-wide text-muted-foreground">{k}</dt><dd className="mt-0.5">{(val as string) ?? "—"}</dd></div>
            ))}
          </dl>
          {v.notes && <p className="mt-4 border-t pt-3 text-sm text-muted-foreground">{v.notes}</p>}
        </Card>

        <div className="flex flex-col gap-4">
          <Card className="p-4">
            <h2 className="mb-3 flex items-center gap-2 text-sm font-semibold"><UserCog size={16} /> Condutor</h2>
            <form action={setDriverAction} className="flex flex-col gap-2">
              <input type="hidden" name="vehicleId" value={v.id} />
              <Select name="driverId" defaultValue={v.driverId != null ? String(v.driverId) : ""}>
                <option value="">— sem condutor —</option>
                {drivers.map((d) => <option key={d.id} value={d.id}>{d.name}</option>)}
              </Select>
              <Button type="submit" size="sm" variant="outline">Definir condutor</Button>
            </form>
          </Card>

          <Card className="p-4">
            <h2 className="mb-3 flex items-center gap-2 text-sm font-semibold"><Fuel size={16} /> Abastecer</h2>
            <form action={addFuelingAction} className="flex flex-col gap-2">
              <input type="hidden" name="vehicleId" value={v.id} />
              <Field label="Hodômetro" htmlFor="odometer"><Input id="odometer" name="odometer" type="number" min="0" defaultValue={v.odometer} /></Field>
              <Field label="Litros" htmlFor="liters"><Input id="liters" name="liters" type="number" step="0.01" min="0" /></Field>
              {settings.showValues && <Field label="Preço/litro" htmlFor="pricePerLiter"><Input id="pricePerLiter" name="pricePerLiter" type="number" step="0.001" min="0" /></Field>}
              <Field label="Posto" htmlFor="station"><Input id="station" name="station" /></Field>
              <Button type="submit" size="sm">Registrar</Button>
            </form>
          </Card>
        </div>
      </div>

      <Card className="overflow-hidden">
        <h2 className="border-b px-4 py-3 text-sm font-semibold">Abastecimentos</h2>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b bg-muted/50 text-left text-xs uppercase tracking-wide text-muted-foreground">
                <th scope="col" className="px-3 py-2 font-medium">Data</th>
                <th scope="col" className="px-3 py-2 font-medium text-right">Hodômetro</th>
                <th scope="col" className="px-3 py-2 font-medium text-right">Litros</th>
                {settings.showValues && <th scope="col" className="px-3 py-2 font-medium text-right">Total</th>}
                <th scope="col" className="px-3 py-2 font-medium">Posto</th>
              </tr>
            </thead>
            <tbody>
              {fuelings.length === 0 && <tr><td colSpan={5} className="px-3 py-6 text-center text-muted-foreground">Sem abastecimentos.</td></tr>}
              {fuelings.map((f) => (
                <tr key={f.id} className="border-b last:border-0">
                  <td className="px-3 py-2 text-xs text-muted-foreground">{formatDateTime(f.date)}</td>
                  <td className="px-3 py-2 text-right tabular-nums">{f.odo ? `${f.odo.toLocaleString("pt-BR")} km` : "—"}</td>
                  <td className="px-3 py-2 text-right tabular-nums">{f.liters ?? "—"}</td>
                  {settings.showValues && <td className="px-3 py-2 text-right tabular-nums">{f.total ? `R$ ${f.total}` : "—"}</td>}
                  <td className="px-3 py-2 text-muted-foreground">{f.station ?? "—"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}
