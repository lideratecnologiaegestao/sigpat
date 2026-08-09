import Link from "next/link";
import { and, eq, isNull, asc } from "drizzle-orm";
import { db } from "@/db";
import { departments } from "@/db/schema";
import { requireUser } from "@/lib/auth";
import { PersonForm } from "@/components/person-form";
import { opcoesDe, rotulosDe } from "@/modules/tipos";
import { contextoAtivo } from "@/modules/contexto";
import { createPersonAction } from "../actions";
import { ChevronLeft } from "lucide-react";

export default async function NovaPessoaPage() {
  const s = await requireUser();
  const [deps, tiposPessoa, rotulosPessoa] = await Promise.all([
    db.select({ id: departments.id, name: departments.name }).from(departments)
      .where(and(eq(departments.organizationId, s.orgId), isNull(departments.deletedAt))).orderBy(asc(departments.name)),
    opcoesDe(s.orgId, "person_type"),
    rotulosDe(s.orgId, "person_type"),
  ]);
  const contexto = await contextoAtivo(s);
  return (
    <div className="flex flex-col gap-4">
      <div>
        <Link href="/pessoas" className="mb-1 inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground"><ChevronLeft size={14} /> Pessoas</Link>
        <h1 className="text-xl font-bold">Nova pessoa</h1>
      </div>
      <PersonForm action={createPersonAction} departments={deps} submitLabel="Criar pessoa"
        tiposPessoa={tiposPessoa} rotulosPessoa={rotulosPessoa} contexto={contexto} />
    </div>
  );
}
