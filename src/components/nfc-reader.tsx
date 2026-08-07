"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { Button, Card } from "@/components/ui";
import { Nfc, Radio, Loader2, CheckCircle2, AlertTriangle, PenLine } from "lucide-react";

/* A Web NFC ainda não faz parte das tipagens padrão do TypeScript. */
type LeituraNdef = { serialNumber?: string; message?: { records: { recordType: string; data?: BufferSource }[] } };
type LeitorNdef = {
  scan: (opts?: { signal?: AbortSignal }) => Promise<void>;
  write: (msg: unknown, opts?: { signal?: AbortSignal }) => Promise<void>;
  onreading: ((e: LeituraNdef) => void) | null;
  onreadingerror: (() => void) | null;
};

type Estado = "verificando" | "indisponivel" | "parado" | "lendo" | "erro";
type Item = { type: string; id: number; name: string; tag: string } | null;

/**
 * Leitura de etiquetas NFC / RFID HF pelo próprio celular, via Web NFC.
 *
 * Só existe no Android com Chrome/Edge e exige HTTPS. iPhone não expõe NFC ao
 * navegador, e etiquetas UHF (as de longo alcance) não são alcançáveis por
 * celular nenhum — para essas é preciso um coletor dedicado apontando para /api/scan.
 */
