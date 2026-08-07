import Link from "next/link";
import { requireUser } from "@/lib/auth";
import { getOrgDefaultTerm } from "@/modules/term-service";
import { Button, Card } from "@/components/ui";
import { Textarea } from "@/components/form";
import { saveTermAction } from "./actions";
import { ChevronLeft } from "lucide-react";

export default async function TermoConfigPage() {
  const s = await requireUser();
  const term = await getOrgDefaultTerm(s.orgId);

  return (
    <div className="flex flex-col gap-4">
      <div>
        <Link href="/config" className="mb-1 inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground"><ChevronLeft size={14} /> Configurações</Link>
        <h1 className="text-xl font-bold">Termo de responsabilidade padrão</h1>
        <p className="text-sm text-muted-foreground">Texto usado nas entregas quando a categoria não define um termo próprio.</p>
      </div>
      <Card className="max-w-2xl p-5">
        <form action={saveTermAction} className="flex flex-col gap-3">
          <Textarea name="termText" defaultValue={term} rows={14} className="font-mono text-xs leading-relaxed" />
          <div><Button type="submit">Salvar termo padrão</Button></div>
        </form>
      </Card>
    </div>
  );
}
