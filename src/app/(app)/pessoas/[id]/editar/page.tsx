import Link from "next/link";
import { notFound } from "next/navigation";
import { and, eq, isNull, asc } from "drizzle-orm";
import { db } from "@/db";
import { people, departments } from "@/db/schema";
import { requireUser } from "@/lib/auth";
import { PersonForm } from "@/components/person-form";
import { opcoesDe, rotulosDe } from "@/modules/tipos";
import { contextoAtivo } from "@/modules/contexto";
import { updatePersonAction } from "../../actions";
import { ChevronLeft } from "lucide-react";

export default async function EditarPessoaPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const s = await requireUser();
  const [p] = await db.select().from(people).where(and(eq(people.id, Number(id)), eq(people.organizationId, s.orgId)));
  if (!p) notFound();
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
        <Link href={`/pessoas/${id}`} className="mb-1 inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground"><ChevronLeft size={14} /> {p.name}</Link>
        <h1 className="text-xl font-bold">Editar pessoa</h1>
      </div>
      <PersonForm action={updatePersonAction} person={p} departments={deps} submitLabel="Salvar alterações"
        tiposPessoa={tiposPessoa} rotulosPessoa={rotulosPessoa} contexto={contexto} />
    </div>
  );
}
