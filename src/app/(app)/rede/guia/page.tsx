import Link from "next/link";
import { requireUser } from "@/lib/auth";
import { buscarNoGuia, opcoesDoGuia, type FiltroDoGuia } from "@/modules/guia";
import { nomeDaCategoria, nomeDaPlataformaDoGuia, TIPOS_DO_GUIA } from "@/conteudo/guia/categorias";
import { ROTULO_DO_RISCO } from "@/lib/rede/risco";
import { SeloDoRisco } from "./selo";
import { Alert, Badge, Button, Card } from "@/components/ui";
import { Input, Select } from "@/components/form";
import { BookOpen, CheckCircle2, ChevronLeft, GraduationCap, ListChecks, Network, Search } from "lucide-react";

/**
 * Manual de TI: o guia de consulta (FR-04/05) — comandos de Linux, bancos de
 * dados e equipamentos de rede, com o risco de cada um e a conferência da
 * equipe — e os atalhos para os guias e roteiros (FR-06). A busca roda no servidor
 * (radical, apelidos e erro de digitação), por GET: o link pode ser enviado a
 * um colega.
 */

const POR_PAGINA = 50;

export default async function GuiaDeConsultaPage({
  searchParams,
}: { searchParams: Promise<Record<string, string | undefined>> }) {
  const sp = await searchParams;
  const s = await requireUser();
  const filtro: FiltroDoGuia = {
    q: (sp.q ?? "").slice(0, 200),
    tipo: sp.tipo || undefined,
    plataforma: sp.plataforma || undefined,
    categoria: sp.categoria || undefined,
    risco: sp.risco || undefined,
    situacao: sp.situacao === "conferido" || sp.situacao === "requer" ? sp.situacao : undefined,
    limite: Math.min(Math.max(Number(sp.mais) || POR_PAGINA, POR_PAGINA), 1000),
  };
  const [r, opcoes] = await Promise.all([buscarNoGuia(s.orgId, filtro), opcoesDoGuia(s.orgId)]);
  const temFiltro = Boolean(filtro.q || filtro.tipo || filtro.plataforma || filtro.categoria || filtro.risco || filtro.situacao);
  const maisLink = new URLSearchParams(Object.entries({ ...sp, mais: String((filtro.limite ?? POR_PAGINA) + POR_PAGINA) })
    .filter((e): e is [string, string] => Boolean(e[1])));

  return (
    <div className="flex flex-col gap-4">
      <div>
        <Link href="/rede" className="mb-1 inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground">
          <ChevronLeft size={14} /> Rede
        </Link>
        <div className="flex flex-wrap items-center gap-3">
          <h1 className="flex items-center gap-2 text-xl font-bold"><BookOpen size={20} /> Manual de TI</h1>
          <div className="ml-auto flex flex-wrap gap-2">
            <Button asChild variant="outline"><Link href="/rede/guia/aprender"><GraduationCap size={16} /> Guias</Link></Button>
            <Button asChild variant="outline"><Link href="/rede/guia/roteiros"><ListChecks size={16} /> Roteiros</Link></Button>
            <Button asChild variant="outline"><Link href="/rede/guia/redes"><Network size={16} /> Redes por plataforma</Link></Button>
          </div>
        </div>
        <p className="text-sm text-muted-foreground">
          Busca de comandos: {r.noGuia.toLocaleString("pt-BR")} comandos de Linux, bancos de dados e equipamentos de rede, com o risco de cada um.
          Para aprender um assunto, abra os <b>Guias</b>; para fazer uma tarefa passo a passo, os <b>Roteiros</b>.
          Tudo vem traduzido e marcado “requer conferência” até alguém da equipe testar no equipamento
          ({r.conferidas.toLocaleString("pt-BR")} conferido(s) até agora).
        </p>
      </div>

      <Card className="p-4">
        <form className="grid gap-3 md:grid-cols-6">
          <div className="md:col-span-6">
            <label htmlFor="q" className="sr-only">Buscar</label>
            <div className="flex gap-2">
              <Input id="q" name="q" defaultValue={filtro.q} maxLength={200} autoFocus
                placeholder="O que você quer fazer? Ex.: reiniciar serviço, espaço em disco, porta aberta, backup postgres" />
              <Button type="submit"><Search size={16} /> Buscar</Button>
            </div>
          </div>
          <Select name="tipo" defaultValue={filtro.tipo ?? ""} aria-label="Tipo">
            <option value="">Todos os tipos</option>
            {opcoes.tipos.map(([v, n]) => <option key={v} value={v}>{TIPOS_DO_GUIA[v] ?? v} ({n})</option>)}
          </Select>
          <Select name="plataforma" defaultValue={filtro.plataforma ?? ""} aria-label="Plataforma">
            <option value="">Todas as plataformas</option>
            {opcoes.plataformas.map(([v, n]) => <option key={v} value={v}>{nomeDaPlataformaDoGuia(v)} ({n})</option>)}
          </Select>
          <Select name="categoria" defaultValue={filtro.categoria ?? ""} aria-label="Categoria" className="md:col-span-2">
            <option value="">Todas as categorias</option>
            {opcoes.categorias
              .sort((a, b) => nomeDaCategoria(a[0]).localeCompare(nomeDaCategoria(b[0]), "pt-BR"))
              .map(([v, n]) => <option key={v} value={v}>{nomeDaCategoria(v)} ({n})</option>)}
          </Select>
          <Select name="risco" defaultValue={filtro.risco ?? ""} aria-label="Risco">
            <option value="">Qualquer risco</option>
            {Object.entries(ROTULO_DO_RISCO).map(([v, n]) => <option key={v} value={v}>{n}</option>)}
          </Select>
          <Select name="situacao" defaultValue={filtro.situacao ?? ""} aria-label="Situação">
            <option value="">Conferidos ou não</option>
            <option value="conferido">Conferidos pela equipe</option>
            <option value="requer">Requer conferência</option>
          </Select>
        </form>
      </Card>

      {r.total === 0 ? (
        <Alert tone="info">
          Nada encontrado{filtro.q ? ` para “${filtro.q}”` : ""}. Tente outras palavras — a busca entende
          “reiniciar”, “reiniciando” e “reboot”, apelidos como “postgres” e pequenos erros de digitação.
        </Alert>
      ) : (
        <p className="text-sm text-muted-foreground">
          {r.total.toLocaleString("pt-BR")} resultado(s){temFiltro ? "" : " no guia"}
          {filtro.q ? ", do mais parecido para o menos" : ""}.
        </p>
      )}

      <div className="flex flex-col gap-2">
        {r.linhas.map((l) => (
          <Card key={l.id} className="p-4">
            <div className="flex flex-wrap items-start gap-2">
              <Link href={`/rede/guia/${l.id}`} className="font-medium hover:underline">{l.title}</Link>
              <div className="ml-auto flex flex-wrap gap-1.5">
                <Badge>{nomeDaPlataformaDoGuia(l.platform)}</Badge>
                <SeloDoRisco risco={l.risk} />
                {l.conferencia.conferido
                  ? <Badge color="#16a34a"><CheckCircle2 size={12} /> Conferido</Badge>
                  : <Badge color="#9ca3af">{l.conferencia.mudou ? "Mudou depois da conferência" : "Requer conferência"}</Badge>}
              </div>
            </div>
            <pre className="mt-2 overflow-x-auto whitespace-pre-wrap break-all rounded bg-muted px-3 py-2 font-mono text-sm">{l.command}</pre>
            <p className="mt-2 line-clamp-2 text-sm text-muted-foreground">{l.description}</p>
            <p className="mt-1 text-xs text-muted-foreground">{nomeDaCategoria(l.category)}</p>
          </Card>
        ))}
      </div>

      {r.total > r.linhas.length && (
        <div><Button asChild variant="outline"><Link href={`/rede/guia?${maisLink}`}>Mostrar mais</Link></Button></div>
      )}
    </div>
  );
}
