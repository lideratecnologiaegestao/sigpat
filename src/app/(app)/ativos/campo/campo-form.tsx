"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  Camera, CameraOff, Check, Hash, Loader2, MapPin, ScanLine, Trash2, WifiOff, Wifi, RotateCcw,
} from "lucide-react";
import { Badge, Button, Card } from "@/components/ui";
import { cadastrarEmCampoAction, type ResultadoCampo } from "./actions";

type Opcao = { id: number; name: string };
type Modelo = { id: number; name: string; categoryId: number | null };

/** O bloco de tombamento que a sessão está consumindo. */
type Faixa = { prefixo: string; de: string; ate: string; digitos: string };

/**
 * Os dois jeitos de percorrer uma sala — e eles não se misturam.
 *
 * `colado`: as etiquetas já estão nos bens, então o tombo se lê.
 * `colando`: você está numerando agora, com um bloco impresso na mão. Aqui não
 * há o que ler: a etiqueta que vai no bem é a que o sistema acabou de dizer.
 */
type Modo = "colado" | "colando";

/** Um cadastro à espera de rede. Fica no aparelho até o servidor confirmar. */
type NaFila = {
  chave: string;
  tombo: string;
  nome: string;
  serie: string;
  categoryId: string;
  modelId: string;
  valor: string;
  obs: string;
  /** Congelados no momento do cadastro: o destino pode mudar antes do envio. */
  locationId: string;
  departmentId: string;
  /** A foto vai em base64 porque `File` não sobrevive ao localStorage. */
  foto: string | null;
  erro?: string;
};

