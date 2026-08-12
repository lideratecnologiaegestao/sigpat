import Link from "next/link";
import { and, eq, inArray, isNull, desc, sql } from "drizzle-orm";
import { db } from "@/db";
import { assets, statusLabels, locations, categories } from "@/db/schema";
import { formatDateTime } from "@/lib/utils";
import { requireUserComEscopo } from "@/lib/auth";
import { can } from "@/lib/rbac";
import { escopoDe_ } from "@/modules/escopo";
import { recorteDaUnidade } from "@/modules/contexto";
import { FiltroDeUnidade } from "@/components/filtro-unidade";
import { Alert, Badge, Button, Card } from "@/components/ui";
import { ConfirmButton } from "@/components/confirm-button";
import { Paginacao } from "@/components/pagination";
import { PAGE_SIZE, offsetFor, pageFrom } from "@/lib/paginate";
import { BulkBar } from "@/components/bulk-select";
import { assetFormOptions } from "@/modules/lookups";
import { contarSemTombamento } from "@/modules/assets";
import { bulkAssetsAction } from "./actions";
import { Package, Plus, Upload, Layers, Hash , Tags, Smartphone } from "lucide-react";

export default async function AtivosPage({ searchParams }: { searchParams: Promise<{ page?: string; erro?: string; ok?: string; importados?: string; todas?: string }> }) {
  const { page: pageParam, erro, ok, importados, todas } = await searchParams;
  const { s, escopo: abrangencia } = await requireUserComEscopo();
  const page = pageFrom(pageParam);
  // o recorte do grupo entra aqui: quem só responde por uma filial
  // não vê o que é das outras
  // A lista começa pela unidade do cabeçalho; "ver toda a minha área" amplia.
  const { contexto, soDaUnidade, unidade } = await recorteDaUnidade(s, abrangencia, todas);
  const escopo = and(eq(assets.organizationId, s.orgId), isNull(assets.deletedAt),
    escopoDe_.assets(abrangencia),
    unidade?.length ? inArray(assets.locationId, unidade) : undefined);

  const [rows, [{ total }]] = await Promise.all([
    db.select({
      id: assets.id, tag: assets.assetTag, name: assets.name, serial: assets.serial,
      statusName: statusLabels.name, statusColor: statusLabels.color, location: locations.name,
      assignedId: assets.assignedToId,
      categoria: categories.name, lastInventoryAt: assets.lastInventoryAt,
    })
      .from(assets)
      .leftJoin(statusLabels, eq(statusLabels.id, assets.statusId))
      .leftJoin(locations, eq(locations.id, assets.locationId))
      .leftJoin(categories, eq(categories.id, assets.categoryId))
      .where(escopo)
      .orderBy(desc(assets.id))
      .limit(PAGE_SIZE).offset(offsetFor(page)),
    db.select({ total: sql<number>`count(*)::int` }).from(assets).where(escopo),
  ]);

  // opções das ações em lote
  const opcoes = await assetFormOptions(s.orgId, abrangencia);
  const semTombamento = await contarSemTombamento(s.orgId);
  // quem só consulta não precisa ver botão que termina em "sem permissão"
  const podeCriar = await can(s, "asset:create");

  return (
    <div className="flex flex-col gap-4">
      {erro && <Alert tone="error">{erro}</Alert>}
      {ok && <Alert tone="success">{ok}</Alert>}
      {importados && <Alert tone="success">{importados} ativo(s) importado(s) com sucesso.</Alert>}
      {semTombamento > 0 && (
        <Alert tone="info">
          <span className="inline-flex flex-wrap items-center gap-1.5">
            <Hash size={14} /> {semTombamento} bem(ns) sem número de tombamento.
            <Link href="/ativos/lote" className="font-medium underline underline-offset-2">Gerar a numeração</Link>
          </span>
        </Alert>
      )}
      <div className="flex items-center gap-3">
        <div>
          <h1 className="text-xl font-bold">Ativos</h1>
          <p className="text-sm text-muted-foreground">{total} ativo(s) em uso/cadastro.</p>
        </div>
        <div className="ml-auto flex flex-wrap justify-end gap-2">
          {podeCriar && <Button asChild variant="outline"><Link href="/ativos/lote"><Layers size={16} /> Cadastrar em lote</Link></Button>}
          <Button asChild variant="outline"><Link href="/ativos/etiquetas"><Tags size={16} /> Etiquetas</Link></Button>
          {podeCriar && <Button asChild variant="outline"><Link href="/ativos/campo"><Smartphone size={16} /> Cadastro em campo</Link></Button>}
          {podeCriar && <Button asChild variant="outline"><Link href="/ativos/importar"><Upload size={16} /> Importar</Link></Button>}
          {podeCriar && <Button asChild><Link href="/ativos/novo"><Plus size={16} /> Novo ativo</Link></Button>}
        </div>
      </div>

      <form action={bulkAssetsAction} className="flex flex-col gap-3">
        {rows.length > 0 && (
          <BulkBar total={rows.length}>
            <select name="valor" aria-label="Valor a aplicar"
              className="h-8 rounded-md border bg-background px-2 text-xs">
              <option value="">— escolha status ou local —</option>
              <optgroup label="Status">
                {opcoes.statuses.map((x) => <option key={`s${x.id}`} value={x.id}>{x.name}</option>)}
              </optgroup>
              <optgroup label="Local">
                {opcoes.locations.map((x) => <option key={`l${x.id}`} value={x.id}>{x.name}</option>)}
              </optgroup>
            </select>
            <Button type="submit" name="acao" value="status" variant="outline" size="sm">Aplicar status</Button>
            <Button type="submit" name="acao" value="local" variant="outline" size="sm">Aplicar local</Button>
            <ConfirmButton name="acao" value="desativar" variant="ghost" size="sm"
              className="text-destructive hover:bg-destructive/10"
              message="Desativar os bens selecionados? Eles saem desta lista e ficam em Desativados, de onde podem ser restaurados.">
              Desativar
            </ConfirmButton>
          </BulkBar>
        )}

      <FiltroDeUnidade unidade={contexto.localNome} ativo={soDaUnidade} caminho="/ativos" />

      <Card className="overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b bg-muted/50 text-left text-xs uppercase tracking-wide text-muted-foreground">
                <th scope="col" className="w-10 px-3 py-2 font-medium"><span className="sr-only">Selecionar</span></th>
                <th scope="col" className="px-3 py-2 font-medium">Etiqueta</th>
                <th scope="col" className="px-3 py-2 font-medium">Nome</th>
                <th scope="col" className="px-3 py-2 font-medium">Categoria</th>
                <th scope="col" className="px-3 py-2 font-medium">Local</th>
                <th scope="col" className="px-3 py-2 font-medium">Último inventário</th>
                <th scope="col" className="px-3 py-2 font-medium">Status</th>
                <th scope="col" className="px-3 py-2 font-medium text-right">Ações</th>
              </tr>
            </thead>
            <tbody>
              {rows.length === 0 && (
                <tr><td colSpan={8} className="px-3 py-8 text-center text-muted-foreground">
                  <Package className="mx-auto mb-2 opacity-50" /> Nenhum ativo cadastrado. Clique em “Novo ativo” para começar.
                </td></tr>
              )}
              {rows.map((r) => (
                <tr key={r.id} className="border-b last:border-0 hover:bg-muted/40">
                  <td className="px-3 py-2">
                    <input type="checkbox" name="ids" value={r.id} className="h-4 w-4"
                      aria-label={`Selecionar ${r.name}`} />
                  </td>
                  <td className="px-3 py-2 font-mono text-xs">
                    <Link href={`/ativos/${r.id}`} className="text-primary hover:underline">{r.tag ?? "sem nº"}</Link>
                  </td>
                  <td className="px-3 py-2 font-medium">
                    <Link href={`/ativos/${r.id}`} className="hover:underline">{r.name}</Link>
                  </td>
                  <td className="px-3 py-2 text-muted-foreground">{r.categoria ?? "—"}</td>
                  <td className="px-3 py-2 text-muted-foreground">{r.location ?? "—"}</td>
                  <td className="px-3 py-2 text-xs">
                    {r.lastInventoryAt
                      ? <span className="text-muted-foreground">{formatDateTime(r.lastInventoryAt)}</span>
                      : <Badge color="#d97706">nunca</Badge>}
                  </td>
                  <td className="px-3 py-2">
                    {r.assignedId
                      ? <Badge color="#2563eb">Em uso</Badge>
                      : r.statusName ? <Badge color={r.statusColor ?? undefined}>{r.statusName}</Badge> : "—"}
                  </td>
                  <td className="px-3 py-2 text-right">
                    <Button asChild variant="ghost" size="sm">
                      <Link href={`/ativos/${r.id}`}>Abrir</Link>
                    </Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
      </form>

      <Paginacao base="/ativos" page={page} total={total} extra={{ todas: todas }} />
      <p className="text-xs text-muted-foreground">
        Marque as linhas para agir em lote. &ldquo;Desativar&rdquo; faz soft-delete: o ativo sai desta lista,
        vai para <b>Desativados</b> e a ação é gravada na <b>Auditoria</b>. Nada é apagado.
      </p>
    </div>
  );
}
