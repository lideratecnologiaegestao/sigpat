import Link from "next/link";
import { headers } from "next/headers";
import { desc, sql } from "drizzle-orm";
import { ShieldAlert, Eye, Hourglass } from "lucide-react";
import { dbAuditoria } from "@/db/auditoria";
import { estadoDaFila } from "@/db/auditoria/envio";
import { ALARME_FILA_SEGUNDOS } from "@/modules/alarme-auditoria";
import { requireUserComEscopo } from "@/lib/auth";
import { assertCan, can } from "@/lib/rbac";
import {
  trilha, abrangenciaDaTrilha, condicoesDaConsulta, opcoesDeFiltro, registrarConsulta,
  consultasRecentes, comNomes, aCaminho,
  ACOES, ROTULO_ACAO, COR_ACAO, rotuloTabela, type FiltroTrilha,
} from "@/modules/auditoria";
import { Badge, Card } from "@/components/ui";
import { Paginacao } from "@/components/pagination";
import { PAGE_SIZE, offsetFor, pageFrom } from "@/lib/paginate";
import { formatDateTime } from "@/lib/utils";

export const metadata = { title: "Trilha de auditoria" };

type Busca = {
  page?: string; acao?: string; tabela?: string; ator?: string;
  de?: string; ate?: string; registro?: string;
};

const dataDe = (v?: string) => (v ? new Date(`${v}T00:00:00`) : null);
const dataAte = (v?: string) => (v ? new Date(`${v}T23:59:59`) : null);

