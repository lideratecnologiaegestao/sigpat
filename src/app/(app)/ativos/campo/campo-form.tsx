"use client";
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  Camera, CameraOff, Check, Loader2, ScanLine, Trash2, WifiOff, Wifi, RotateCcw,
} from "lucide-react";
import { Badge, Button, Card } from "@/components/ui";
import { cadastrarEmCampoAction, type ResultadoCampo } from "./actions";

type Opcao = { id: number; name: string };
type Modelo = { id: number; name: string; categoryId: number | null };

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

/**
 * Cadastro de bens em campo.
 *
 * Feito para uma mão só, de pé, com o celular: lê a etiqueta já colada,
 * descreve o que está na frente, fotografa e vai para o próximo. O foco volta
 * sozinho para a leitura depois de salvar, porque em campo ninguém quer
 * procurar onde clicar entre um bem e outro.
 *
 * A fila offline não é enfeite: depósito e salão de igreja costumam não ter
 * sinal, e perder duas horas de cadastro por causa disso é inaceitável.
 */
export function CampoForm({
  categorias, modelos, sugestoes, statusPadrao, unidade, departamento,
}: {
  categorias: Opcao[];
  modelos: Modelo[];
  /** Nomes que a entidade já usa — evita cinco grafias do mesmo bem. */
  sugestoes: string[];
  statusPadrao: number | null;
  unidade: string | null;
  departamento: string | null;
}) {
  const [tombo, setTombo] = useState("");
  const [nome, setNome] = useState("");
  const [serie, setSerie] = useState("");
  const [categoryId, setCategoryId] = useState("");
  const [modelId, setModelId] = useState("");
  const [valor, setValor] = useState("");
  const [obs, setObs] = useState("");
  const [foto, setFoto] = useState<string | null>(null);

  const [salvando, setSalvando] = useState(false);
  const [erro, setErro] = useState<string | null>(null);
  const [feitos, setFeitos] = useState<{ tombo: string; nome: string; id?: number }[]>([]);
  const [fila, setFila] = useState<NaFila[]>([]);
  const [online, setOnline] = useState(true);
  const [lendo, setLendo] = useState(false);
  const [semCamera, setSemCamera] = useState(false);

  const campoTombo = useRef<HTMLInputElement>(null);
  const video = useRef<HTMLVideoElement>(null);
  const CHAVE = "sigpat-campo-fila";

  // ------------------------------------------------------------------ fila
  useEffect(() => {
    try {
      const salvo = localStorage.getItem(CHAVE);
      if (salvo) setFila(JSON.parse(salvo) as NaFila[]);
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

  const limpar = () => {
    setTombo(""); setNome(""); setSerie(""); setValor(""); setObs(""); setFoto(null);
    // categoria e modelo continuam: numa sala inteira de cadeiras, repetir a
    // escolha a cada item seria trabalho inventado
    campoTombo.current?.focus();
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
    if (statusPadrao) fd.set("statusId", String(statusPadrao));
    if (item.foto) {
      const [cabecalho, dados] = item.foto.split(",");
      const tipo = cabecalho.match(/data:(.*?);/)?.[1] ?? "image/jpeg";
      const bytes = Uint8Array.from(atob(dados), (c) => c.charCodeAt(0));
      fd.set("foto", new File([bytes], `${item.tombo}.jpg`, { type: tipo }));
    }
    return fd;
  }

  async function salvar() {
    const item = { tombo: tombo.trim(), nome: nome.trim(), serie, categoryId, modelId, valor, obs, foto };
    if (!item.tombo) { setErro("Leia ou digite o número da etiqueta."); return; }
    if (!item.nome) { setErro("Diga o que é o bem."); return; }

    setErro(null);

    if (!online) {
      setFila((f) => [...f, { ...item, chave: `${item.tombo}-${Date.now()}` }]);
      setFeitos((d) => [{ tombo: item.tombo, nome: item.nome }, ...d].slice(0, 30));
      limpar();
      return;
    }

    setSalvando(true);
    try {
      const r: ResultadoCampo = await cadastrarEmCampoAction(montarFormData(item));
      if (r.erro) { setErro(r.erro); return; }
      setFeitos((d) => [{ tombo: item.tombo, nome: item.nome, id: r.id }, ...d].slice(0, 30));
      limpar();
    } catch {
      // caiu no meio do envio: guarda para depois em vez de perder
      setFila((f) => [...f, { ...item, chave: `${item.tombo}-${Date.now()}` }]);
      setFeitos((d) => [{ tombo: item.tombo, nome: item.nome }, ...d].slice(0, 30));
      limpar();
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
  const modelosDaCategoria = categoryId
    ? modelos.filter((m) => String(m.categoryId ?? "") === categoryId)
    : modelos;

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center gap-2 rounded-md border bg-muted/40 px-3 py-2 text-sm">
        {online ? <Wifi size={15} className="text-emerald-600" /> : <WifiOff size={15} className="text-amber-600" />}
        <span>
          {online ? "Conectado" : "Sem rede — os cadastros ficam guardados no aparelho"}
        </span>
        <span className="ml-auto text-xs text-muted-foreground">
          Entra em <b className="text-foreground">{unidade ?? "sem unidade"}</b>
          {departamento && <> · {departamento}</>}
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

        <label className="flex flex-col gap-1 text-sm">
          <span className="font-bold">O que é</span>
          <input value={nome} onChange={(e) => setNome(e.target.value)} placeholder="Cadeira estofada"
            className={campo} list="modelos-conhecidos" />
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
