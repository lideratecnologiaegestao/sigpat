import Link from "next/link";
import {
  AlertTriangle, ArrowRight, CalendarDays, Car, ClipboardList, HandCoins, Landmark, Link2,
} from "lucide-react";
import { Card, StatCard, Badge } from "@/components/ui";
import type { Lista } from "@/modules/painel-setores";
import { formatDate, formatBRL, formatInteiro } from "@/lib/utils";
import type { DadosCartao, DefinicaoCartao, Barra } from "@/modules/painel";


function Barras({ dados }: { dados: Barra[] }) {
  const max = Math.max(1, ...dados.map((d) => d.value));
  if (!dados.length) return <p className="text-sm text-muted-foreground">Sem dados ainda.</p>;
  return (
    <div className="flex flex-col gap-2">
      {dados.map((d) => (
        <div key={d.label} className="grid grid-cols-[8rem_1fr_2.5rem] items-center gap-2 text-sm">
          <span className="truncate font-medium text-muted-foreground" title={d.label}>{d.label}</span>
          <span className="h-4 rounded bg-muted">
            <span
              className="block h-full rounded"
              style={{
                width: `${(d.value / max) * 100}%`,
                background: d.color ?? "hsl(var(--primary))",
                minWidth: d.value > 0 ? "3px" : 0,
              }}
            />
          </span>
          <span className="text-right font-semibold tabular-nums">{formatInteiro(d.value)}</span>
        </div>
      ))}
    </div>
  );
}

/** Cartão vazio com uma saída — melhor que um espaço em branco sem explicação. */
function Nada({ texto, href, acao }: { texto: string; href?: string; acao?: string }) {
  return (
    <div className="flex flex-col items-start gap-2 py-2">
      <p className="text-sm text-muted-foreground">{texto}</p>
      {href && acao && (
        <Link href={href} className="inline-flex items-center gap-1 text-sm font-semibold text-primary hover:underline">
          {acao} <ArrowRight size={14} />
        </Link>
      )}
    </div>
  );
}

function Moldura({ def, children, acao }: {
  def: DefinicaoCartao; children: React.ReactNode; acao?: { href: string; texto: string };
}) {
  return (
    <Card className={`p-4 ${def.largura === "cheia" ? "lg:col-span-2" : ""}`}>
      <div className="mb-3 flex items-baseline justify-between gap-2">
        <h2 className="text-sm font-bold">{def.titulo}</h2>
        {acao && (
          <Link href={acao.href} className="shrink-0 text-xs font-semibold text-primary hover:underline">
            {acao.texto}
          </Link>
        )}
      </div>
      {children}
    </Card>
  );
}

/** O formato genérico dos cartões dos setores: alguns números em cima, uma lista curta embaixo. */
function ListaView({ def, dados }: { def: DefinicaoCartao; dados: Lista }) {
  return (
    <Moldura def={def} acao={def.link}>
      {dados.resumo && (
        <div className={`grid grid-cols-2 gap-3 ${dados.itens.length ? "mb-3" : ""}`}>
          {dados.resumo.map((n) => (
            <div key={n.rotulo} className="rounded-md border p-2">
              <p className="text-xs text-muted-foreground">{n.rotulo}</p>
              <p className={`text-lg font-bold tabular-nums ${n.alerta ? "text-destructive" : ""}`}>{n.valor}</p>
              {n.dica && <p className="text-xs text-muted-foreground">{n.dica}</p>}
            </div>
          ))}
        </div>
      )}
      {dados.itens.length === 0 ? (
        dados.vazio ? <Nada texto={dados.vazio} /> : null
      ) : (
        <>
          <ul className="divide-y text-sm">
            {dados.itens.map((i, n) => (
              <li key={`${i.href ?? ""}-${n}`} className="flex items-start gap-2 py-2">
                {i.alerta && <AlertTriangle size={14} className="mt-0.5 shrink-0 text-destructive" aria-label="Atenção" />}
                <span className="min-w-0 flex-1">
                  {i.href
                    ? <Link href={i.href} className="block truncate font-medium hover:underline">{i.titulo}</Link>
                    : <span className="block truncate font-medium">{i.titulo}</span>}
                  {i.detalhe && <span className="block text-xs text-muted-foreground">{i.detalhe}</span>}
                </span>
              </li>
            ))}
          </ul>
          {dados.total > dados.itens.length && (
            <p className="mt-2 text-xs text-muted-foreground">
              e mais {formatInteiro(dados.total - dados.itens.length)}.
            </p>
          )}
        </>
      )}
    </Moldura>
  );
}

