import Link from "next/link";
import { notFound } from "next/navigation";
import { and, eq, desc } from "drizzle-orm";
import { db } from "@/db";
import { assets, statusLabels, locations, departments, assetModels, checkoutAcceptances, categories, manufacturers } from "@/db/schema";
import { alias } from "drizzle-orm/pg-core";
import { historicoDeInventario } from "@/modules/inventory-sessions";

// a mesma tabela entra duas vezes na consulta: categoria e subcategoria
const cat = alias(categories, "cat");
const sub = alias(categories, "sub");
import { requireUserComEscopo } from "@/lib/auth";
import { modoDoItem } from "@/modules/escopo";
import { can } from "@/lib/rbac";
import { historicoDoRegistro } from "@/modules/auditoria";
import { checkoutTargets, activeCustomFields } from "@/modules/lookups";
import { resolveTermForAsset } from "@/modules/term-service";
import { getOrgSettings } from "@/modules/org-settings";
import { Alert, Badge, Button, Card } from "@/components/ui";
import { Field, Input, Select, Textarea } from "@/components/form";
import { SignaturePad } from "@/components/signature-pad";
import { formatDate, formatDateTime, formatBRL } from "@/lib/utils";
import { erroParaLog } from "@/lib/resposta-api";
import { planosDoItem } from "@/modules/maintenance";
import { opcoesDe, rotulosDe } from "@/modules/tipos";
import { PlanosPreventivos } from "@/components/planos-preventivos";
import {
  createScheduleAction, completeScheduleAction, deleteScheduleAction,
} from "../../manutencao/preventiva/actions";
import { checkoutAssetAction, checkinAssetAction, deactivateAssetAction } from "../actions";
import { ChevronLeft, Pencil, LogIn, LogOut, Trash2, QrCode, FileSignature, Copy, Network } from "lucide-react";
import { perfilDoBem, trocaVencida } from "@/modules/rede";
import { nomeDaPlataforma } from "@/lib/rede/plataformas";

const COND: Record<string, string> = {
  good: "Bom", fair: "Regular", damaged: "Danificado", repair: "Em reparo", discard: "Para descarte",
};
const INV_STATUS: Record<string, { rotulo: string; cor: string }> = {
  found: { rotulo: "Encontrado", cor: "#16a34a" },
  missing: { rotulo: "Não localizado", cor: "#dc2626" },
  unexpected: { rotulo: "Fora do escopo", cor: "#d97706" },
};

const ACTION_COLORS: Record<string, string> = {
  INSERT: "#16a34a", UPDATE: "#2563eb", SOFT_DELETE: "#d97706", RESTORE: "#0d9488", DELETE: "#dc2626",
};

