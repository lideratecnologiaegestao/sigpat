import Link from "next/link";
import { exigirPlataforma } from "@/lib/guarda";
import { Alert, Button, Card } from "@/components/ui";
import { Field, Input, Select } from "@/components/form";
import { NATUREZAS, REGIMES } from "@/db/planos-de-contas";
import { createOrganizationAction } from "../actions";
import { ChevronLeft, Sparkles } from "lucide-react";

export default async function NovaOrganizacaoPage({ searchParams }: { searchParams: Promise<{ erro?: string }> }) {
  await exigirPlataforma();
  const { erro } = await searchParams;
  return (
    <div className="flex flex-col gap-4">
      <div>
        <Link href="/config/organizacoes" className="mb-1 inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground"><ChevronLeft size={14} /> Organizações</Link>
        <h1 className="text-xl font-bold">Nova organização</h1>
      </div>

      {erro && <Alert>{erro}</Alert>}

      <Card className="max-w-xl p-5">
        <form action={createOrganizationAction} className="flex flex-col gap-4">
          <Field label="Nome" htmlFor="name" required><Input id="name" name="name" required placeholder="Ex.: Igreja Central" /></Field>
          <Field label="Tipo" htmlFor="type">
            <Select id="type" name="type" defaultValue="company">
              <option value="church">Igreja</option>
              <option value="school">Escola</option>
              <option value="company">Empresa</option>
            </Select>
          </Field>
          <Field label="CNPJ" htmlFor="document"><Input id="document" name="document" /></Field>

          <div className="grid gap-3 sm:grid-cols-2">
            <Field label="Natureza jurídica" htmlFor="naturezaJuridica"
              hint="Define o plano de contas instalado.">
              <Select id="naturezaJuridica" name="naturezaJuridica" defaultValue="outra">
                {NATUREZAS.map((n) => <option key={n.valor} value={n.valor}>{n.rotulo}</option>)}
              </Select>
            </Field>
            <Field label="Regime tributário" htmlFor="regimeTributario">
              <Select id="regimeTributario" name="regimeTributario" defaultValue="simples">
                {REGIMES.map((r) => <option key={r.valor} value={r.valor}>{r.rotulo}</option>)}
              </Select>
            </Field>
          </div>

          <div className="mt-1 border-t pt-3">
            <h2 className="text-sm font-semibold">Administrador inicial <span className="font-normal text-muted-foreground">(opcional)</span></h2>
            <p className="mb-3 text-xs text-muted-foreground">Cria um usuário com o papel <b>Administrador</b> desta organização.</p>
            <div className="grid gap-3 sm:grid-cols-2">
              <Field label="Nome" htmlFor="adminName"><Input id="adminName" name="adminName" /></Field>
              <Field label="E-mail" htmlFor="adminEmail"><Input id="adminEmail" name="adminEmail" type="email" /></Field>
              <Field label="Senha" htmlFor="adminPassword" hint="Mínimo 12 caracteres; nada de senha comum nem o próprio e-mail."><Input id="adminPassword" name="adminPassword" type="password" minLength={12} maxLength={256} /></Field>
            </div>
          </div>

          <div className="flex items-start gap-2 rounded-md bg-accent/40 p-3 text-sm text-accent-foreground">
            <Sparkles size={16} className="mt-0.5 shrink-0" />
            <span>Ao criar, a organização já nasce com: <b>Termo de responsabilidade padrão</b>, rótulos de status (Disponível, Em uso, Manutenção, Baixado), os papéis do sistema com permissões, o <b>plano de contas</b> da natureza jurídica escolhida e, se informado, o <b>usuário administrador</b>.</span>
          </div>

          <div className="flex gap-2">
            <Button type="submit">Criar organização</Button>
            <Button asChild variant="outline"><Link href="/config/organizacoes">Cancelar</Link></Button>
          </div>
        </form>
      </Card>
    </div>
  );
}
