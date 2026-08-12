import Link from "next/link";
import { eq } from "drizzle-orm";
import { ChevronLeft, Printer, Tags } from "lucide-react";
import { db } from "@/db";
import { organizations } from "@/db/schema";
import { requireUserComEscopo } from "@/lib/auth";
import { recorteDaUnidade } from "@/modules/contexto";
import { FORMATOS, MAXIMO, bensParaEtiquetas, formatoValido } from "@/modules/etiquetas";
import { assetFormOptions } from "@/modules/lookups";
import { qrSvg } from "@/lib/labels";
import { Card } from "@/components/ui";
import { FiltroDeUnidade } from "@/components/filtro-unidade";
import { PrintButton } from "@/components/print-button";
import { formatInteiro } from "@/lib/utils";

export const metadata = { title: "Folha de etiquetas" };

type Busca = {
  de?: string; ate?: string; local?: string; cat?: string;
  formato?: string; todas?: string; nome?: string; montar?: string;
};

export default async function EtiquetasPage({ searchParams }: { searchParams: Promise<Busca> }) {
  const sp = await searchParams;
  const { s, escopo: abrangencia } = await requireUserComEscopo();
  const { contexto, soDaUnidade, unidade } = await recorteDaUnidade(s, abrangencia, sp.todas);

  const formato = formatoValido(sp.formato);
  const f = FORMATOS[formato];

  // Meio milheiro de QR é meio megabyte de desenho. Só monta quando a pessoa
  // pede: abrir a tela para escolher o formato não pode custar a folha inteira.
  const montar = sp.montar === "1";

  const [{ etiquetas, excedeu }, [org], opcoes] = await Promise.all([
    montar
      ? bensParaEtiquetas(s.orgId, abrangencia, {
        de: sp.de,
        ate: sp.ate,
        localId: sp.local ? Number(sp.local) : null,
        categoriaId: sp.cat ? Number(sp.cat) : null,
        nome: sp.nome,
      }, unidade)
      : { etiquetas: [], excedeu: false },
    db.select({ nome: organizations.name }).from(organizations).where(eq(organizations.id, s.orgId)),
    assetFormOptions(s.orgId, abrangencia),
  ]);

  const base = process.env.APP_URL ?? "http://localhost:3000";
  // O QR leva à consulta pública do bem: quem escaneia na parede vê a ficha
  // sem precisar entrar no sistema.
  const qrs = await Promise.all(etiquetas.map((e) => qrSvg(`${base}/p/${e.tag}`)));

  const campo = "h-9 w-full rounded-md border bg-background px-2 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring";

  return (
    <div className="flex flex-col gap-4">
      <div className="no-print flex flex-wrap items-end justify-between gap-3">
        <div>
          <Link href="/ativos" className="mb-1 inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground">
            <ChevronLeft size={14} /> Bens móveis
          </Link>
          <h1 className="flex items-center gap-2 text-xl font-bold"><Tags size={20} /> Folha de etiquetas</h1>
          <p className="text-sm text-muted-foreground">
            Imprima em folha adesiva e cole numa passada só. Papel comum descola em área úmida —
            para cozinha, banheiro e área externa, use vinil.
          </p>
        </div>
        {etiquetas.length > 0 && <PrintButton />}
      </div>

      <div className="no-print"><FiltroDeUnidade unidade={contexto.localNome} ativo={soDaUnidade} caminho="/ativos/etiquetas" params={sp as Record<string, string | undefined>} /></div>

      <Card className="no-print p-3">
        <form className="grid grid-cols-2 gap-2 lg:grid-cols-6">
          <input type="hidden" name="montar" value="1" />
          {sp.todas === "1" && <input type="hidden" name="todas" value="1" />}
          <label className="flex flex-col gap-1 text-xs">
            <span className="font-bold">Do tombo</span>
            <input name="de" defaultValue={sp.de ?? ""} placeholder="CS-000001" className={campo} />
          </label>
          <label className="flex flex-col gap-1 text-xs">
            <span className="font-bold">Até o tombo</span>
            <input name="ate" defaultValue={sp.ate ?? ""} placeholder="CS-000500" className={campo} />
          </label>
          <label className="flex flex-col gap-1 text-xs">
            <span className="font-bold">Local</span>
            <select name="local" defaultValue={sp.local ?? ""} className={campo}>
              <option value="">Todos</option>
              {opcoes.locations.map((l) => <option key={l.id} value={l.id}>{l.name}</option>)}
            </select>
          </label>
          <label className="flex flex-col gap-1 text-xs">
            <span className="font-bold">Categoria</span>
            <select name="cat" defaultValue={sp.cat ?? ""} className={campo}>
              <option value="">Todas</option>
              {opcoes.categorias.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
            </select>
          </label>
          <label className="flex flex-col gap-1 text-xs">
            <span className="font-bold">Formato</span>
            <select name="formato" defaultValue={formato} className={campo}>
              {Object.entries(FORMATOS).map(([k, v]) => <option key={k} value={k}>{v.rotulo}</option>)}
            </select>
          </label>
          <div className="flex items-end">
            <button type="submit" className="h-9 w-full rounded-md bg-primary px-3 text-sm font-semibold text-primary-foreground hover:opacity-90">
              Montar folha
            </button>
          </div>
        </form>
      </Card>

      {montar && (
        <p className="no-print text-sm text-muted-foreground">
          <strong className="text-foreground tabular-nums">{formatInteiro(etiquetas.length)}</strong> etiqueta(s) nesta folha
          {excedeu && (
            <> — o filtro trouxe mais de {formatInteiro(MAXIMO)}. <b className="text-foreground">Imprima por faixa de tombo</b>,
              em blocos: acima disso o navegador engasga e a folha sai torta.</>
          )}
        </p>
      )}

      {!montar ? (
        <Card className="no-print p-8 text-center text-sm text-muted-foreground">
          <Printer className="mx-auto mb-2 opacity-40" />
          Escolha a faixa de tombo e o formato da folha e clique em <b className="text-foreground">Montar folha</b>.
          <br />
          Em acervo grande, vá por blocos de algumas centenas — é o tamanho que o navegador
          imprime sem engasgar, e casa com o ritmo de quem está colando.
        </Card>
      ) : etiquetas.length === 0 ? (
        <Card className="no-print p-8 text-center text-sm text-muted-foreground">
          <Printer className="mx-auto mb-2 opacity-40" />
          Nenhum bem com tombamento nesse filtro. Bens sem número não têm etiqueta —
          gere a numeração em <Link href="/ativos/lote" className="text-primary hover:underline">Cadastro em lote</Link>.
        </Card>
      ) : (
        <div
          className="folha-etiquetas"
          style={{ gridTemplateColumns: `repeat(${f.colunas}, 1fr)` }}
        >
          {etiquetas.map((e, i) => (
            <div key={e.id} className="etiqueta" style={{ height: f.altura }}>
              <div className="etiqueta-qr" style={{ width: f.qr, height: f.qr }}
                dangerouslySetInnerHTML={{ __html: qrs[i] }} />
              <div className="etiqueta-texto">
                <div className="etiqueta-org">{org?.nome}</div>
                <div className="etiqueta-tombo">{e.tag}</div>
                <div className="etiqueta-nome">{e.nome}</div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