export default async function AtivoFichaPage({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ erro?: string; ok?: string }> }) {
  const { id } = await params;
  const { erro, ok } = await searchParams;
  const { s, escopo: abrangencia } = await requireUserComEscopo();
  const assetId = Number(id);
  const term = await resolveTermForAsset(s.orgId, assetId);
  const settings = await getOrgSettings(s.orgId);

  const [a] = await db
    .select({
      id: assets.id, tag: assets.assetTag, name: assets.name, serial: assets.serial,
      statusName: statusLabels.name, statusColor: statusLabels.color,
      location: locations.name, department: departments.name, model: assetModels.name,
      modelName: assets.modelName,
      categoria: cat.name, subcategoria: sub.name, marca: manufacturers.name,
      purchaseCost: assets.purchaseCost, notes: assets.notes,
      assignedType: assets.assignedToType, assignedId: assets.assignedToId,
      lastCheckout: assets.lastCheckout, expectedCheckin: assets.expectedCheckin, deletedAt: assets.deletedAt,
      lastInventoryAt: assets.lastInventoryAt, lastInventoryCondition: assets.lastInventoryCondition,
      custom: assets.custom,
      // usados só para conferir a abrangência do grupo
      locationId: assets.locationId, departmentId: assets.departmentId,
      companyId: assets.companyId, categoryId: assets.categoryId,
    })
    .from(assets)
    .leftJoin(statusLabels, eq(statusLabels.id, assets.statusId))
    .leftJoin(locations, eq(locations.id, assets.locationId))
    .leftJoin(departments, eq(departments.id, assets.departmentId))
    .leftJoin(assetModels, eq(assetModels.id, assets.modelId))
    .leftJoin(cat, eq(cat.id, assets.categoryId))
    .leftJoin(sub, eq(sub.id, assets.subcategoryId))
    .leftJoin(manufacturers, eq(manufacturers.id, assets.manufacturerId))
    .where(and(eq(assets.id, assetId), eq(assets.organizationId, s.orgId)));

  if (!a) notFound();
  // esconder da lista não basta: sem esta conferência bastaria saber o
  // id para abrir a ficha pela barra de endereços
  const modo = modoDoItem(abrangencia, { locationId: a.locationId, departmentId: a.departmentId, companyId: a.companyId, categoryId: a.categoryId });
  if (modo === "fora") notFound();
  // Os botões só aparecem para quem consegue gravar: o resto é recusado na ação.
  const [podeEditar, podeDesativar, podeDuplicar, podeEntregar, podeReceber, veRede, geraRede] = await Promise.all([
    can(s, "asset:update"), can(s, "asset:delete"), can(s, "asset:create"),
    can(s, "asset:checkout"), can(s, "asset:checkin"),
    can(s, "network:view"), can(s, "network:manage"),
  ]);
  // perfil de rede (FR-02): só para quem vê a rede; a senha nunca está aqui
  const rede = veRede ? await perfilDoBem(s.orgId, assetId) : null;
  const daArea = modo === "alterar";

  const targets = await checkoutTargets(s.orgId, abrangencia);
  const cfDefs = await activeCustomFields(s.orgId);
  const invHistorico = await historicoDeInventario(s.orgId, assetId);
  const ultimoInv = invHistorico.find((h) => h.contadoEm) ?? null;
  const cval = (a.custom ?? {}) as Record<string, unknown>;
  // O histórico vem do banco de auditoria, separado (docs/20). Se ele estiver
  // fora, a ficha abre do mesmo jeito e só o histórico avisa que não carregou.
  const history = await historicoDoRegistro("assets", assetId).catch((e: unknown) => {
    console.error(`[ficha do bem ${assetId}] histórico indisponível:`, erroParaLog(e));
    return null;
  });

  // resolve nome do responsável atual
  let assignedName: string | null = null;
  if (a.assignedType && a.assignedId) {
    const pool = a.assignedType === "person" ? targets.people
      : a.assignedType === "user" ? targets.users
      : a.assignedType === "location" ? targets.locations : targets.departments;
    assignedName = pool.find((x) => x.id === a.assignedId)?.name ?? `${a.assignedType}#${a.assignedId}`;
  }
  const [planos, tiposManutencao] = await Promise.all([
    planosDoItem(s.orgId, assetId),
    opcoesDe(s.orgId, "maintenance_type"),
  ]);
  const rotulosManutencao = await rotulosDe(s.orgId, "maintenance_type");

  const isAssigned = Boolean(a.assignedType && a.assignedId);
  const [acceptance] = isAssigned
    ? await db.select({ id: checkoutAcceptances.id }).from(checkoutAcceptances)
        .where(and(eq(checkoutAcceptances.organizationId, s.orgId), eq(checkoutAcceptances.itemType, "asset"), eq(checkoutAcceptances.itemId, assetId)))
        .orderBy(desc(checkoutAcceptances.id)).limit(1)
    : [undefined];

  return (
    <div className="flex flex-col gap-5">
      {erro && erro !== "assinatura" && <Alert tone="error">{erro}</Alert>}
      {ok && <Alert tone="success">{ok}</Alert>}
      {!daArea && (
        <Alert tone="info">Só consulta: este bem é de outra área. Quem altera é a área responsável por ele.</Alert>
      )}
      <div>
        <Link href="/ativos" className="mb-1 inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground">
          <ChevronLeft size={14} /> Ativos
        </Link>
        <div className="flex flex-wrap items-center gap-3">
          <h1 className="text-xl font-bold">{a.name}</h1>
          {a.tag
            ? <span className="font-mono text-xs text-muted-foreground">{a.tag}</span>
            : <Badge color="#d97706">sem tombamento</Badge>}
          {a.statusName && <Badge color={a.statusColor ?? undefined}>{a.statusName}</Badge>}
          {isAssigned && <Badge color="#2563eb">Em uso · {assignedName}</Badge>}
          <div className="ml-auto flex gap-2">
            <Button asChild variant="outline" size="sm"><Link href={`/ativos/${a.id}/etiqueta`}><QrCode size={14} /> Etiqueta</Link></Button>
            {daArea && podeEditar && (
              <Button asChild variant="outline" size="sm"><Link href={`/ativos/${a.id}/editar`}><Pencil size={14} /> Editar</Link></Button>
            )}
            {podeDuplicar && (
              <Button asChild variant="outline" size="sm"><Link href={`/ativos/lote?base=${a.id}`}><Copy size={14} /> Duplicar</Link></Button>
            )}
            {daArea && podeDesativar && (
              <form action={deactivateAssetAction}>
                <input type="hidden" name="id" value={a.id} />
                <Button variant="ghost" size="sm" className="text-destructive hover:bg-destructive/10"><Trash2 size={14} /> Desativar</Button>
              </form>
            )}
          </div>
        </div>
      </div>

      <div className="grid gap-5 lg:grid-cols-3">
        {/* Detalhes */}
        <Card className="p-4 lg:col-span-2">
          <h2 className="mb-3 text-sm font-semibold">Detalhes</h2>
          <dl className="grid grid-cols-2 gap-x-6 gap-y-3 text-sm">
            {[
              ["Categoria", a.categoria], ["Subcategoria", a.subcategoria],
              ["Marca", a.marca], ["Modelo", a.modelName ?? a.model],
              ["Série", a.serial], ["Local", a.location], ["Departamento", a.department],
              ...(settings.showValues ? [["Custo", a.purchaseCost ? formatBRL(a.purchaseCost) : null]] : []),
              ["Último check-out", a.lastCheckout ? formatDateTime(a.lastCheckout) : null],
              ["Devolução prevista", a.expectedCheckin ? formatDateTime(a.expectedCheckin) : null],
            ].map(([k, v]) => (
              <div key={k as string}>
                <dt className="text-xs uppercase tracking-wide text-muted-foreground">{k}</dt>
                <dd className="mt-0.5">{(v as string) ?? "—"}</dd>
              </div>
            ))}
          </dl>
          {cfDefs.length > 0 && (
            <div className="mt-4 border-t pt-3">
              <div className="mb-2 text-xs font-semibold uppercase tracking-wide text-muted-foreground">Campos personalizados</div>
              <dl className="grid grid-cols-2 gap-x-6 gap-y-3 text-sm">
                {cfDefs.map((cf) => {
                  const v = cval[`cf_${cf.id}`];
                  const disp = cf.type === "checkbox" ? (v ? "Sim" : "Não") : (v != null && v !== "" ? String(v) : "—");
                  return (
                    <div key={cf.id}>
                      <dt className="text-xs uppercase tracking-wide text-muted-foreground">{cf.name}</dt>
                      <dd className="mt-0.5">{disp}</dd>
                    </div>
                  );
                })}
              </dl>
            </div>
          )}
          {a.notes && <p className="mt-4 border-t pt-3 text-sm text-muted-foreground">{a.notes}</p>}
        </Card>

        {/* Entrada / Saída */}
        <Card className="p-4">
          <h2 className="mb-3 text-sm font-semibold">Entrada / Saída</h2>
          {isAssigned && !(daArea && podeReceber) ? (
            <div className="flex flex-col gap-3">
              <p className="text-sm text-muted-foreground">Em uso por <b>{assignedName}</b>.</p>
              {acceptance && (
                <Link href={`/termos/${acceptance.id}`} className="inline-flex items-center gap-1 text-sm text-primary hover:underline">
                  <FileSignature size={14} /> Ver termo de responsabilidade
                </Link>
              )}
              <p className="text-xs text-muted-foreground">
                {daArea ? "Seu acesso não permite registrar a devolução." : "Quem registra a devolução é a área responsável pelo bem."}
              </p>
            </div>
          ) : !isAssigned && !(daArea && podeEntregar) ? (
            <p className="text-sm text-muted-foreground">
              Disponível. {daArea ? "Seu acesso não permite entregar este bem." : "Quem entrega é a área responsável pelo bem."}
            </p>
          ) : isAssigned ? (
            <form action={checkinAssetAction} className="flex flex-col gap-3">
              <input type="hidden" name="id" value={a.id} />
              <p className="text-sm text-muted-foreground">Em uso por <b>{assignedName}</b>.</p>
              {acceptance && (
                <Link href={`/termos/${acceptance.id}`} className="inline-flex items-center gap-1 text-sm text-primary hover:underline">
                  <FileSignature size={14} /> Ver termo de responsabilidade
                </Link>
              )}
              <Field label="Local de retorno" htmlFor="locationId">
                <Select id="locationId" name="locationId">
                  <option value="">— manter —</option>
                  {targets.locations.map((l) => <option key={l.id} value={l.id}>{l.name}</option>)}
                </Select>
              </Field>
              <Field label="Observação" htmlFor="ci-note"><Textarea id="ci-note" name="note" /></Field>
              <Button type="submit"><LogIn size={16} /> Registrar devolução (check-in)</Button>
            </form>
          ) : (
            <form action={checkoutAssetAction} className="flex flex-col gap-3">
              <input type="hidden" name="id" value={a.id} />
              <Field label="Entregar para" htmlFor="target" required>
                <Select id="target" name="target" required defaultValue="">
                  <option value="" disabled>Selecione…</option>
                  <optgroup label="Pessoas">
                    {targets.people.map((pp) => <option key={`p${pp.id}`} value={`person:${pp.id}`}>{pp.name}</option>)}
                  </optgroup>
                  <optgroup label="Usuários">
                    {targets.users.map((u) => <option key={`u${u.id}`} value={`user:${u.id}`}>{u.name}</option>)}
                  </optgroup>
                  <optgroup label="Locais">
                    {targets.locations.map((l) => <option key={`l${l.id}`} value={`location:${l.id}`}>{l.name}</option>)}
                  </optgroup>
                  <optgroup label="Departamentos">
                    {targets.departments.map((d) => <option key={`d${d.id}`} value={`department:${d.id}`}>{d.name}</option>)}
                  </optgroup>
                </Select>
              </Field>
              <Field label="Devolução prevista" htmlFor="expectedReturn">
                <Input id="expectedReturn" name="expectedReturn" type="date" />
              </Field>
              <Field label="Observação" htmlFor="co-note"><Textarea id="co-note" name="note" /></Field>
              {erro === "assinatura" && (
                <p role="alert" className="rounded-md bg-destructive/10 px-3 py-2 text-sm text-destructive">
                  Assinatura obrigatória para esta categoria. Peça ao responsável para assinar.
                </p>
              )}
              <SignaturePad name="signature" />
              {term.required
                ? <p className="text-xs font-medium text-destructive">Assinatura obrigatória para entregar bens desta categoria.</p>
                : <p className="text-xs text-muted-foreground">Ao assinar, o responsável aceita o termo de responsabilidade pelo bem.</p>}
              <Button type="submit"><LogOut size={16} /> Entregar (check-out)</Button>
            </form>
          )}
        </Card>
      </div>

      {/* Inventário: situação atual em destaque + histórico de conferências */}
      <Card className="overflow-hidden p-0">
        <div className="flex flex-wrap items-center gap-3 border-b px-4 py-3">
          <h2 className="text-sm font-semibold">Inventário</h2>
          {ultimoInv?.contadoEm ? (
            <Badge color="#16a34a">Conferido em {formatDateTime(ultimoInv.contadoEm)}</Badge>
          ) : (
            <Badge color="#d97706">Nunca conferido</Badge>
          )}
          {a.lastInventoryCondition && <Badge color="#2563eb">{COND[a.lastInventoryCondition] ?? a.lastInventoryCondition}</Badge>}
        </div>

        {ultimoInv?.contadoEm && (
          <dl className="grid grid-cols-2 gap-x-6 gap-y-3 border-b px-4 py-3 text-sm sm:grid-cols-4">
            {[
              ["Sessão", ultimoInv.sessao],
              ["Conferido por", ultimoInv.contadoPor ?? "—"],
              ["Situação encontrada", ultimoInv.condicao ? (COND[ultimoInv.condicao] ?? ultimoInv.condicao) : "—"],
              ["Coordenadas", ultimoInv.geoLat && ultimoInv.geoLng ? `${ultimoInv.geoLat}, ${ultimoInv.geoLng}` : "—"],
            ].map(([k, v]) => (
              <div key={k as string}>
                <dt className="text-xs uppercase tracking-wide text-muted-foreground">{k}</dt>
                <dd className="mt-0.5">{(v as string) ?? "—"}</dd>
              </div>
            ))}
          </dl>
        )}

        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b bg-muted/50 text-left text-xs uppercase tracking-wide text-muted-foreground">
                <th scope="col" className="px-3 py-2 font-medium">Sessão</th>
                <th scope="col" className="px-3 py-2 font-medium">Resultado</th>
                <th scope="col" className="px-3 py-2 font-medium">Situação</th>
                <th scope="col" className="px-3 py-2 font-medium">Conferido em</th>
                <th scope="col" className="px-3 py-2 font-medium">Por</th>
              </tr>
            </thead>
            <tbody>
              {invHistorico.length === 0 && (
                <tr><td colSpan={5} className="px-3 py-6 text-center text-muted-foreground">
                  Este bem ainda não entrou em nenhuma sessão de inventário.
                </td></tr>
              )}
              {invHistorico.map((h) => (
                <tr key={h.id} className="border-b last:border-0 hover:bg-muted/40">
                  <td className="px-3 py-2">
                    <Link href={`/inventario/${h.sessionId}`} className="hover:underline">{h.sessao}</Link>
                  </td>
                  <td className="px-3 py-2"><Badge color={INV_STATUS[h.status]?.cor}>{INV_STATUS[h.status]?.rotulo ?? h.status}</Badge></td>
                  <td className="px-3 py-2 text-muted-foreground">{h.condicao ? (COND[h.condicao] ?? h.condicao) : "—"}</td>
                  <td className="px-3 py-2 text-xs text-muted-foreground">{h.contadoEm ? formatDateTime(h.contadoEm) : "—"}</td>
                  <td className="px-3 py-2 text-xs text-muted-foreground">{h.contadoPor ?? "—"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>

      {/* Manutenção periódica: vários planos por bem, cada um com o seu tipo. */}
      <PlanosPreventivos
        itemId={a.id}
        planos={planos}
        tipos={tiposManutencao}
        rotulos={rotulosManutencao}
        acaoCriar={createScheduleAction}
        acaoConcluir={completeScheduleAction}
        acaoRemover={deleteScheduleAction}
        podeEditar={daArea && podeEditar}
      />

      {/* Rede (FR-02): como o técnico chega ao equipamento */}
      {veRede && (rede || (daArea && geraRede)) && (
        <Card className="p-4">
          <div className="mb-3 flex flex-wrap items-center gap-2">
            <h2 className="flex items-center gap-2 text-sm font-semibold"><Network size={16} /> Rede</h2>
            {daArea && geraRede && (
              <Button asChild size="sm" variant="outline" className="ml-auto">
                <Link href={`/ativos/${a.id}/rede`}><Pencil size={14} /> {rede ? "Editar perfil de rede" : "Cadastrar perfil de rede"}</Link>
              </Button>
            )}
          </div>
          {rede ? (
            <dl className="grid gap-x-6 gap-y-2 text-sm sm:grid-cols-2">
              <div><dt className="text-xs text-muted-foreground">Plataforma</dt><dd>{nomeDaPlataforma(rede.platform)}</dd></div>
              <div>
                <dt className="text-xs text-muted-foreground">Acesso</dt>
                <dd className="font-mono text-xs">
                  {rede.protocol}://{rede.username ? `${rede.username}@` : ""}{rede.host}{rede.port ? `:${rede.port}` : ""}
                  {rede.serialBaud && rede.protocol === "serial" ? ` · ${rede.serialBaud} bps` : ""}
                  {rede.intermediario && <span className="block text-muted-foreground">via {rede.intermediario}</span>}
                </dd>
              </div>
              <div>
                <dt className="text-xs text-muted-foreground">Credencial no cofre</dt>
                <dd>{rede.credentialRef ?? "—"}{rede.responsavel ? ` · ${rede.responsavel}` : ""}</dd>
              </div>
              <div>
                <dt className="text-xs text-muted-foreground">Última troca</dt>
                <dd>
                  {rede.credentialRotatedAt ? formatDate(rede.credentialRotatedAt) : "—"}
                  {rede.credentialRef && trocaVencida(rede.credentialRotatedAt) && <Badge color="#d97706" className="ml-2">trocar</Badge>}
                </dd>
              </div>
              {rede.readOnly && <div className="sm:col-span-2"><Badge>só consulta no terminal</Badge></div>}
            </dl>
          ) : (
            <p className="text-sm text-muted-foreground">Sem perfil de rede. Cadastre se este bem é um equipamento gerenciável (switch, roteador, firewall, servidor).</p>
          )}
        </Card>
      )}

      {/* Histórico / Auditoria do ativo */}
      <Card className="p-4">
        <h2 className="mb-3 text-sm font-semibold">Histórico (auditoria deste ativo)</h2>
        {history === null ? (
          <p role="status" className="text-sm text-muted-foreground">
            O histórico não pôde ser carregado agora. Nenhuma alteração se perde: tente de novo em instantes.
          </p>
        ) : (
          <ul className="divide-y text-sm">
            {history.map((h) => (
              <li key={h.id} className="flex items-center gap-3 py-2">
                <Badge color={ACTION_COLORS[h.action] ?? "#6b7280"}>{h.action}</Badge>
                <span className="text-xs text-muted-foreground">{h.changed?.join(", ") ?? "—"}</span>
                <span className="ml-auto text-xs text-muted-foreground">{h.ator ?? "sistema"} · {formatDateTime(h.at)}</span>
              </li>
            ))}
          </ul>
        )}
      </Card>
    </div>
  );
}