export function NfcReader({
  modo = "consultar",
  /** No modo "preencher": id do input que recebe o código lido. */
  campoDestino,
}: {
  modo?: "consultar" | "preencher";
  campoDestino?: string;
}) {
  const [estado, setEstado] = useState<Estado>("verificando");
  const [motivo, setMotivo] = useState<string | null>(null);
  const [codigo, setCodigo] = useState<string | null>(null);
  const [item, setItem] = useState<Item>(null);
  const [buscando, setBuscando] = useState(false);
  const abortRef = useRef<AbortController | null>(null);

  useEffect(() => {
    if (!("NDEFReader" in globalThis)) {
      setEstado("indisponivel");
      setMotivo(!window.isSecureContext
        ? "A leitura NFC exige uma conexão segura (https)."
        : "Este navegador não expõe o NFC. Funciona no Chrome/Edge para Android.");
      return;
    }
    setEstado("parado");
  }, []);

  useEffect(() => () => abortRef.current?.abort(), []);

  /** Converte o conteúdo lido no código da etiqueta. */
  const extrair = useCallback((e: LeituraNdef): string | null => {
    // 1) texto ou URL gravados na etiqueta têm prioridade: é o dado que nós escrevemos
    for (const r of e.message?.records ?? []) {
      if ((r.recordType === "text" || r.recordType === "url") && r.data) {
        try {
          const d = r.data as ArrayBufferView;
          const bytes = new Uint8Array(d.buffer, d.byteOffset, d.byteLength);
          // No registro NDEF de texto, o primeiro byte guarda o tamanho do codigo
          // de idioma nos 6 bits baixos; o texto comeca logo depois dele.
          const corpo = r.recordType === "text" ? bytes.subarray(1 + (bytes[0] & 0x3f)) : bytes;
          const txt = new TextDecoder().decode(corpo).trim();
          const m = txt.match(/\/p\/([^/?#]+)/) ?? txt.match(/\/ativos\/([^/?#]+)/);
          const valor = m ? decodeURIComponent(m[1]) : txt;
          if (valor) return valor;
        } catch { /* registro ilegível: tenta o próximo */ }
      }
    }
    // 2) sem conteúdo gravado, usa o número de série do chip
    return e.serialNumber ? e.serialNumber.replace(/:/g, "").toUpperCase() : null;
  }, []);

  async function consultar(code: string) {
    setBuscando(true);
    try {
      const res = await fetch("/api/scan", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ code, source: "mobile", purpose: "lookup" }),
      });
      const d = await res.json();
      setItem(d.found ? d.item : null);
    } catch {
      setItem(null);
    } finally {
      setBuscando(false);
    }
  }

  async function iniciar() {
    setMotivo(null); setItem(null); setCodigo(null);
    try {
      const Reader = (globalThis as unknown as { NDEFReader: new () => LeitorNdef }).NDEFReader;
      const leitor = new Reader();
      const ac = new AbortController();
      abortRef.current = ac;

      leitor.onreading = (e) => {
        const code = extrair(e);
        if (!code) { setMotivo("Etiqueta lida, mas sem código reconhecível."); return; }
        setCodigo(code);
        if (navigator.vibrate) navigator.vibrate(80);

        if (modo === "preencher" && campoDestino) {
          const alvo = document.getElementById(campoDestino) as HTMLInputElement | null;
          if (alvo) {
            alvo.value = code;
            alvo.dispatchEvent(new Event("input", { bubbles: true }));
          }
        } else {
          void consultar(code);
        }
      };
      leitor.onreadingerror = () => setMotivo("Não foi possível ler esta etiqueta. Tente aproximar novamente.");

      await leitor.scan({ signal: ac.signal });
      setEstado("lendo");
    } catch (e) {
      const nome = (e as Error)?.name;
      setEstado("erro");
      setMotivo(nome === "NotAllowedError"
        ? "Permissão de NFC negada. Autorize o acesso e tente de novo."
        : nome === "NotSupportedError"
          ? "Este aparelho não tem NFC disponível para o navegador."
          : (e as Error).message || "Falha ao iniciar a leitura.");
    }
  }

  function parar() {
    abortRef.current?.abort();
    abortRef.current = null;
    setEstado("parado");
  }

  return (
    <Card className="p-4">
      <h2 className="mb-1 flex items-center gap-2 text-sm font-semibold">
        <Nfc size={16} /> Ler etiqueta com o celular (NFC)
      </h2>
      <p className="mb-3 text-sm text-muted-foreground">
        {modo === "preencher"
          ? "Aproxime a etiqueta para preencher o código automaticamente."
          : "Aproxime a etiqueta do aparelho para identificar o bem."}
      </p>

      {estado === "indisponivel" && (
        <div className="flex items-start gap-2 rounded-md border bg-muted/40 px-3 py-2 text-sm">
          <AlertTriangle size={16} className="mt-0.5 shrink-0 text-amber-600" aria-hidden />
          <div>
            <p>{motivo}</p>
            <p className="mt-1 text-xs text-muted-foreground">
              Etiquetas <b>UHF</b> (longo alcance) não são lidas por celular em nenhum caso —
              use um coletor apontando para <code className="font-mono">/api/scan</code>.
            </p>
          </div>
        </div>
      )}

      {estado !== "indisponivel" && (
        <div className="flex flex-col gap-3">
          <div className="flex flex-wrap gap-2">
            {estado === "lendo" ? (
              <>
                <span className="inline-flex h-9 items-center gap-2 rounded-md border border-primary bg-accent px-3 text-sm font-medium">
                  <Radio size={16} className="animate-pulse text-primary" /> Aproxime a etiqueta…
                </span>
                <Button type="button" variant="outline" onClick={parar}>Parar</Button>
              </>
            ) : (
              <Button type="button" onClick={iniciar} disabled={estado === "verificando"}>
                <Nfc size={16} /> Iniciar leitura
              </Button>
            )}
          </div>

          {motivo && (
            <p role="alert" className="rounded-md border border-destructive/30 bg-destructive/5 px-3 py-2 text-sm text-destructive">
              {motivo}
            </p>
          )}

          {codigo && (
            <div className="rounded-md border p-3">
              <div className="text-xs uppercase tracking-wide text-muted-foreground">Código lido</div>
              <div className="font-mono text-sm">{codigo}</div>

              {modo === "consultar" && (
                buscando ? (
                  <p className="mt-2 flex items-center gap-1.5 text-sm text-muted-foreground">
                    <Loader2 size={14} className="animate-spin" /> Procurando o bem…
                  </p>
                ) : item ? (
                  <div className="mt-2 flex flex-wrap items-center gap-2">
                    <CheckCircle2 size={16} className="text-emerald-600" aria-hidden />
                    <span className="font-medium">{item.name}</span>
                    <span className="font-mono text-xs text-muted-foreground">{item.tag}</span>
                    <Button asChild size="sm" className="ml-auto"><Link href={`/ativos/${item.id}`}>Abrir ficha</Link></Button>
                    <Button asChild size="sm" variant="outline"><Link href={`/terminal?tag=${encodeURIComponent(item.tag)}`}>Terminal</Link></Button>
                  </div>
                ) : (
                  <p className="mt-2 flex items-start gap-1.5 text-sm text-muted-foreground">
                    <PenLine size={14} className="mt-0.5 shrink-0" />
                    Nenhum bem vinculado a esta etiqueta. Cadastre o vínculo no formulário ao lado usando este código.
                  </p>
                )
              )}
            </div>
          )}
        </div>
      )}
    </Card>
  );
}
