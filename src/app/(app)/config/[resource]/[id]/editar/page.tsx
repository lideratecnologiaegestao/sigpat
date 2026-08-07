import Link from "next/link";
import { notFound } from "next/navigation";
import { requireUser } from "@/lib/auth";
import { getResource } from "@/config/registry";
import { getRow, refOptionsFor } from "@/config/crud";
import { ResourceForm } from "@/components/resource-form";
import { updateRowAction } from "../../../actions";
import { ChevronLeft } from "lucide-react";

export default async function EditarResourcePage({ params }: { params: Promise<{ resource: string; id: string }> }) {
  const { resource, id } = await params;
  const def = getResource(resource);
  if (!def) notFound();
  const s = await requireUser();
  const row = await getRow(def, s.orgId, Number(id));
  if (!row) notFound();
  const refs = await refOptionsFor(def, s.orgId);

  return (
    <div className="flex flex-col gap-4">
      <div>
        <Link href={`/config/${def.key}`} className="mb-1 inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground">
          <ChevronLeft size={14} /> {def.label}
        </Link>
        <h1 className="text-xl font-bold">Editar — {def.labelSingular}</h1>
      </div>
      <ResourceForm def={def} action={updateRowAction} row={row} refs={refs} submitLabel="Salvar alterações" />
    </div>
  );
}