const extrairTombo = (bruto: string) => {
  const v = bruto.trim();
  const m = v.match(/\/p\/([^/?#]+)/) || v.match(/\/ativos\/([^/?#]+)/);
  if (m) return decodeURIComponent(m[1]);
  try { return decodeURIComponent(new URL(v).pathname.split("/").filter(Boolean).pop() ?? v); }
  catch { return v; }
};

const faixaVazia = (prefixo: string, digitos: number): Faixa =>
  ({ prefixo, de: "", ate: "", digitos: String(digitos) });

/**
 * Cadastro de bens em campo.
 *
 * Feito para uma mão só, de pé, com o celular: lê a etiqueta já colada,
 * descreve o que está na frente, fotografa e vai para o próximo. O foco volta
 * sozinho para a leitura depois de salvar, porque em campo ninguém quer
 * procurar onde clicar entre um bem e outro.
 *
 * Duas escolhas se fazem uma vez e valem para a sessão inteira: **onde** os
 * bens entram (filial e departamento) e **de qual bloco** os números saem. Sem
 * elas, cada item exigiria repetir a mesma informação — o jeito mais garantido
 * de errar depois do quinquagésimo.
 *
 * A fila offline não é enfeite: depósito e salão de igreja costumam não ter
 * sinal, e perder duas horas de cadastro por causa disso é inaceitável.
 */
export function CampoForm({
  categorias, modelos, sugestoes, statusPadrao, locais, departamentos,
  unidade, departamento, localPadraoId, departamentoPadraoId,
  prefixoDaCasa, digitosDaCasa,
}: {
  categorias: Opcao[];
  modelos: Modelo[];
  /** Nomes que a entidade já usa — evita cinco grafias do mesmo bem. */
  sugestoes: string[];
  statusPadrao: number | null;
  locais: Opcao[];
  departamentos: Opcao[];
  unidade: string | null;
  departamento: string | null;
  localPadraoId: number | null;
  departamentoPadraoId: number | null;
  /** Prefixo configurado pela entidade — vazio quando ela tomba só com número. */
  prefixoDaCasa: string;
  digitosDaCasa: number;
}) {
  const [tombo, setTombo] = useState("");
  const [nome, setNome] = useState("");
  const [serie, setSerie] = useState("");
  const [categoryId, setCategoryId] = useState("");
  const [modelId, setModelId] = useState("");
  const [valor, setValor] = useState("");
  const [obs, setObs] = useState("");
  const [foto, setFoto] = useState<string | null>(null);

  // destino da sessão — escolhido uma vez, vale para tudo que for cadastrado
  const [locationId, setLocationId] = useState(localPadraoId ? String(localPadraoId) : "");
  const [departmentId, setDepartmentId] = useState(departamentoPadraoId ? String(departamentoPadraoId) : "");

  // bloco de numeração da sessão
  const [modo, setModo] = useState<Modo>("colado");
  const [faixa, setFaixa] = useState<Faixa>(() => faixaVazia(prefixoDaCasa, digitosDaCasa));
  const [faixaSit, setFaixaSit] = useState<{ livres: number; total: number; proximo: string | null; erro?: string } | null>(null);

  const [salvando, setSalvando] = useState(false);
  const [erro, setErro] = useState<string | null>(null);
  const [feitos, setFeitos] = useState<{ tombo: string; nome: string; id?: number }[]>([]);
  const [fila, setFila] = useState<NaFila[]>([]);
  const [online, setOnline] = useState(true);
  const [lendo, setLendo] = useState(false);
  const [semCamera, setSemCamera] = useState(false);

  const campoTombo = useRef<HTMLInputElement>(null);
  const campoNome = useRef<HTMLInputElement>(null);
  const video = useRef<HTMLVideoElement>(null);
  const CHAVE = "sigpat-campo-fila";
  const CHAVE_SESSAO = "sigpat-campo-sessao";

  // ---------------------------------------------------- fila e sessão salvas
  useEffect(() => {
    try {
      const salvo = localStorage.getItem(CHAVE);
      if (salvo) setFila(JSON.parse(salvo) as NaFila[]);
      const sessao = localStorage.getItem(CHAVE_SESSAO);
      if (sessao) {
        const s = JSON.parse(sessao) as { locationId?: string; departmentId?: string; faixa?: Faixa; modo?: Modo };
        // o trabalho continua de onde parou: a mesma sala, o mesmo bloco
        if (s.locationId) setLocationId(s.locationId);
        if (s.departmentId) setDepartmentId(s.departmentId);
        if (s.faixa) setFaixa(s.faixa);
        if (s.modo) setModo(s.modo);
      }
    } catch { /* aparelho sem armazenamento: segue sem fila */ }
    setOnline(navigator.onLine);
    const on = () => setOnline(true);
    const off = () => setOnline(false);
    window.addEventListener("online", on);
    window.addEventListener("offline", off);
    return () => { window.removeEventListener("online", on); window.removeEventListener("offline", off); };
  }, []);

  useEffect(() => {
    try { localStorage.setItem(CHAVE, JSON.stringify(fila)); } catch { /* sem persistência */ }
  }, [fila]);

  useEffect(() => {
    try { localStorage.setItem(CHAVE_SESSAO, JSON.stringify({ locationId, departmentId, faixa, modo })); }
    catch { /* sem persistência */ }
  }, [locationId, departmentId, faixa, modo]);

  // ------------------------------------------------------------------ faixa
  const conferirFaixa = useCallback(async (f: Faixa, preencher: boolean) => {
    if (!f.de || !f.ate) { setFaixaSit(null); return; }
    try {
      const q = new URLSearchParams({ prefixo: f.prefixo, de: f.de, ate: f.ate, digitos: f.digitos });
      const r = await fetch(`/api/tombos/faixa?${q}`);
      const dados = await r.json();
      if (!r.ok) { setFaixaSit({ livres: 0, total: 0, proximo: null, erro: dados.erro ?? "Faixa inválida." }); return; }
      setFaixaSit(dados);
      if (preencher && dados.proximo) setTombo(dados.proximo);
    } catch {
      // sem rede não dá para saber o que já foi usado; a digitação continua valendo
      setFaixaSit(null);
    }
  }, []);

  useEffect(() => {
    if (modo !== "colando") return;
    // numerando agora, o tombo é sempre o do bloco: não há etiqueta para ler
    if (faixa.de && faixa.ate) void conferirFaixa(faixa, true);
    else { setFaixaSit(null); setTombo(""); }
    // só quando o bloco muda — a cada bem o próximo número já vem da própria ação
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [modo, faixa.prefixo, faixa.de, faixa.ate, faixa.digitos]);

  /** A sessão está consumindo um bloco de numeração? */
  const noBloco = modo === "colando" && Boolean(faixa.de && faixa.ate);

  const limpar = (proximoTombo?: string | null) => {
    // dentro de um bloco, o número seguinte já entra sozinho: é o que permite
    // cadastrar cem bens sem digitar tombo nenhum
    setTombo(proximoTombo ?? "");
    setNome(""); setSerie(""); setValor(""); setObs(""); setFoto(null);
    // categoria e modelo continuam: numa sala inteira de cadeiras, repetir a
    // escolha a cada item seria trabalho inventado

    // o foco volta para o primeiro campo que a pessoa realmente preenche —
    // numerando agora, o tombo já veio pronto e parar nele seria um clique a mais
    if (modo === "colando") campoNome.current?.focus();
    else campoTombo.current?.focus();
  };

  function montarFormData(item: Omit<NaFila, "chave" | "erro">): FormData {
    const fd = new FormData();
    fd.set("tombo", item.tombo);
    fd.set("nome", item.nome);
    fd.set("serie", item.serie);
    fd.set("categoryId", item.categoryId);
    fd.set("modelId", item.modelId);
    fd.set("valor", item.valor);
    fd.set("obs", item.obs);
    fd.set("locationId", item.locationId);
    fd.set("departmentId", item.departmentId);
    if (statusPadrao) fd.set("statusId", String(statusPadrao));
    if (noBloco) {
      fd.set("faixaPrefixo", faixa.prefixo);
      fd.set("faixaDe", faixa.de);
      fd.set("faixaAte", faixa.ate);
      fd.set("faixaDigitos", faixa.digitos);
    }
    if (item.foto) {
      const [cabecalho, dados] = item.foto.split(",");
      const tipo = cabecalho.match(/data:(.*?);/)?.[1] ?? "image/jpeg";
      const bytes = Uint8Array.from(atob(dados), (c) => c.charCodeAt(0));
      fd.set("foto", new File([bytes], `${item.tombo}.jpg`, { type: tipo }));
    }
    return fd;
  }

  /** Sem rede, avança o bloco na mão — o servidor confere de novo no envio. */
  function proximoLocal(usado: string): string | null {
    if (!noBloco) return null;
    const n = Number(usado.replace(/^.*?([0-9]+)$/, "$1"));
    const fim = Number(faixa.ate);
    if (!Number.isFinite(n) || n + 1 > fim) return null;
    const numero = String(n + 1).padStart(Number(faixa.digitos) || 4, "0");
    // faixa sem prefixo sai só com o número — juntar um traço criaria "-000042"
    return faixa.prefixo ? `${faixa.prefixo}-${numero}` : numero;
  }

  async function salvar() {
    const item = {
      tombo: tombo.trim(), nome: nome.trim(), serie, categoryId, modelId, valor, obs, foto,
      locationId, departmentId,
    };
    if (!item.tombo) {
      setErro(modo === "colando"
        ? "Informe a faixa do bloco de etiquetas que você está colando."
        : "Leia ou digite o número da etiqueta.");
      return;
    }
    if (!item.nome) { setErro("Diga o que é o bem."); return; }

    setErro(null);

    const guardar = () => {
      setFila((f) => [...f, { ...item, chave: `${item.tombo}-${Date.now()}` }]);
      setFeitos((d) => [{ tombo: item.tombo, nome: item.nome }, ...d].slice(0, 30));
      limpar(proximoLocal(item.tombo));
    };

    if (!online) { guardar(); return; }

    setSalvando(true);
    try {
      const r: ResultadoCampo = await cadastrarEmCampoAction(montarFormData(item));
      if (r.erro) { setErro(r.erro); return; }
      setFeitos((d) => [{ tombo: item.tombo, nome: item.nome, id: r.id }, ...d].slice(0, 30));
      if (r.restantes != null) setFaixaSit((s) => (s ? { ...s, livres: r.restantes!, proximo: r.proximo ?? null } : s));
      limpar(r.proximo);
    } catch {
      // caiu no meio do envio: guarda para depois em vez de perder
      guardar();
    } finally {
      setSalvando(false);
    }
  }

  async function enviarFila() {
    if (!fila.length) return;
    setSalvando(true);
    const restantes: NaFila[] = [];
    for (const item of fila) {
      try {
        const r = await cadastrarEmCampoAction(montarFormData(item));
        if (r.erro) restantes.push({ ...item, erro: r.erro });
      } catch {
        restantes.push(item);
      }
    }
    setFila(restantes);
    setSalvando(false);
    if (noBloco) void conferirFaixa(faixa, false);
  }

  // --------------------------------------------------------------- câmera
  async function lerEtiqueta() {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const BD = (globalThis as any).BarcodeDetector;
    if (!BD) { setSemCamera(true); return; }
    setLendo(true);
    const detector = new BD({ formats: ["qr_code", "code_128", "ean_13", "data_matrix"] });
    let stream: MediaStream | null = null;
    try {
      stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: "environment" } });
      if (video.current) { video.current.srcObject = stream; await video.current.play(); }
      const achar = async (): Promise<string | null> => {
        for (let i = 0; i < 120 && video.current; i++) {
          try {
            const codes = await detector.detect(video.current);
            if (codes?.length) return extrairTombo(codes[0].rawValue);
          } catch { /* quadro sem leitura */ }
          await new Promise((r) => setTimeout(r, 250));
        }
        return null;
      };
      const lido = await achar();
      if (lido) { setTombo(lido); setErro(null); }
    } catch {
      setSemCamera(true);
    } finally {
      stream?.getTracks().forEach((t) => t.stop());
      setLendo(false);
    }
  }

  function aoEscolherFoto(e: React.ChangeEvent<HTMLInputElement>) {
    const arquivo = e.target.files?.[0];
    if (!arquivo) return;
    const leitor = new FileReader();
    leitor.onload = () => setFoto(String(leitor.result));
    leitor.readAsDataURL(arquivo);
  }

  const campo = "h-11 w-full rounded-md border bg-background px-3 text-base outline-none focus-visible:ring-2 focus-visible:ring-ring";
  const campoMenor = "h-10 w-full rounded-md border bg-background px-2 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring";
  const modelosDaCategoria = categoryId
    ? modelos.filter((m) => String(m.categoryId ?? "") === categoryId)
    : modelos;

  const nomeDoLocal = locais.find((l) => String(l.id) === locationId)?.name ?? unidade;
  const nomeDoDepto = departamentos.find((d) => String(d.id) === departmentId)?.name ?? departamento;

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center gap-2 rounded-md border bg-muted/40 px-3 py-2 text-sm">
        {online ? <Wifi size={15} className="text-emerald-600" /> : <WifiOff size={15} className="text-amber-600" />}
        <span>
          {online ? "Conectado" : "Sem rede — os cadastros ficam guardados no aparelho"}
        </span>
      </div>

      {fila.length > 0 && (
        <Card className="border-amber-600/40 bg-amber-500/10 p-3">
          <p className="text-sm font-medium">
            {fila.length} cadastro(s) esperando envio.
          </p>
          {fila.some((f) => f.erro) && (
            <ul className="mt-1 text-xs text-destructive">
              {fila.filter((f) => f.erro).slice(0, 3).map((f) => <li key={f.chave}>{f.tombo}: {f.erro}</li>)}
            </ul>
          )}
          <div className="mt-2 flex gap-2">
            <Button size="sm" onClick={enviarFila} disabled={!online || salvando}>
              {salvando ? <Loader2 size={14} className="animate-spin" /> : <RotateCcw size={14} />} Enviar agora
            </Button>
            <Button size="sm" variant="ghost" className="text-destructive"
              onClick={() => { if (confirm("Descartar os cadastros que ainda não foram enviados?")) setFila([]); }}>
              <Trash2 size={14} /> Descartar
            </Button>
          </div>
        </Card>
      )}

      <Card className="flex flex-col gap-3 p-4">
        <div className="flex items-center gap-2 text-sm font-bold">
          <MapPin size={15} /> Onde os bens entram
        </div>
        <p className="-mt-1 text-xs text-muted-foreground">
          Escolha uma vez: tudo o que for cadastrado nesta sessão entra aqui.
        </p>
        <div className="grid grid-cols-2 gap-3">
          <label className="flex flex-col gap-1 text-sm">
            <span className="font-bold">Filial / local</span>
            <select value={locationId} onChange={(e) => setLocationId(e.target.value)} className={campoMenor}>
              <option value="">{unidade ? `Unidade do cabeçalho (${unidade})` : "— sem local —"}</option>
              {locais.map((l) => <option key={l.id} value={l.id}>{l.name}</option>)}
            </select>
          </label>
          <label className="flex flex-col gap-1 text-sm">
            <span className="font-bold">Departamento</span>
            <select value={departmentId} onChange={(e) => setDepartmentId(e.target.value)} className={campoMenor}>
              <option value="">{departamento ? `Do cabeçalho (${departamento})` : "— nenhum —"}</option>
              {departamentos.map((d) => <option key={d.id} value={d.id}>{d.name}</option>)}
            </select>
          </label>
        </div>
        <p className="text-xs text-muted-foreground">
          Entra em <b className="text-foreground">{nomeDoLocal ?? "sem local"}</b>
          {nomeDoDepto && <> · {nomeDoDepto}</>}
        </p>
      </Card>

      <Card className="flex flex-col gap-3 p-4">
        <div className="flex items-center gap-2 text-sm font-bold">
          <Hash size={15} /> Como você está trabalhando
        </div>
        <div className="grid gap-2 sm:grid-cols-2">
          {([
            ["colado", "As etiquetas já estão coladas", "Você lê ou digita o tombo de cada bem."],
            ["colando", "Estou colando agora", "Com um bloco de etiquetas na mão. O sistema diz qual colar."],
          ] as const).map(([valor, titulo, ajuda]) => (
            <label key={valor}
              className={`flex cursor-pointer items-start gap-2 rounded-md border p-3 text-sm ${modo === valor ? "border-primary bg-primary/5" : "hover:bg-muted/50"}`}>
              <input type="radio" name="modo" value={valor} checked={modo === valor}
                onChange={() => { setModo(valor); setErro(null); if (valor === "colado") setTombo(""); }}
                className="mt-0.5 h-4 w-4" />
              <span>
                <span className="font-bold">{titulo}</span>
                <span className="mt-0.5 block text-xs text-muted-foreground">{ajuda}</span>
              </span>
            </label>
          ))}
        </div>

        {modo === "colando" && (
        <>
        <p className="text-xs text-muted-foreground">
          Informe a faixa do bloco impresso. O número seguinte entra sozinho a cada bem —
          você não digita nem lê tombo nenhum.
        </p>
        <div className="grid grid-cols-4 gap-2">
          <label className="col-span-2 flex flex-col gap-1 text-xs sm:col-span-1">
            <span className="font-bold">Prefixo</span>
            {/* em branco é faixa só de números — o padrão da entidade já vem
                preenchido, mas ela pode apagar */}
            <input value={faixa.prefixo} onChange={(e) => setFaixa({ ...faixa, prefixo: e.target.value })}
              placeholder="—" className={`${campoMenor} font-mono`} />
          </label>
          <label className="flex flex-col gap-1 text-xs">
            <span className="font-bold">De</span>
            <input value={faixa.de} onChange={(e) => setFaixa({ ...faixa, de: e.target.value })}
              inputMode="numeric" placeholder="1" className={campoMenor} />
          </label>
          <label className="flex flex-col gap-1 text-xs">
            <span className="font-bold">Até</span>
            <input value={faixa.ate} onChange={(e) => setFaixa({ ...faixa, ate: e.target.value })}
              inputMode="numeric" placeholder="100" className={campoMenor} />
          </label>
          <label className="flex flex-col gap-1 text-xs">
            <span className="font-bold">Dígitos</span>
            <input value={faixa.digitos} onChange={(e) => setFaixa({ ...faixa, digitos: e.target.value })}
              inputMode="numeric" className={campoMenor} />
          </label>
        </div>
        {faixaSit?.erro && <p className="text-xs font-medium text-destructive">{faixaSit.erro}</p>}
        {faixaSit && !faixaSit.erro && !faixaSit.proximo && (
          <p className="text-xs font-medium text-amber-700 dark:text-amber-400">
            Este bloco acabou — todos os {faixaSit.total} números já foram usados. Imprima a próxima faixa.
          </p>
        )}
        </>
        )}
      </Card>

      <Card className="flex flex-col gap-3 p-4">
        {modo === "colando" ? (
          /* Numerando agora não há o que ler: a etiqueta que vai no bem é esta,
             e mostrá-la em tamanho de leitura evita colar a plaqueta errada. */
          <div className="flex flex-col gap-1">
            <span className="text-sm font-bold">Cole esta etiqueta no bem</span>
            {noBloco && tombo ? (
              <>
                <div className="rounded-md border-2 border-primary bg-primary/5 px-3 py-3 text-center font-mono text-2xl font-bold tracking-wider">
                  {tombo}
                </div>
                {faixaSit && (
                  <span className="text-xs text-muted-foreground tabular-nums">
                    {faixaSit.livres} de {faixaSit.total} ainda livres neste bloco
                  </span>
                )}
              </>
            ) : (
              <div className="rounded-md border border-dashed px-3 py-3 text-center text-sm text-muted-foreground">
                Informe a faixa do bloco acima para começar.
              </div>
            )}
          </div>
        ) : (
          <>
            <label className="flex flex-col gap-1 text-sm">
              <span className="font-bold">Etiqueta (tombo)</span>
              <div className="flex gap-2">
                <input ref={campoTombo} value={tombo} autoFocus inputMode="text"
                  onChange={(e) => { setTombo(e.target.value); setErro(null); }}
                  placeholder="CS-000123" className={`${campo} font-mono`} />
                <button type="button" onClick={lerEtiqueta} disabled={lendo}
                  className="inline-flex h-11 shrink-0 items-center gap-1.5 rounded-md border px-3 text-sm font-semibold hover:bg-muted">
                  {lendo ? <Loader2 size={16} className="animate-spin" /> : <ScanLine size={16} />} Ler
                </button>
              </div>
            </label>

            {lendo && (
              <video ref={video} playsInline muted className="w-full rounded-md border bg-black" style={{ maxHeight: 220 }} />
            )}
            {semCamera && (
              <p className="flex items-center gap-1.5 text-xs text-muted-foreground">
                <CameraOff size={13} /> Sem câmera disponível — digite o número da etiqueta.
              </p>
            )}
          </>
        )}

        <label className="flex flex-col gap-1 text-sm">
          <span className="font-bold">O que é</span>
          <input ref={campoNome} value={nome} onChange={(e) => setNome(e.target.value)}
            placeholder="Cadeira estofada" className={campo} list="modelos-conhecidos" />
          <datalist id="modelos-conhecidos">
            {sugestoes.map((n) => <option key={n} value={n} />)}
          </datalist>
        </label>

        {/* entidade que inventaria pela primeira vez não tem catálogo de
            modelos — sem eles, o campo só ocuparia espaço na tela do celular */}
        <div className={modelos.length ? "grid grid-cols-2 gap-3" : ""}>
          <label className="flex flex-col gap-1 text-sm">
            <span className="font-bold">Categoria</span>
            <select value={categoryId} onChange={(e) => { setCategoryId(e.target.value); setModelId(""); }} className={campo}>
              <option value="">—</option>
              {categorias.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
            </select>
          </label>
          {modelos.length > 0 && (
            <label className="flex flex-col gap-1 text-sm">
              <span className="font-bold">Modelo</span>
              <select value={modelId} onChange={(e) => {
                setModelId(e.target.value);
                const m = modelos.find((x) => String(x.id) === e.target.value);
                if (m && !nome.trim()) setNome(m.name);
              }} className={campo}>
                <option value="">—</option>
                {modelosDaCategoria.map((m) => <option key={m.id} value={m.id}>{m.name}</option>)}
              </select>
            </label>
          )}
        </div>

        <details className="rounded-md border px-3 py-2">
          <summary className="cursor-pointer text-sm font-semibold">Mais detalhes</summary>
          <div className="mt-3 flex flex-col gap-3">
            <label className="flex flex-col gap-1 text-sm">
              <span className="font-bold">Número de série</span>
              <input value={serie} onChange={(e) => setSerie(e.target.value)} className={campo} />
            </label>
            <label className="flex flex-col gap-1 text-sm">
              <span className="font-bold">Valor (R$)</span>
              <input value={valor} onChange={(e) => setValor(e.target.value)} inputMode="decimal" className={campo} />
            </label>
            <label className="flex flex-col gap-1 text-sm">
              <span className="font-bold">Observações</span>
              <input value={obs} onChange={(e) => setObs(e.target.value)} className={campo} />
            </label>
          </div>
        </details>

        <div className="flex flex-col gap-2">
          <span className="text-sm font-bold">Foto</span>
          {foto ? (
            <div className="flex items-center gap-3">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={foto} alt="Foto do bem" className="h-20 w-20 rounded-md border object-cover" />
              <Button variant="outline" size="sm" onClick={() => setFoto(null)}>Trocar</Button>
            </div>
          ) : (
            <label className="inline-flex w-fit cursor-pointer items-center gap-2 rounded-md border px-3 py-2 text-sm font-semibold hover:bg-muted">
              <Camera size={16} /> Tirar foto
              <input type="file" accept="image/*" capture="environment" onChange={aoEscolherFoto} className="hidden" />
            </label>
          )}
        </div>

        {erro && <p className="rounded-md border border-destructive/30 bg-destructive/10 px-3 py-2 text-sm font-medium text-destructive">{erro}</p>}

        <Button onClick={salvar} disabled={salvando} className="h-12 text-base">
          {salvando ? <Loader2 size={18} className="animate-spin" /> : <Check size={18} />}
          Salvar e ir para o próximo
        </Button>
      </Card>

      {feitos.length > 0 && (
        <Card className="p-4">
          <h2 className="mb-2 text-sm font-bold">
            Cadastrados nesta sessão <Badge color="#16a34a">{feitos.length}</Badge>
          </h2>
          <ul className="divide-y text-sm">
            {feitos.map((d, i) => (
              <li key={`${d.tombo}-${i}`} className="flex items-center gap-2 py-1.5">
                <span className="font-mono text-xs">{d.tombo}</span>
                <span className="min-w-0 flex-1 truncate">{d.nome}</span>
                {d.id
                  ? <Link href={`/ativos/${d.id}`} className="text-xs font-semibold text-primary hover:underline">abrir</Link>
                  : <span className="text-xs text-amber-700 dark:text-amber-400">na fila</span>}
              </li>
            ))}
          </ul>
        </Card>
      )}
    </div>
  );
}
