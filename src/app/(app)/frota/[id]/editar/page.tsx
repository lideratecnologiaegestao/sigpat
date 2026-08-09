import Link from "next/link";
import { notFound } from "next/navigation";
import { and, eq } from "drizzle-orm";
import { db } from "@/db";
import { vehicles } from "@/db/schema";
import { requireUser } from "@/lib/auth";
import { arvoreDeCategorias } from "@/modules/catalogo";
import { assetFormOptions } from "@/modules/lookups";
import { getOrgSettings } from "@/modules/org-settings";
import { opcoesDeVarios, rotulosDeVarios } from "@/modules/tipos";
import { contextoAtivo } from "@/modules/contexto";
import { Alert } from "@/components/ui";
import { VehicleForm } from "@/components/vehicle-form";
import { updateVehicleAction } from "../../actions";
import { ChevronLeft } from "lucide-react";

export default async function EditarVeiculoPage({
  params, searchParams,
}: { params: Promise<{ id: string }>; searchParams: Promise<{ erro?: string }> }) {
  const { id } = await params;
  const s = await requireUser();
  const DOMINIOS = ["vehicle_category", "fuel_type", "origem_bem", "veiculo_situacao", "vehicle_part_type", "vehicle_doc_type", "nivel_tanque"];
  const [categorias, opts, settings, tipos, rotulos, sp] = await Promise.all([
    arvoreDeCategorias(s.orgId, "vehicle"),
    assetFormOptions(s.orgId),
    getOrgSettings(s.orgId),
    opcoesDeVarios(s.orgId, DOMINIOS),
    rotulosDeVarios(s.orgId, DOMINIOS),
    searchParams,
  ]);
  const contexto = await contextoAtivo(s);
  const [v] = await db.select().from(vehicles)
    .where(and(eq(vehicles.id, Number(id)), eq(vehicles.organizationId, s.orgId)));
  if (!v) notFound();

  return (
    <div className="flex flex-col gap-4">
      <div>
        <Link href={`/frota/${id}`} className="mb-1 inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground">
          <ChevronLeft size={14} /> {v.plate}
        </Link>
        <h1 className="text-xl font-bold">Editar veículo</h1>
      </div>
      {sp.erro && <Alert>{sp.erro}</Alert>}
      <VehicleForm categorias={categorias} contas={opts.contas} action={updateVehicleAction}
        vehicle={v} submitLabel="Salvar alterações"
        showValues={settings.showValues} contabil={settings.contabilAtivo}
        tipos={tipos} rotulos={rotulos} locais={opts.locations} contexto={contexto} />
    </div>
  );
}
