import Link from "next/link";
import { requireUser } from "@/lib/auth";
import { licenseFormOptions } from "@/modules/lookups";
import { getOrgSettings } from "@/modules/org-settings";
import { LicenseForm } from "@/components/license-form";
import { createLicenseAction } from "../actions";
import { ChevronLeft } from "lucide-react";

export default async function NovaLicencaPage() {
  const s = await requireUser();
  const [options, settings] = await Promise.all([licenseFormOptions(s.orgId), getOrgSettings(s.orgId)]);
  return (
    <div className="flex flex-col gap-4">
      <div>
        <Link href="/licencas" className="mb-1 inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground">
          <ChevronLeft size={14} /> Licenças
        </Link>
        <h1 className="text-xl font-bold">Nova licença</h1>
      </div>
      <LicenseForm action={createLicenseAction} options={options} submitLabel="Criar licença" showValues={settings.showValues} />
    </div>
  );
}
