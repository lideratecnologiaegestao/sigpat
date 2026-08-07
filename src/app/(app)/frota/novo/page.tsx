import Link from "next/link";
import { requireUser } from "@/lib/auth";
import { arvoreDeCategorias } from "@/modules/catalogo";
import { VehicleForm } from "@/components/vehicle-form";
import { createVehicleAction } from "../actions";
import { ChevronLeft } from "lucide-react";

export default async function NovoVeiculoPage() {
  const s = await requireUser();
  const categorias = await arvoreDeCategorias(s.orgId, "vehicle");
  return (
    <div className="flex flex-col gap-4">
      <div>
        <Link href="/frota" className="mb-1 inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground">
          <ChevronLeft size={14} /> Frota
        </Link>
        <h1 className="text-xl font-bold">Novo veículo</h1>
      </div>
      <VehicleForm categorias={categorias} action={createVehicleAction} submitLabel="Criar veículo" />
    </div>
  );
}
