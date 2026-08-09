import Link from "next/link";
import { notFound } from "next/navigation";
import { requireUser } from "@/lib/auth";
import { getResource } from "@/config/registry";
import { getRow, refOptionsFor } from "@/config/crud";
import { opcoesDeVarios } from "@/modules/tipos";
import { ResourceForm } from "@/components/resource-form";
import { Alert } from "@/components/ui";
import { updateRowAction } from "../../../actions";
import { ChevronLeft } from "lucide-react";

export default async function EditarResourcePage(
  { params, searchParams }: {
    params: Promise<{ resource: string; id: string }>;
    searchParams: Promise<{ erro?: string }>;
  },
) {
  const { resource, id } = await params;
  const { erro } = await searchParams;
  const def = getResource(resource);
  if (!def) notFound();
  const s = await requireUser();
  const row = await getRow(def, s.orgId, Number(id));
  if (!row) notFound();
  // domínios usados pelos campos deste recurso
  const dominios = def.fields.map((f) => f.dominio).filter((d): d is string => Boolean(d));
  const [refs, tipos] = await Promise.all([
    refOptionsFor(def, s.orgId),
    dominios.length ? opcoesDeVarios(s.orgId, dominios) : Promise.resolve({}),
  ]);

  return (
    <div className="flex flex-col gap-4">
      <div>
        <Link href={`/config/${def.key}`} className="mb-1 inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground">
          <ChevronLeft size={14} /> {def.label}
        </Link>
        <h1 className="text-xl font-bold">Editar — {def.labelSingular}</h1>
      </div>
      {erro && <Alert>{erro}</Alert>}
      <ResourceForm def={def} tipos={tipos} action={updateRowAction} row={row} refs={refs} submitLabel="Salvar alterações" />
    </div>
  );
}
