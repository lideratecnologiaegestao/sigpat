import Link from "next/link";
import { eq } from "drizzle-orm";
import { ChevronLeft, Printer, Tags } from "lucide-react";
import { db } from "@/db";
import { organizations } from "@/db/schema";
import { requireUserComEscopo } from "@/lib/auth";
import { recorteDaUnidade } from "@/modules/contexto";
import { FORMATOS, MAXIMO, bensParaEtiquetas, formatoValido } from "@/modules/etiquetas";
import { lerFaixa, tombosLivresDaFaixa } from "@/modules/assets";
import { getOrgSettings, prefixoDaOrg } from "@/modules/org-settings";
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
  /** `branco` imprime números ainda não usados, para numerar em campo. */
  modo?: string; prefixo?: string; bde?: string; bate?: string; bdigitos?: string;
};

export default async function EtiquetasPage({ searchParams }: { searchParams: Promise<Busca> }) {
  const sp = await searchParams;
  const { s, escopo: abrangencia } = await requireUserComEscopo();
  const { contexto, soDaUnidade, unidade } = await recorteDaUnidade(s, abrangencia, sp.todas);

  const formato = formatoValido(sp.formato);
  const f = FORMATOS[formato];
  const emBranco = sp.modo === "branco";

  // Meio milheiro de QR é meio megabyte de desenho. Só monta quando a pessoa
  // pede: abrir a tela para escolher o formato não pode custar a folha inteira.
  const montar = sp.montar === "1";

  // Bloco em branco: os bens ainda não existem, quem vai criá-los é o cadastro
  // em campo. A folha traz só a numeração, e pula o que já está em uso.
  const leitura = emBranco
    ? lerFaixa({ prefixo: sp.prefixo, inicio: sp.bde, fim: sp.bate, digitos: sp.bdigitos })
    : null;
  const erroDaFaixa = leitura && !leitura.ok ? leitura.erro : null;

  const [resultado, [org], opcoes, settings] = await Promise.all([
    !montar
      ? Promise.resolve({ etiquetas: [] as { id: string | number; tag: string; nome: string | null }[], excedeu: false })
      : emBranco
        ? leitura?.ok
          ? tombosLivresDaFaixa(s.orgId, leitura.faixa, MAXIMO + 1).then((tags) => ({
            etiquetas: tags.slice(0, MAXIMO).map((t) => ({ id: t, tag: t, nome: null })),
            excedeu: tags.length > MAXIMO,
          }))
          : Promise.resolve({ etiquetas: [], excedeu: false })
        : bensParaEtiquetas(s.orgId, abrangencia, {
          de: sp.de,
          ate: sp.ate,
          localId: sp.local ? Number(sp.local) : null,
          categoriaId: sp.cat ? Number(sp.cat) : null,
          nome: sp.nome,
        }, unidade),
    db.select({ nome: organizations.name }).from(organizations).where(eq(organizations.id, s.orgId)),
    assetFormOptions(s.orgId, abrangencia),
    getOrgSettings(s.orgId),
  ]);
  const { etiquetas, excedeu } = resultado;
  const prefixoDaCasa = prefixoDaOrg(settings);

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

      <div className="no-print flex gap-2 border-b">
        {([
          ["", "De bens cadastrados", "Reetiquetar, repor plaqueta que descolou"],
          ["branco", "Bloco em branco", "Numerar em campo: cola a etiqueta e cadastra o bem ali"],
        ] as const).map(([valor, titulo, ajuda]) => {
          const ativo = (sp.modo ?? "") === valor;
          const params = new URLSearchParams();
          if (valor) params.set("modo", valor);
          if (sp.todas === "1") params.set("todas", "1");
          params.set("formato", formato);
          return (
            <Link key={titulo} href={`/ativos/etiquetas?${params}`} title={ajuda}
              className={`-mb-px border-b-2 px-3 py-2 text-sm font-semibold ${ativo ? "border-primary text-foreground" : "border-transparent text-muted-foreground hover:text-foreground"}`}>
              {titulo}
            </Link>
          );
        })}
      </div>

      {!emBranco && (
        <div className="no-print"><FiltroDeUnidade unidade={contexto.localNome} ativo={soDaUnidade} caminho="/ativos/etiquetas" params={sp as Record<string, string | undefined>} /></div>
      )}

      <Card className="no-print p-3">
        {emBranco ? (
          <form className="grid grid-cols-2 gap-2 lg:grid-cols-6">
            <input type="hidden" name="montar" value="1" />
            <input type="hidden" name="modo" value="branco" />
            <label className="flex flex-col gap-1 text-xs">
              <span className="font-bold">Prefixo</span>
              {/* vazio imprime só o número, para quem tomba sem prefixo */}
              <input name="prefixo" defaultValue={sp.prefixo ?? prefixoDaCasa} placeholder="—" className={`${campo} font-mono`} />
            </label>
            <label className="flex flex-col gap-1 text-xs">
              <span className="font-bold">De</span>
              <input name="bde" defaultValue={sp.bde ?? ""} placeholder="1" inputMode="numeric" className={campo} />
            </label>
            <label className="flex flex-col gap-1 text-xs">
              <span className="font-bold">Até</span>
              <input name="bate" defaultValue={sp.bate ?? ""} placeholder="100" inputMode="numeric" className={campo} />
            </label>
            <label className="flex flex-col gap-1 text-xs">
              <span className="font-bold">Dígitos</span>
              <input name="bdigitos" defaultValue={sp.bdigitos ?? String(settings.tombamentoDigitos)} inputMode="numeric" className={campo} />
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
        ) : (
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
        )}
        {emBranco && (
          <p className="mt-2 text-xs text-muted-foreground">
            Sai só a numeração, sem nome de bem — os bens ainda não existem. Cole a etiqueta e
            cadastre o bem ali mesmo em{" "}
            <Link href="/ativos/campo" className="font-semibold text-primary hover:underline">Cadastro em campo</Link>,
            no modo <b className="text-foreground">Estou colando agora</b>, com esta mesma faixa.
            Números já em uso são pulados.
          </p>
        )}
      </Card>

      {erroDaFaixa && <Card className="no-print border-destructive/40 bg-destructive/10 p-3 text-sm font-medium text-destructive">{erroDaFaixa}</Card>}

      {montar && (
        <p className="no-print text-sm text-muted-foreground">
          <strong className="text-foreground tabular-nums">{formatInteiro(etiquetas.length)}</strong> etiqueta(s) nesta folha
          {excedeu && (
            <> — {emBranco ? "a faixa tem" : "o filtro trouxe"} mais de {formatInteiro(MAXIMO)} números livres.{" "}
              <b className="text-foreground">Imprima em blocos menores</b>: acima disso o navegador
              engasga e a folha sai torta.</>
          )}
        </p>
      )}

      {!montar || erroDaFaixa ? (
        <Card className="no-print p-8 text-center text-sm text-muted-foreground">
          <Printer className="mx-auto mb-2 opacity-40" />
          {emBranco
            ? <>Informe o prefixo e a faixa de números e clique em <b className="text-foreground">Montar folha</b>.</>
            : <>Escolha a faixa de tombo e o formato da folha e clique em <b className="text-foreground">Montar folha</b>.</>}
          <br />
          Em acervo grande, vá por blocos de algumas centenas — é o tamanho que o navegador
          imprime sem engasgar, e casa com o ritmo de quem está colando.
        </Card>
      ) : etiquetas.length === 0 ? (
        <Card className="no-print p-8 text-center text-sm text-muted-foreground">
          <Printer className="mx-auto mb-2 opacity-40" />
          {emBranco
            ? <>Todos os números dessa faixa já estão em uso. Escolha um bloco mais adiante.</>
            : <>Nenhum bem com tombamento nesse filtro. Bens sem número não têm etiqueta —
              gere a numeração em <Link href="/ativos/lote" className="text-primary hover:underline">Cadastro em lote</Link>.</>}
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
                {e.nome && <div className="etiqueta-nome">{e.nome}</div>}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