export default async function AuditoriaPage({ searchParams }: { searchParams: Promise<Busca> }) {
  const sp = await searchParams;
  const { s, escopo: abrangencia } = await requireUserComEscopo();
  // A trilha exige permissão própria: enxergar um bem não dá direito de ver
  // quem mexeu nele, com que IP e a que horas.
  await assertCan(s, "audit:view");

  const page = pageFrom(sp.page);
  const filtro: FiltroTrilha = {
    acao: sp.acao || null,
    tabela: sp.tabela || null,
    atorId: sp.ator ? Number(sp.ator) : null,
    de: dataDe(sp.de),
    ate: dataAte(sp.ate),
    registro: sp.registro || null,
  };

  const h = await headers();
  await registrarConsulta(s, {
    ip: h.get("x-forwarded-for")?.split(",")[0]?.trim() ?? null,
    agente: h.get("user-agent"),
    filtro,
  });

  // A trilha mora no banco de auditoria: o recorte por área vem antes, em ids
  // do banco principal (docs/20, seção 3).
  const ids = await abrangenciaDaTrilha(s.orgId, abrangencia);
  const onde = condicoesDaConsulta(s.orgId, ids, filtro);
  const aud = dbAuditoria();
  const [semNomes, [{ total }], opcoes, podeAdministrar, naFila] = await Promise.all([
    aud.select({
      id: trilha.id, acao: trilha.action, tabela: trilha.tableName, registro: trilha.recordId,
      campos: trilha.changedFields, actorId: trilha.actorId, ip: trilha.actorIp, quando: trilha.occurredAt,
    })
      .from(trilha)
      .where(onde).orderBy(desc(trilha.occurredAt), desc(trilha.id))
      .limit(PAGE_SIZE).offset(offsetFor(page)),
    aud.select({ total: sql<number>`count(*)::int` }).from(trilha).where(onde),
    opcoesDeFiltro(s.orgId, ids),
    can(s, "audit:manage"),
    aCaminho(s.orgId, abrangencia),
  ]);
  const linhas = await comNomes(semNomes);

  const [consultas, fila] = podeAdministrar
    ? await Promise.all([consultasRecentes(s.orgId, 8), estadoDaFila()])
    : [[], null];
  const filaParada = !!fila && fila.atrasoSegundos >= ALARME_FILA_SEGUNDOS;

  const q = (extra: Record<string, string | undefined>) => {
    const p = new URLSearchParams();
    for (const [k, v] of Object.entries({ ...sp, ...extra, page: undefined })) if (v) p.set(k, String(v));
    const t = p.toString();
    return t ? `/auditoria?${t}` : "/auditoria";
  };
  const campo = "h-9 rounded-md border bg-background px-2 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring";

  return (
    <div className="flex flex-col gap-4">
      <div>
        <h1 className="text-xl font-bold">Trilha de auditoria</h1>
        <p className="text-sm text-muted-foreground">
          Journal imutável gravado por gatilho no banco. Quem, o quê, quando e de onde — em tudo.
        </p>
      </div>

      {/* O aviso não é decoração: quem abre esta tela precisa saber que está
          lidando com dado pessoal e que o próprio acesso ficou registrado. */}
      <div className="flex items-start gap-2.5 rounded-lg border border-amber-600/40 bg-amber-500/10 px-3 py-2.5 text-sm">
        <ShieldAlert size={17} className="mt-0.5 shrink-0 text-amber-700 dark:text-amber-400" />
        <p className="text-amber-900 dark:text-amber-200">
          Esta tela contém <strong>dados pessoais</strong>. Documentos, contatos e endereços aparecem
          mascarados, e senhas e segredos nunca são exibidos. Use a trilha apenas para conferência —
          <strong> a sua consulta foi registrada</strong> com data, hora e endereço de origem.
        </p>
      </div>

      <Card className="p-3">
        <form className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-6">
          <label className="flex flex-col gap-1 text-xs">
            <span className="font-bold">Ação</span>
            <select name="acao" defaultValue={sp.acao ?? ""} className={campo}>
              <option value="">Todas</option>
              {ACOES.map((a) => <option key={a} value={a}>{ROTULO_ACAO[a]}</option>)}
            </select>
          </label>
          <label className="flex flex-col gap-1 text-xs">
            <span className="font-bold">Assunto</span>
            <select name="tabela" defaultValue={sp.tabela ?? ""} className={campo}>
              <option value="">Todos</option>
              {opcoes.tabelas.map((t) => <option key={t} value={t}>{rotuloTabela(t)}</option>)}
            </select>
          </label>
          <label className="flex flex-col gap-1 text-xs">
            <span className="font-bold">Quem fez</span>
            <select name="ator" defaultValue={sp.ator ?? ""} className={campo}>
              <option value="">Qualquer um</option>
              {opcoes.atores.map((a) => <option key={a.id} value={a.id}>{a.nome}</option>)}
            </select>
          </label>
          <label className="flex flex-col gap-1 text-xs">
            <span className="font-bold">De</span>
            <input type="date" name="de" defaultValue={sp.de ?? ""} className={campo} />
          </label>
          <label className="flex flex-col gap-1 text-xs">
            <span className="font-bold">Até</span>
            <input type="date" name="ate" defaultValue={sp.ate ?? ""} className={campo} />
          </label>
          <div className="flex items-end gap-2">
            <button type="submit" className="h-9 flex-1 rounded-md bg-primary px-3 text-sm font-semibold text-primary-foreground hover:opacity-90">
              Filtrar
            </button>
            <Link href="/auditoria" className="grid h-9 place-items-center rounded-md border px-3 text-sm font-medium hover:bg-muted">
              Limpar
            </Link>
          </div>
        </form>
      </Card>

      <p className="text-sm text-muted-foreground">
        <strong className="text-foreground tabular-nums">{total}</strong> evento(s) na sua área de atuação.
      </p>

      {/* A trilha chega ao banco de auditoria pela fila, em segundos. Se o
          número não some, o envio parou — e quem confere precisa saber que a
          lista ainda não tem tudo. */}
      {naFila > 0 && (
        <div role="status" className="flex items-center gap-2 rounded-lg border px-3 py-2 text-sm text-muted-foreground">
          <Hourglass size={15} className="shrink-0" />
          <span>
            <strong className="tabular-nums text-foreground">{naFila}</strong>{" "}
            {naFila === 1 ? "alteração a caminho" : "alterações a caminho"} da trilha. Atualize a página em instantes.
          </span>
        </div>
      )}

      {/* Painel do envio (docs/20, seção 4.4), para quem administra a
          auditoria: a fila inteira do sistema, não só a da sua área. */}
      {fila && (fila.itens > 0 || filaParada) && (
        <div
          role={filaParada ? "alert" : "status"}
          className={filaParada
            ? "flex items-center gap-2 rounded-lg border border-red-300 bg-red-50 px-3 py-2 text-sm text-red-800 dark:border-red-900 dark:bg-red-950/40 dark:text-red-200"
            : "flex items-center gap-2 rounded-lg border px-3 py-2 text-xs text-muted-foreground"}
        >
          <ShieldAlert size={15} className="shrink-0" />
          <span>
            Envio da trilha: <strong className="tabular-nums">{fila.itens}</strong> item(ns) na fila do sistema,
            o mais antigo há <strong className="tabular-nums">{fila.atrasoSegundos}</strong> s.
            {filaParada && " O envio parou ou o banco de auditoria está fora: nada se perde, mas a trilha está atrasada. Avise a equipe técnica."}
          </span>
        </div>
      )}

      <Card className="overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b bg-muted/50 text-left text-xs uppercase tracking-wide text-muted-foreground">
                <th scope="col" className="px-3 py-2 font-bold">Ação</th>
                <th scope="col" className="px-3 py-2 font-bold">Assunto</th>
                <th scope="col" className="px-3 py-2 font-bold">Campos alterados</th>
                <th scope="col" className="px-3 py-2 font-bold">Quem fez</th>
                <th scope="col" className="px-3 py-2 font-bold">Origem</th>
                <th scope="col" className="px-3 py-2 font-bold">Quando</th>
                <th scope="col" className="px-3 py-2 font-bold"><span className="sr-only">Detalhe</span></th>
              </tr>
            </thead>
            <tbody>
              {linhas.length === 0 && (
                <tr><td colSpan={7} className="px-3 py-8 text-center text-muted-foreground">
                  Nenhum evento com esses filtros.
                </td></tr>
              )}
              {linhas.map((r) => (
                <tr key={r.id} className="border-b last:border-0 hover:bg-muted/40">
                  <td className="px-3 py-2">
                    <Badge color={COR_ACAO[r.acao] ?? "#6b7280"}>{ROTULO_ACAO[r.acao] ?? r.acao}</Badge>
                  </td>
                  <td className="px-3 py-2">
                    <span className="font-medium">{rotuloTabela(r.tabela)}</span>
                    {r.registro != null && <span className="ml-1 font-mono text-xs text-muted-foreground">#{r.registro}</span>}
                  </td>
                  <td className="max-w-xs truncate px-3 py-2 text-xs text-muted-foreground" title={r.campos?.join(", ") ?? ""}>
                    {r.campos?.join(", ") ?? "—"}
                  </td>
                  <td className="px-3 py-2 font-medium">{r.ator ?? "sistema"}</td>
                  <td className="px-3 py-2 font-mono text-xs text-muted-foreground">{r.ip ?? "—"}</td>
                  <td className="whitespace-nowrap px-3 py-2 text-xs text-muted-foreground">{formatDateTime(r.quando)}</td>
                  <td className="px-3 py-2">
                    <Link href={`/auditoria/${r.id}`} className="text-xs font-semibold text-primary hover:underline">
                      Ver
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>

      <Paginacao base={q({})} page={page} total={total} />

      {podeAdministrar && (
        <Card className="p-4">
          <h2 className="mb-1 flex items-center gap-2 text-sm font-bold"><Eye size={15} /> Quem consultou a trilha</h2>
          <p className="mb-3 text-xs text-muted-foreground">
            A auditoria da auditoria. Visível para quem administra a trilha, porque fiscalizar o
            acesso ao dado pessoal é parte de protegê-lo.
          </p>
          <ul className="divide-y text-sm">
            {consultas.length === 0 && <li className="py-2 text-muted-foreground">Nenhuma consulta registrada ainda.</li>}
            {consultas.map((c) => (
              <li key={c.id} className="flex flex-wrap items-center gap-x-3 py-1.5">
                <span className="font-medium">{c.ator ?? "sistema"}</span>
                <Badge color={COR_ACAO[c.acao]}>{ROTULO_ACAO[c.acao]}</Badge>
                <span className="font-mono text-xs text-muted-foreground">{c.ip ?? "—"}</span>
                <span className="ml-auto text-xs text-muted-foreground">{formatDateTime(c.quando)}</span>
              </li>
            ))}
          </ul>
        </Card>
      )}
    </div>
  );
}
