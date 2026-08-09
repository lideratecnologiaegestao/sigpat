import Link from "next/link";
import { and, eq, isNull, asc } from "drizzle-orm";
import { db } from "@/db";
import { roles } from "@/db/schema";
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
  const roleList = await db.select({ id: roles.id, name: roles.name }).from(roles)
    .where(and(eq(roles.organizationId, s.orgId), isNull(roles.deletedAt))).orderBy(asc(roles.name));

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
          <Field label="Senha" htmlFor="password" required hint="Mínimo 6 caracteres."><Input id="password" name="password" type="password" minLength={6} required /></Field>
          <Field label="Papel" htmlFor="roleId">
            <Select id="roleId" name="roleId" defaultValue="">
              <option value="">—</option>
              {roleList.map((r) => <option key={r.id} value={r.id}>{r.name}</option>)}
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
