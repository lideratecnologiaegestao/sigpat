import Link from "next/link";
import { notFound } from "next/navigation";
import { and, eq, asc, isNull } from "drizzle-orm";
import { db } from "@/db";
import { roles, permissions, rolePermissions, locations, departments, companies, categories } from "@/db/schema";
import { requireUser } from "@/lib/auth";
import { Alert, Badge, Button, Card } from "@/components/ui";
import { Field, Select } from "@/components/form";
import { recortesDoGrupo } from "@/modules/escopo";
import { savePermissionsAction, adicionarRecorteAction, removerRecorteAction, restaurarModeloAction } from "../actions";
import { PERFIL_POR_SLUG, diferencaDoModelo } from "@/db/perfis";
import { ChevronLeft, Globe, MapPin, Trash2, Eye } from "lucide-react";

const ACTION_LABEL: Record<string, string> = {
  view: "Ver", create: "Criar", update: "Editar", delete: "Desativar", restore: "Restaurar",
  checkout: "Entregar", checkin: "Devolver", export: "Exportar", audit: "Auditar", manage: "Gerenciar",
  own: "Só as próprias", execute: "Abrir sessão",
};

const RECURSO_LABEL: Record<string, string> = {
  asset: "Bens móveis", vehicle: "Frota — veículos", trip: "Frota — viagens", fine: "Frota — multas",
  real_estate: "Bens imóveis", kit: "Kits",
  license: "Licenças", movement: "Movimentações", location: "Locais", department: "Departamentos",
  category: "Categorias", manufacturer: "Fabricantes", supplier: "Fornecedores",
  asset_model: "Modelos", status: "Rótulos de status", user: "Usuários", role: "Grupos",
  org: "Organização", audit: "Auditoria", report: "Relatórios", contabil: "Contabilidade",
  person: "Pessoas", tag: "Etiquetas", webhook: "Integrações", network: "Rede (TI)",
};

