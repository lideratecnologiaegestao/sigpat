import Link from "next/link";
import { requireUser } from "@/lib/auth";
import { arvoreDeCategorias } from "@/modules/catalogo";
import { assetFormOptions } from "@/modules/lookups";
import { getOrgSettings } from "@/modules/org-settings";
import { Alert } from "@/components/ui";
import { VehicleForm } from "@/components/vehicle-form";
import { createVehicleAction } from "../actions";
import { ChevronLeft } from "lucide-react";

export default async function NovoVeiculoPage({
  searchParams,
}: { searchParams: Promise<{ erro?: string }> }) {
  const s = await requireUser();
  const [categorias, opts, settings, sp] = await Promise.all([
    arvoreDeCategorias(s.orgId, "vehicle"),
    assetFormOptions(s.orgId),
    getOrgSettings(s.orgId),
    searchParams,
  ]);
  return (
    <div className="flex flex-col gap-4">
      <div>
        <Link href="/frota" className="mb-1 inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground">
          <ChevronLeft size={14} /> Frota
        </Link>
        <h1 className="text-xl font-bold">Novo veículo</h1>
      </div>
      {sp.erro && <Alert>{sp.erro}</Alert>}
      <VehicleForm categorias={categorias} contas={opts.contas} action={createVehicleAction}
        submitLabel="Criar veículo" showValues={settings.showValues} contabil={settings.contabilAtivo} />
    </div>
  );
}
