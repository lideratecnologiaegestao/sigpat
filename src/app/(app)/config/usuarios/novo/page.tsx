import Link from "next/link";
import { and, eq, isNull, asc } from "drizzle-orm";
import { db } from "@/db";
import { roles, locations, departments } from "@/db/schema";
import { requireUser } from "@/lib/auth";
import { Alert, Button, Card } from "@/components/ui";
import { Field, Input, Select } from "@/components/form";
import { createUserAction } from "../actions";
import { ChevronLeft } from "lucide-react";

export default async function NovoUsuarioPage(
  { searchParams }: { searchParams: Promise<{ erro?: string }> },
) {
  const { erro } = await searchParams;
  const s = await requireUser();
  const [roleList, locais, setores] = await Promise.all([
    db.select({ id: roles.id, name: roles.name }).from(roles)
      .where(and(eq(roles.organizationId, s.orgId), isNull(roles.deletedAt))).orderBy(asc(roles.name)),
    db.select({ id: locations.id, name: locations.name }).from(locations)
      .where(and(eq(locations.organizationId, s.orgId), isNull(locations.deletedAt))).orderBy(asc(locations.name)),
    db.select({ id: departments.id, name: departments.name }).from(departments)
      .where(and(eq(departments.organizationId, s.orgId), isNull(departments.deletedAt))).orderBy(asc(departments.name)),
  ]);

  return (
    <div className="flex flex-col gap-4">
      <div>
        <Link href="/config/usuarios" className="mb-1 inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground">
          <ChevronLeft size={14} /> Usuários
        </Link>
        <h1 className="text-xl font-bold">Novo usuário</h1>
      </div>

      {erro && <Alert>{erro}</Alert>}

      <Card className="max-w-2xl p-5">
        <form action={createUserAction} className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div className="sm:col-span-2"><Field label="Nome" htmlFor="name" required><Input id="name" name="name" required /></Field></div>
          <Field label="E-mail" htmlFor="email" required><Input id="email" name="email" type="email" required /></Field>
          <Field label="Usuário (login)" htmlFor="username"><Input id="username" name="username" /></Field>
          <Field label="Senha" htmlFor="password" required hint="Mínimo 12 caracteres; nada de senha comum nem o próprio e-mail."><Input id="password" name="password" type="password" minLength={12} maxLength={256} required /></Field>
          <Field label="Papel" htmlFor="roleId">
            <Select id="roleId" name="roleId" defaultValue="">
              <option value="">—</option>
              {roleList.map((r) => <option key={r.id} value={r.id}>{r.name}</option>)}
            </Select>
          </Field>
          <Field label="Unidade do papel" htmlFor="locationId" hint="Opcional. Limita tudo a esta filial.">
            <Select id="locationId" name="locationId" defaultValue="">
              <option value="">— todas —</option>
              {locais.map((l) => <option key={l.id} value={l.id}>{l.name}</option>)}
            </Select>
          </Field>
          <Field label="Setor do papel" htmlFor="departmentId" hint="Opcional. Onde a pessoa altera; ela vê o que o papel deixa ver.">
            <Select id="departmentId" name="departmentId" defaultValue="">
              <option value="">—</option>
              {setores.map((d) => <option key={d.id} value={d.id}>{d.name}</option>)}
            </Select>
          </Field>
          <div className="flex gap-2 sm:col-span-2">
            <Button type="submit">Criar usuário</Button>
            <Button asChild variant="outline"><Link href="/config/usuarios">Cancelar</Link></Button>
          </div>
        </form>
      </Card>
    </div>
  );
}
