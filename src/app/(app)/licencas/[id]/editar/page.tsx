import Link from "next/link";
import { notFound } from "next/navigation";
import { and, eq } from "drizzle-orm";
import { db } from "@/db";
import { licenses } from "@/db/schema";
import { requireUser } from "@/lib/auth";
import { licenseFormOptions } from "@/modules/lookups";
import { getOrgSettings } from "@/modules/org-settings";
import { LicenseForm } from "@/components/license-form";
import { updateLicenseAction } from "../../actions";
import { ChevronLeft } from "lucide-react";

export default async function EditarLicencaPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const s = await requireUser();
  const [lic] = await db.select().from(licenses)
    .where(and(eq(licenses.id, Number(id)), eq(licenses.organizationId, s.orgId)));
  if (!lic) notFound();
  const [options, settings] = await Promise.all([licenseFormOptions(s.orgId), getOrgSettings(s.orgId)]);

  return (
    <div className="flex flex-col gap-4">
      <div>
        <Link href={`/licencas/${id}`} className="mb-1 inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground">
          <ChevronLeft size={14} /> {lic.name}
        </Link>
        <h1 className="text-xl font-bold">Editar licença</h1>
      </div>
      <LicenseForm action={updateLicenseAction} options={options} license={lic} submitLabel="Salvar alterações" showValues={settings.showValues} />
    </div>
  );
}