export default async function PapelPermissoesPage({
  params, searchParams,
}: { params: Promise<{ id: string }>; searchParams: Promise<{ ok?: string; erro?: string }> }) {
  const { id } = await params;
  const sp = await searchParams;
  const s = await requireUser();
  const roleId = Number(id);

  const [role] = await db.select().from(roles).where(and(eq(roles.id, roleId), eq(roles.organizationId, s.orgId)));
  if (!role) notFound();

  const daOrg = (t: typeof locations | typeof departments | typeof companies | typeof categories) =>
    and(eq(t.organizationId, s.orgId), isNull(t.deletedAt));

  const [allPerms, current, recortes, locais, deptos, empresas, cats] = await Promise.all([
    db.select().from(permissions).orderBy(asc(permissions.resource), asc(permissions.action)),
    db.select({ pid: rolePermissions.permissionId }).from(rolePermissions)
      .where(and(eq(rolePermissions.roleId, roleId), isNull(rolePermissions.deletedAt))),
    recortesDoGrupo(s.orgId, roleId),
    db.select({ id: locations.id, name: locations.name }).from(locations).where(daOrg(locations)).orderBy(asc(locations.name)),
    db.select({ id: departments.id, name: departments.name }).from(departments).where(daOrg(departments)).orderBy(asc(departments.name)),
    db.select({ id: companies.id, name: companies.name }).from(companies).where(daOrg(companies)).orderBy(asc(companies.name)),
    db.select({ id: categories.id, name: categories.name }).from(categories).where(daOrg(categories)).orderBy(asc(categories.name)),
  ]);
  const checked = new Set(current.map((c) => c.pid));

  // Papel que nasceu de um modelo de perfil (PERF-05): a diferença para o modelo
  const perfil = PERFIL_POR_SLUG.get(role.slug);
  const diferenca = perfil ? await diferencaDoModelo(db, roleId, perfil) : null;
  const rotulo = (k: string) => {
    const [r, a] = k.split(":");
    return `${RECURSO_LABEL[r] ?? r} · ${ACTION_LABEL[a] ?? a}`;
  };
  const igualAoModelo = diferenca && !diferenca.faltam.length && !diferenca.sobram.length && !diferenca.recusas.length;

  // agrupa por recurso
  const byResource = new Map<string, typeof allPerms>();
  for (const p of allPerms) {
    if (!byResource.has(p.resource)) byResource.set(p.resource, []);
    byResource.get(p.resource)!.push(p);
  }

  return (
    <div className="flex flex-col gap-4">
      <div>
        <Link href="/config/papeis" className="mb-1 inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground">
          <ChevronLeft size={14} /> Grupos
        </Link>
        <h1 className="text-xl font-bold">Grupo — {role.name}</h1>
        <p className="text-sm text-muted-foreground">
          O que este grupo pode fazer, e sobre qual parte da organização.
        </p>
      </div>

      {sp.ok && <Alert tone="success">{sp.ok}</Alert>}
      {sp.erro && <Alert>{sp.erro}</Alert>}

      {/* ----------------------------------------------- modelo do perfil */}
      {perfil && diferenca && (
        <Card className="p-4">
          <h2 className="font-semibold">Modelo: {perfil.nome}</h2>
          <p className="mt-0.5 text-sm text-muted-foreground">{perfil.descricao}</p>
          {igualAoModelo ? (
            <p className="mt-2 text-sm">As permissões deste grupo estão iguais às do modelo.</p>
          ) : (
            <form action={restaurarModeloAction} className="mt-3 flex flex-col gap-2 text-sm">
              <input type="hidden" name="roleId" value={roleId} />
              <p>Este grupo foi ajustado e difere do modelo. Restaurar deixa as permissões iguais às do modelo:</p>
              {diferenca.faltam.length > 0 && (
                <p><b>Ganha ({diferenca.faltam.length}):</b> {diferenca.faltam.map(rotulo).join(", ")}</p>
              )}
              {diferenca.sobram.length > 0 && (
                <p><b>Perde ({diferenca.sobram.length}):</b> {diferenca.sobram.map(rotulo).join(", ")}</p>
              )}
              {diferenca.recusas.length > 0 && (
                <p><b>Deixa de recusar ({diferenca.recusas.length}):</b> {diferenca.recusas.map(rotulo).join(", ")}</p>
              )}
              <p className="text-muted-foreground">
                As áreas (recortes) do grupo continuam como estão; só as do modelo são repostas.
                Isso muda o acesso de todos os membros do grupo agora.
              </p>
              <label className="flex items-center gap-2">
                <input type="checkbox" name="confirmar" value="1" required />
                Entendi e quero restaurar o modelo
              </label>
              <div><Button type="submit" variant="outline" size="sm">Restaurar o modelo</Button></div>
            </form>
          )}
        </Card>
      )}

      {/* ---------------------------------------------------- abrangência */}
      <Card className="overflow-hidden">
        <div className="border-b px-4 py-3">
          <h2 className="flex items-center gap-2 font-semibold"><MapPin size={16} /> Onde este grupo atua</h2>
          <p className="mt-0.5 text-sm text-muted-foreground">
            Cada linha é uma área. Dentro da linha as dimensões se somam — filial B <b>e</b> departamento
            Louvor quer dizer “o que é do louvor na filial B”. Entre linhas os alcances se juntam.
            Escolher uma filial inclui os prédios e salas abaixo dela.
          </p>
          <p className="mt-1 text-sm text-muted-foreground">
            Cada linha decide por si se permite alterar: uma área “só leitura” deixa ver, não alterar.
            <b> Somente leitura sem escolher nada</b> quer dizer “enxerga a organização inteira, sem
            alterar”; junte com o <b>setor no vínculo</b> de cada pessoa (tela do usuário) para ela
            alterar só o próprio setor.
          </p>
        </div>

        {recortes.length === 0 ? (
          <div className="flex items-start gap-2 px-4 py-4 text-sm">
            <Globe size={16} className="mt-0.5 shrink-0 text-muted-foreground" />
            <span>
              <b>Sem restrição:</b> quem está neste grupo enxerga a organização inteira.
              Acrescente uma área abaixo para limitá-lo.
            </span>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b bg-muted/50 text-left text-xs uppercase tracking-wide text-muted-foreground">
                  <th scope="col" className="px-3 py-2 font-medium">Filial / local</th>
                  <th scope="col" className="px-3 py-2 font-medium">Departamento</th>
                  <th scope="col" className="px-3 py-2 font-medium">Categoria</th>
                  <th scope="col" className="px-3 py-2 font-medium">Acesso</th>
                  <th scope="col" className="px-3 py-2 font-medium"><span className="sr-only">Remover</span></th>
                </tr>
              </thead>
              <tbody>
                {recortes.map((r) => (
                  <tr key={r.id} className="border-b last:border-0">
                    <td className="px-3 py-2">{r.local ?? <span className="text-muted-foreground">todas</span>}</td>
                    <td className="px-3 py-2">{r.departamento ?? <span className="text-muted-foreground">todos</span>}</td>
                    <td className="px-3 py-2">{r.categoria ?? <span className="text-muted-foreground">todas</span>}</td>
                    <td className="px-3 py-2">
                      {r.somenteLeitura
                        ? <Badge color="#d97706"><Eye size={11} /> só leitura</Badge>
                        : <Badge color="#16a34a">completo</Badge>}
                    </td>
                    <td className="px-3 py-2 text-right">
                      <form action={removerRecorteAction}>
                        <input type="hidden" name="roleId" value={roleId} />
                        <input type="hidden" name="id" value={r.id} />
                        <Button variant="ghost" size="sm" type="submit" className="text-destructive hover:bg-destructive/10">
                          <Trash2 size={14} /> Remover
                        </Button>
                      </form>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        <form action={adicionarRecorteAction} className="flex flex-wrap items-end gap-3 border-t p-4">
          <input type="hidden" name="roleId" value={roleId} />
          <Field label="Filial / local" htmlFor="locationId" hint="Inclui tudo abaixo na hierarquia.">
            <Select id="locationId" name="locationId" defaultValue="" className="min-w-44">
              <option value="">— todas —</option>
              {locais.map((l) => <option key={l.id} value={l.id}>{l.name}</option>)}
            </Select>
          </Field>
          <Field label="Departamento" htmlFor="departmentId" hint="Inclui os subordinados.">
            <Select id="departmentId" name="departmentId" defaultValue="" className="min-w-44">
              <option value="">— todos —</option>
              {deptos.map((d) => <option key={d.id} value={d.id}>{d.name}</option>)}
            </Select>
          </Field>
          <Field label="Categoria" htmlFor="categoryId" hint="Ex.: só instrumentos musicais.">
            <Select id="categoryId" name="categoryId" defaultValue="" className="min-w-44">
              <option value="">— todas —</option>
              {cats.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
            </Select>
          </Field>
          {empresas.length > 1 && (
            <Field label="Empresa" htmlFor="companyId">
              <Select id="companyId" name="companyId" defaultValue="" className="min-w-40">
                <option value="">— todas —</option>
                {empresas.map((e) => <option key={e.id} value={e.id}>{e.name}</option>)}
              </Select>
            </Field>
          )}
          <label className="flex items-center gap-2 pb-2 text-sm">
            <input type="checkbox" name="somenteLeitura" className="h-4 w-4" />
            Somente leitura
          </label>
          <Button type="submit">Acrescentar área</Button>
        </form>
      </Card>

      {/* ---------------------------------------------------- permissões */}
      <form action={savePermissionsAction}>
        <input type="hidden" name="roleId" value={roleId} />
        <Card className="overflow-hidden">
          <div className="border-b px-4 py-3">
            <h2 className="font-semibold">O que este grupo pode fazer</h2>
            <p className="mt-0.5 text-sm text-muted-foreground">
              A permissão diz o tipo de ação; a área acima diz sobre quais registros ela vale.
            </p>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b bg-muted/50 text-left text-xs uppercase tracking-wide text-muted-foreground">
                  <th scope="col" className="px-3 py-2 font-medium">Recurso</th>
                  <th scope="col" className="px-3 py-2 font-medium">Permissões</th>
                </tr>
              </thead>
              <tbody>
                {[...byResource.entries()].map(([resource, perms]) => (
                  <tr key={resource} className="border-b last:border-0 align-top">
                    <td className="px-3 py-2 font-medium">{RECURSO_LABEL[resource] ?? resource}</td>
                    <td className="px-3 py-2">
                      <div className="flex flex-wrap gap-x-4 gap-y-1">
                        {perms.map((p) => (
                          <label key={p.id} className="inline-flex items-center gap-1.5 text-sm">
                            <input type="checkbox" name="perm" value={p.id} defaultChecked={checked.has(p.id)} className="h-4 w-4" />
                            {ACTION_LABEL[p.action] ?? p.action}
                          </label>
                        ))}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
        <div className="mt-4"><Button type="submit">Salvar permissões</Button></div>
      </form>
    </div>
  );
}
