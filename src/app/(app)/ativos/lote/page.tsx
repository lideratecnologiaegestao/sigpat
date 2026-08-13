import Link from "next/link";
import { and, eq } from "drizzle-orm";
import { db } from "@/db";
import { assets } from "@/db/schema";
import { requireUserComEscopo } from "@/lib/auth";
import { assetFormOptions } from "@/modules/lookups";
import { contarSemTombamento } from "@/modules/assets";
import { getOrgSettings, prefixoDaOrg } from "@/modules/org-settings";
import { Alert, Badge, Button, Card } from "@/components/ui";
import { Field, Input } from "@/components/form";
import { LoteForm } from "./lote-form";
import { criarLoteAction, gerarTombamentosAction } from "./actions";
import { ChevronLeft, Layers, Hash, Copy } from "lucide-react";

export const dynamic = "force-dynamic";

type Params = { base?: string; qtd?: string; ok?: string; erro?: string };

export default async function LotePage({ searchParams }: { searchParams: Promise<Params> }) {
  const sp = await searchParams;
  const { s, escopo: abrangencia } = await requireUserComEscopo();

  // "Duplicar" abre esta tela já preenchida com os dados do bem de origem
  const baseId = sp.base ? Number(sp.base) : null;
  const [modelo] = baseId
    ? await db.select({
        name: assets.name, notes: assets.notes,
        categoryId: assets.categoryId, subcategoryId: assets.subcategoryId,
        manufacturerId: assets.manufacturerId, modelName: assets.modelName, modelId: assets.modelId,
        statusId: assets.statusId, locationId: assets.locationId, departmentId: assets.departmentId,
        purchaseCost: assets.purchaseCost, loanable: assets.loanable,
      }).from(assets).where(and(eq(assets.id, baseId), eq(assets.organizationId, s.orgId)))
    : [undefined];

  const [opcoes, pendentes, settings] = await Promise.all([
    assetFormOptions(s.orgId, abrangencia),
    contarSemTombamento(s.orgId),
    getOrgSettings(s.orgId),
  ]);
  // vazio quando a entidade tomba só com número
  const prefixoDaCasa = prefixoDaOrg(settings);

  return (
    <div className="flex flex-col gap-4">
      {sp.erro && <Alert tone="error">{sp.erro}</Alert>}
      {sp.ok && <Alert tone="success">{sp.ok}</Alert>}

      <div>
        <Link href="/ativos" className="mb-1 inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground">
          <ChevronLeft size={14} /> Bens móveis
        </Link>
        <h1 className="text-xl font-bold">
          {modelo ? "Duplicar bem" : "Cadastro em lote"}
        </h1>
        <p className="text-sm text-muted-foreground">
          {modelo
            ? "Os dados do bem de origem já vêm preenchidos. Ajuste o que precisar e informe quantas unidades criar."
            : "Para muitas unidades idênticas — 1000 cadeiras, 40 carteiras escolares. Um cadastro por unidade, com numeração em sequência."}
        </p>
      </div>

      {modelo && (
        <Alert tone="info">
          <span className="inline-flex items-center gap-1.5">
            <Copy size={14} /> Copiado de <b>{modelo.name}</b> — nome, categoria, marca, modelo, local e observações.
            O número de série <b>não</b> é copiado, por ser único de cada unidade.
          </span>
        </Alert>
      )}

      <div className="grid gap-4 lg:grid-cols-3">
        <Card className="p-5 lg:col-span-2">
          <form action={criarLoteAction} className="flex flex-col gap-4">
            <LoteForm
              opcoes={opcoes}
              modelo={modelo ?? undefined}
              qtdInicial={modelo ? 1 : Number(sp.qtd ?? 1)}
              mostrarValores={settings.showValues}
              prefixoDaCasa={prefixoDaCasa}
              digitosDaCasa={settings.tombamentoDigitos}
            />
            <div>
              <Button type="submit"><Layers size={16} /> Cadastrar lote</Button>
            </div>
          </form>
        </Card>

        <div className="flex flex-col gap-4">
          <Card className="p-4">
            <h2 className="mb-1 flex items-center gap-2 text-sm font-semibold"><Hash size={16} /> Tombamentos pendentes</h2>
            {pendentes === 0 ? (
              <p className="text-sm text-muted-foreground">
                Nenhum bem aguardando numeração. Todos os cadastros têm tombamento.
              </p>
            ) : (
              <>
                <p className="mb-3 text-sm">
                  <Badge color="#d97706">{pendentes}</Badge>{" "}
                  <span className="text-muted-foreground">bem(ns) cadastrado(s) sem número.</span>
                </p>
                <form action={gerarTombamentosAction} className="flex flex-col gap-3">
                  <div className="grid grid-cols-2 gap-2">
                    <Field label="Prefixo" htmlFor="gprefixo" hint={prefixoDaCasa ? undefined : "Sem prefixo, por configuração."}>
                      <Input id="gprefixo" name="prefixo" defaultValue={prefixoDaCasa} placeholder="—" />
                    </Field>
                    <Field label="Dígitos" htmlFor="gdigitos">
                      <Input id="gdigitos" name="digitos" type="number" min="1" max="8" defaultValue={settings.tombamentoDigitos} />
                    </Field>
                  </div>
                  <Button type="submit" variant="outline">
                    <Hash size={15} /> Numerar os {pendentes} pendentes
                  </Button>
                </form>
                <p className="mt-2 text-xs text-muted-foreground">
                  Segue a ordem de cadastro e continua de onde a numeração parou — nunca reaproveita
                  um número já usado, mesmo de bem desativado.
                </p>
              </>
            )}
          </Card>

          <Card className="p-4">
            <h2 className="mb-2 text-sm font-semibold">Como a numeração funciona</h2>
            <ul className="flex flex-col gap-2 text-xs text-muted-foreground">
              <li><b className="text-foreground">Gerar agora</b> — cada unidade já sai numerada em sequência.</li>
              <li><b className="text-foreground">Numerar depois</b> — os bens entram sem número e você roda a rotina ao lado quando as plaquetas chegarem.</li>
              <li><b className="text-foreground">Prefixo próprio</b> — para separar séries, ex.: <code className="font-mono">CAD-0001</code> para cadeiras.</li>
            </ul>
          </Card>
        </div>
      </div>
    </div>
  );
}
