import Link from "next/link";
import { and, asc, eq, isNull } from "drizzle-orm";
import { ChevronLeft, Smartphone } from "lucide-react";
import { db } from "@/db";
import { assetModels, statusLabels } from "@/db/schema";
import { requireUserComEscopo } from "@/lib/auth";
import { assertCan } from "@/lib/rbac";
import { assetFormOptions } from "@/modules/lookups";
import { nomesUsados } from "@/modules/assets";
import { getOrgSettings, prefixoDaOrg } from "@/modules/org-settings";
import { contextoAtivo } from "@/modules/contexto";
import { Card } from "@/components/ui";
import { CampoForm } from "./campo-form";

export const metadata = { title: "Cadastro em campo" };

export default async function CampoPage() {
  const { s, escopo: abrangencia } = await requireUserComEscopo();
  await assertCan(s, "asset:create");

  const [opcoes, contexto, modelos, status, sugestoes, settings] = await Promise.all([
    assetFormOptions(s.orgId, abrangencia),
    contextoAtivo(s, abrangencia),
    db.select({ id: assetModels.id, name: assetModels.name, categoryId: assetModels.categoryId })
      .from(assetModels)
      .where(and(eq(assetModels.organizationId, s.orgId), isNull(assetModels.deletedAt)))
      .orderBy(asc(assetModels.name)),
    db.select({ id: statusLabels.id, padrao: statusLabels.defaultLabel })
      .from(statusLabels)
      .where(and(eq(statusLabels.organizationId, s.orgId), isNull(statusLabels.deletedAt))),
    nomesUsados(s.orgId),
    getOrgSettings(s.orgId),
  ]);

  return (
    <div className="mx-auto flex w-full max-w-xl flex-col gap-4">
      <div>
        <Link href="/ativos" className="mb-1 inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground">
          <ChevronLeft size={14} /> Bens móveis
        </Link>
        <h1 className="flex items-center gap-2 text-xl font-bold"><Smartphone size={20} /> Cadastro em campo</h1>
        <p className="text-sm text-muted-foreground">
          Para inventariar de pé, com o celular: leia a etiqueta já colada, diga o que é, fotografe
          e siga para o próximo.
        </p>
      </div>

      {!contexto.locationId && (
        <Card className="border-amber-600/40 bg-amber-500/10 p-3 text-sm">
          Nenhuma unidade escolhida no cabeçalho. Escolha a <b>filial</b> logo abaixo antes de
          começar — é ela que diz onde os bens vão entrar; sem isso, eles ficam sem lugar.
        </Card>
      )}

      <CampoForm
        categorias={opcoes.categorias.map((c) => ({ id: c.id, name: c.name }))}
        modelos={modelos}
        sugestoes={sugestoes}
        statusPadrao={status.find((x) => x.padrao)?.id ?? status[0]?.id ?? null}
        // já vêm recortados pela abrangência: ninguém escolhe destino fora da sua área
        locais={opcoes.locations}
        departamentos={opcoes.departments}
        unidade={contexto.localNome}
        departamento={contexto.departamentoNome}
        localPadraoId={contexto.locationId}
        departamentoPadraoId={contexto.departmentId}
        prefixoDaCasa={prefixoDaOrg(settings)}
        digitosDaCasa={settings.tombamentoDigitos}
      />
    </div>
  );
}