export function CartaoView({ def, dados }: { def: DefinicaoCartao; dados: DadosCartao }) {
  switch (dados.tipo) {
    case "lista":
      return <ListaView def={def} dados={dados} />;

    case "resumo":
      return (
        <div className="grid grid-cols-2 gap-4 lg:col-span-2 lg:grid-cols-4">
          <StatCard label="Bens cadastrados" value={formatInteiro(dados.total)} hint="ativos na sua área" />
          <StatCard label="Em uso" value={formatInteiro(dados.emUso)} hint="sob responsabilidade de alguém" />
          <StatCard label="Disponíveis" value={formatInteiro(dados.disponiveis)} hint="prontos para entrega" />
          <StatCard label="Em manutenção" value={formatInteiro(dados.manutencao)} hint="fora de operação" />
        </div>
      );

    case "pendencias":
      return (
        <Moldura def={def} acao={{ href: "/alertas", texto: "Ver todas" }}>
          {dados.total === 0 ? (
            <Nada texto="Nada atrasado, nada no mínimo, nada vencendo. Dia tranquilo." />
          ) : (
            <div className="grid gap-4 sm:grid-cols-2">
              {dados.grupos.map((g) => (
                <div key={g.titulo}>
                  <p className="mb-1.5 flex items-center gap-1.5 text-xs font-bold uppercase tracking-wide text-amber-700 dark:text-amber-400">
                    <AlertTriangle size={13} /> {g.titulo}
                  </p>
                  <ul className="flex flex-col gap-1 text-sm">
                    {g.itens.map((i) => (
                      <li key={i.href}>
                        <Link href={i.href} className="hover:underline">
                          <span className="font-medium">{i.titulo}</span>
                          <span className="block text-xs text-muted-foreground">{i.detalhe}</span>
                        </Link>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          )}
        </Moldura>
      );

    case "meus-emprestimos":
      return (
        <Moldura def={def} acao={{ href: "/emprestimos", texto: "Empréstimos" }}>
          {dados.itens.length === 0 ? (
            <Nada texto="Você não está com nenhum bem no momento." />
          ) : (
            <ul className="divide-y text-sm">
              {dados.itens.map((i) => (
                <li key={i.id} className="flex items-center gap-2 py-2">
                  <HandCoins size={15} className="shrink-0 text-muted-foreground" />
                  <Link href={`/ativos/${i.id}`} className="min-w-0 flex-1 truncate font-medium hover:underline">
                    {i.nome}
                    {i.etiqueta && <span className="ml-1 font-mono text-xs text-muted-foreground">{i.etiqueta}</span>}
                  </Link>
                  {i.ate && (
                    <span className={`shrink-0 text-xs font-semibold ${new Date(i.ate) < new Date() ? "text-destructive" : "text-muted-foreground"}`}>
                      até {formatDate(i.ate)}
                    </span>
                  )}
                </li>
              ))}
            </ul>
          )}
        </Moldura>
      );

    case "valores":
      return (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3 lg:col-span-2">
          <StatCard label="Bens móveis" value={formatBRL(dados.patrimonio)} hint="valor de aquisição" />
          <StatCard label="Bens imóveis" value={formatBRL(dados.imoveis)} hint="venal ou de aquisição" />
          <StatCard label="Manutenção" value={formatBRL(dados.manutencao)} hint="custo acumulado" />
        </div>
      );

    case "barras":
      return (
        <Moldura def={def} acao={def.link ?? (def.chave === "movimentacoes" ? { href: "/movimentacoes", texto: "Ver" } : { href: "/ativos", texto: "Ver bens" })}>
          <Barras dados={dados.dados} />
        </Moldura>
      );

    case "frota":
      return (
        <Moldura def={def} acao={{ href: "/frota", texto: "Ver frota" }}>
          {dados.total === 0 ? (
            <Nada texto="Nenhum veículo cadastrado." href="/frota/novo" acao="Cadastrar veículo" />
          ) : (
            <div className="grid grid-cols-2 gap-3 text-sm">
              <p className="flex items-center gap-2"><Car size={15} className="text-muted-foreground" />
                <span><strong className="text-lg tabular-nums">{dados.total}</strong> veículo(s)</span></p>
              <p className="flex items-center gap-2"><Car size={15} className="text-green-600" />
                <span><strong className="text-lg tabular-nums">{dados.disponiveis}</strong> disponível(is)</span></p>
              <p className="flex items-center gap-2"><ArrowRight size={15} className="text-muted-foreground" />
                <span><strong className="text-lg tabular-nums">{dados.emViagem}</strong> em viagem</span></p>
              <p className="flex items-center gap-2"><ClipboardList size={15} className="text-muted-foreground" />
                <span><strong className="text-lg tabular-nums">{dados.manutencao}</strong> em manutenção</span></p>
              <p className="flex items-center gap-2">
                <AlertTriangle size={15} className={dados.documentosVencidos ? "text-destructive" : "text-muted-foreground"} />
                <span><strong className="text-lg tabular-nums">{dados.documentosVencidos}</strong> doc. vencido(s)</span></p>
            </div>
          )}
        </Moldura>
      );

    case "agenda":
      return (
        <Moldura def={def} acao={{ href: "/agenda", texto: "Agenda" }}>
          {dados.itens.length === 0 ? (
            <Nada texto="Nada reservado por enquanto." href="/agenda/nova" acao="Reservar" />
          ) : (
            <ul className="divide-y text-sm">
              {dados.itens.map((i) => (
                <li key={i.id} className="flex items-center gap-2 py-2">
                  <CalendarDays size={15} className="shrink-0 text-muted-foreground" />
                  <Link href={`/agenda/${i.id}`} className="min-w-0 flex-1 truncate font-medium hover:underline">{i.item}</Link>
                  <span className="shrink-0 text-xs text-muted-foreground">{formatDate(i.inicio)}</span>
                  {i.situacao === "solicitada" && <Badge color="#d97706">a aprovar</Badge>}
                </li>
              ))}
            </ul>
          )}
        </Moldura>
      );

    case "inventario":
      return (
        <Moldura def={def} acao={{ href: "/inventario", texto: "Inventário" }}>
          {dados.itens.length === 0 ? (
            <Nada texto="Nenhuma contagem em andamento." href="/inventario" acao="Abrir sessão" />
          ) : (
            <ul className="flex flex-col gap-2 text-sm">
              {dados.itens.map((i) => {
                const pct = i.total ? Math.min(100, Math.round((i.contados / i.total) * 100)) : 0;
                return (
                  <li key={i.id}>
                    <Link href={`/inventario/${i.id}`} className="font-medium hover:underline">{i.nome}</Link>
                    <span className="ml-2 text-xs text-muted-foreground tabular-nums">{i.contados} de {i.total}</span>
                    <span className="mt-1 block h-2 rounded bg-muted">
                      <span className="block h-full rounded bg-primary" style={{ width: `${pct}%` }} />
                    </span>
                  </li>
                );
              })}
            </ul>
          )}
        </Moldura>
      );

    case "contabil":
      return (
        <Moldura def={def} acao={{ href: "/contabil", texto: "Painel contábil" }}>
          <div className="flex flex-col gap-2 text-sm">
            <p className="flex items-center gap-2">
              <Landmark size={15} className="text-muted-foreground" />
              {dados.competencia
                ? <span>Última competência fechada: <strong>{dados.competencia}</strong></span>
                : <span className="text-muted-foreground">Nenhuma competência fechada ainda.</span>}
            </p>
            <p className="flex items-center gap-2">
              <AlertTriangle size={15} className={dados.pendentes ? "text-amber-600" : "text-muted-foreground"} />
              {dados.pendentes
                ? <span><strong className="tabular-nums">{dados.pendentes}</strong> bem(ns) sem conta ou sem valor de aquisição</span>
                : <span className="text-muted-foreground">Todos os bens têm conta e valor.</span>}
            </p>
          </div>
        </Moldura>
      );

    case "atalhos":
      return (
        <Moldura def={def} acao={{ href: "/dashboard/personalizar", texto: "Editar" }}>
          {dados.itens.length === 0 ? (
            <Nada texto="Nenhum atalho criado." href="/dashboard/personalizar" acao="Criar atalho" />
          ) : (
            <div className="flex flex-wrap gap-2">
              {dados.itens.map((a) => (
                <Link key={a.href + a.rotulo} href={a.href}
                  className="inline-flex items-center gap-1.5 rounded-md border px-3 py-1.5 text-sm font-medium hover:bg-muted">
                  <Link2 size={14} className="text-muted-foreground" /> {a.rotulo}
                </Link>
              ))}
            </div>
          )}
        </Moldura>
      );

    default:
      return null;
  }
}
