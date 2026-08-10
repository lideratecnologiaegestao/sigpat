import Link from "next/link";
import { requireUserComEscopo } from "@/lib/auth";
import { opcoesDe } from "@/modules/tipos";
import { maintenanceFormOptions, assetFormOptions } from "@/modules/lookups";
import { getOrgSettings } from "@/modules/org-settings";
import { contextoAtivo, locaisDaFilial } from "@/modules/contexto";
import { buscarBens } from "@/modules/busca-bens";
import { Button, Card } from "@/components/ui";
import { Field, Input, Select, Textarea } from "@/components/form";
import { SeletorBem } from "@/components/seletor-bem";
import { createMaintenanceAction } from "../actions";
import { ChevronLeft } from "lucide-react";


export default async function NovaManutencaoPage({ searchParams }: { searchParams: Promise<{ asset?: string }> }) {
  const { s, escopo: abrangencia } = await requireUserComEscopo();
  const TYPES = await opcoesDe(s.orgId, "maintenance_type");
  const { asset } = await searchParams;
  const [opt, settings, contexto, opcoesBem] = await Promise.all([
    maintenanceFormOptions(s.orgId), getOrgSettings(s.orgId),
    contextoAtivo(s, abrangencia), assetFormOptions(s.orgId, abrangencia),
  ]);

  // Vindo da ficha de um bem (`?asset=`), ele já chega escolhido.
  const inicial = asset
    ? (await buscarBens(s.orgId, abrangencia, { termo: null, limite: 100 }, null))
      .find((b) => b.id === Number(asset)) ?? null
    : null;

  const locaisDaUnidade = contexto.locationId
    ? await locaisDaFilial(s.orgId, contexto.locationId)
    : opcoesBem.locations;

  return (
    <div className="flex flex-col gap-4">
      <div>
        <Link href="/manutencao" className="mb-1 inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground">
          <ChevronLeft size={14} /> Manutenção
        </Link>
        <h1 className="text-xl font-bold">Nova ordem de manutenção</h1>
      </div>

      <Card className="max-w-2xl p-5">
        <form action={createMaintenanceAction} className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <Field label="Título" htmlFor="title" required><Input id="title" name="title" required placeholder="Ex.: Troca de tela" /></Field>
          </div>
          <div className="sm:col-span-2">
            <SeletorBem
              name="itemId" label="Bem" required inicial={inicial}
              unidade={contexto.localNome}
              filtros={{
                categorias: opcoesBem.categorias.map((c) => ({ id: c.id, name: c.name })),
                locais: locaisDaUnidade,
                status: opcoesBem.statuses,
              }}
              hint="Digite o número de patrimônio e tecle Enter, ou use Buscar."
            />
          </div>
          <Field label="Tipo" htmlFor="maintenanceType">
            <Select id="maintenanceType" name="maintenanceType" defaultValue={TYPES.find((t) => t.padrao)?.codigo ?? ""}>
              {TYPES.map((t) => <option key={t.codigo} value={t.codigo}>{t.rotulo}</option>)}
            </Select>
          </Field>
          <Field label="Fornecedor" htmlFor="supplierId">
            <Select id="supplierId" name="supplierId" defaultValue="">
              <option value="">—</option>
              {opt.suppliers.map((x) => <option key={x.id} value={x.id}>{x.name}</option>)}
            </Select>
          </Field>
          {settings.showValues && <Field label="Custo (R$)" htmlFor="cost"><Input id="cost" name="cost" type="number" step="0.01" min="0" /></Field>}
          <Field label="Início" htmlFor="startDate"><Input id="startDate" name="startDate" type="date" /></Field>
          <Field label="Previsão de conclusão" htmlFor="expectedCompletionDate"><Input id="expectedCompletionDate" name="expectedCompletionDate" type="date" /></Field>
          <div className="flex items-center sm:col-span-2">
            <label className="inline-flex items-center gap-2 text-sm"><input type="checkbox" name="isWarranty" className="h-4 w-4" /> Em garantia</label>
          </div>
          <div className="sm:col-span-2"><Field label="Observações" htmlFor="notes"><Textarea id="notes" name="notes" /></Field></div>
          <div className="flex gap-2 sm:col-span-2">
            <Button type="submit">Criar ordem</Button>
            <Button asChild variant="outline"><Link href="/manutencao">Cancelar</Link></Button>
          </div>
        </form>
      </Card>
    </div>
  );
}
