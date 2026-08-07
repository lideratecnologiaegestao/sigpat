import Link from "next/link";
import { notFound } from "next/navigation";
import { and, eq } from "drizzle-orm";
import { db } from "@/db";
import { vehicles } from "@/db/schema";
import { requireUser } from "@/lib/auth";
import { arvoreDeCategorias } from "@/modules/catalogo";
import { VehicleForm } from "@/components/vehicle-form";
import { updateVehicleAction } from "../../actions";
import { ChevronLeft } from "lucide-react";

export default async function EditarVeiculoPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const s = await requireUser();
  const categorias = await arvoreDeCategorias(s.orgId, "vehicle");
  const [v] = await db.select().from(vehicles).where(and(eq(vehicles.id, Number(id)), eq(vehicles.organizationId, s.orgId)));
  if (!v) notFound();
  return (
    <div className="flex flex-col gap-4">
      <div>
        <Link href={`/frota/${id}`} className="mb-1 inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground">
          <ChevronLeft size={14} /> {v.plate}
        </Link>
        <h1 className="text-xl font-bold">Editar veículo</h1>
      </div>
      <VehicleForm categorias={categorias} action={updateVehicleAction} vehicle={v} submitLabel="Salvar alterações" />
    </div>
  );
}
