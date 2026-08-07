"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui";
import { Camera, CameraOff, QrCode, Loader2, CheckCircle2, X, Circle } from "lucide-react";

export type ItemFoto = { ordem: number; rotulo: string };
type Foto = { ordem: number; rotulo: string; path?: string; dataUrl?: string };

/**
 * Uma foto para cada item do kit, sem sair do formulário.
 *
 * No computador com webcam, fotografa item a item ali mesmo. Sem câmera, gera um
 * QR Code e o celular percorre o mesmo roteiro — "foto do item 1, do item 2…" —
 * enquanto esta tela vai preenchendo as miniaturas. Nada é enviado até você confirmar.
 */
export function PhotoSequence({
  destino, itens, rotuloBase, nomeCampo = "fotos",
}: {
  destino: string;
  itens: ItemFoto[];
  rotuloBase?: string;
  nomeCampo?: string;
}) {
  const [fotos, setFotos] = useState<Foto[]>([]);
  const [temCamera, setTemCamera] = useState<boolean | null>(null);
  const [capturando, setCapturando] = useState<number | null>(null);
  const [erro, setErro] = useState<string | null>(null);
  const [qr, setQr] = useState<{ svg: string; url: string; token: string } | null>(null);
  const [gerando, setGerando] = useState(false);

  const videoRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);

  useEffect(() => {
    let vivo = true;
    (async () => {
      if (!navigator.mediaDevices?.enumerateDevices || !window.isSecureContext) {
        if (vivo) setTemCamera(false);
        return;
      }
      try {
        const devs = await navigator.mediaDevices.enumerateDevices();
        if (vivo) setTemCamera(devs.some((d) => d.kind === "videoinput"));
      } catch { if (vivo) setTemCamera(false); }
    })();
    return () => { vivo = false; };
  }, []);

  const pararCamera = useCallback(() => {
    streamRef.current?.getTracks().forEach((t) => t.stop());
    streamRef.current = null;
  }, []);
  useEffect(() => pararCamera, [pararCamera]);

  async function abrirCamera(ordem: number) {
    setErro(null);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: "environment" } });
      streamRef.current = stream;
      setCapturando(ordem);
      requestAnimationFrame(async () => {
        if (videoRef.current) { videoRef.current.srcObject = stream; await videoRef.current.play().catch(() => {}); }
      });
    } catch (e) {
      setTemCamera(false);
      setErro((e as Error)?.name === "NotAllowedError"
        ? "Permissão de câmera negada. Use o QR Code para fotografar pelo celular."
        : "Não foi possível abrir a câmera. Use o QR Code.");
    }
  }

  function capturar(ordem: number, rotulo: string) {
    const v = videoRef.current;
    if (!v?.videoWidth) return;
    const canvas = document.createElement("canvas");
    const escala = Math.min(1, 1600 / Math.max(v.videoWidth, v.videoHeight));
    canvas.width = Math.round(v.videoWidth * escala);
    canvas.height = Math.round(v.videoHeight * escala);
    canvas.getContext("2d")?.drawImage(v, 0, 0, canvas.width, canvas.height);
    const dataUrl = canvas.toDataURL("image/jpeg", 0.85);
    setFotos((f) => [...f.filter((x) => x.ordem !== ordem), { ordem, rotulo, dataUrl }].sort((a, b) => a.ordem - b.ordem));
    pararCamera();
    setCapturando(null);
  }

  async function gerarQr() {
    setGerando(true); setErro(null);
    try {
      const res = await fetch("/api/captura", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ destino, rotulo: rotuloBase, itens }),
      });
      const d = await res.json();
      if (!res.ok || d.error) throw new Error(d.error ?? "Não foi possível gerar o código.");
      setQr({ svg: d.qrSvg, url: d.url, token: d.token });
    } catch (e) {
      setErro((e as Error).message);
    } finally { setGerando(false); }
  }

  // Enquanto o QR está aberto, as fotos vão chegando uma a uma.
  useEffect(() => {
    if (!qr) return;
    let parar = false;
    const timer = setInterval(async () => {
      try {
        const res = await fetch(`/api/captura/${encodeURIComponent(qr.token)}`);
        const d = await res.json();
        if (parar) return;
        if (d.expirada) { setErro("O código expirou. Gere um novo."); setQr(null); return; }
        if (Array.isArray(d.fotos) && d.fotos.length) {
          setFotos(d.fotos.map((f: Foto) => ({ ordem: f.ordem, rotulo: f.rotulo, path: f.path })));
          if (d.fotos.length >= itens.length) setQr(null);
        }
      } catch { /* rede instável */ }
    }, 2500);
    return () => { parar = true; clearInterval(timer); };
  }, [qr, itens.length]);

  const foto = (ordem: number) => fotos.find((f) => f.ordem === ordem);
  const feitas = fotos.length;

  return (
    <div className="flex flex-col gap-3 rounded-md border p-3">
      <div className="flex flex-wrap items-center gap-2">
        <Camera size={16} className="text-muted-foreground" aria-hidden />
        <span className="text-sm font-medium">Foto de cada item</span>
        <span className="text-xs text-muted-foreground">{feitas} de {itens.length}</span>
        {feitas >= itens.length && itens.length > 0 && (
          <span className="inline-flex items-center gap-1 text-xs text-emerald-600"><CheckCircle2 size={14} /> completo</span>
        )}
      </div>

      {/* cada foto viaja como um campo próprio, na ordem do item */}
      {fotos.map((f) => (
        <input key={f.ordem} type="hidden" name={nomeCampo}
          value={JSON.stringify({ ordem: f.ordem, rotulo: f.rotulo, path: f.path ?? "", dataUrl: f.dataUrl ?? "" })} />
      ))}

      {erro && (
        <p role="alert" className="rounded-md border border-destructive/30 bg-destructive/5 px-3 py-2 text-sm text-destructive">
          {erro}
        </p>
      )}

      {capturando != null && (
        <div className="flex flex-col gap-2">
          <p className="text-sm font-medium">
            Item {capturando + 1}: {itens[capturando]?.rotulo}
          </p>
          <div className="relative aspect-video overflow-hidden rounded-md bg-black">
            <video ref={videoRef} playsInline muted className="h-full w-full object-cover" />
          </div>
          <div className="flex gap-2">
            <Button type="button" onClick={() => capturar(capturando, itens[capturando]?.rotulo ?? "")}>
              <Camera size={16} /> Capturar
            </Button>
            <Button type="button" variant="outline" onClick={() => { pararCamera(); setCapturando(null); }}>
              <CameraOff size={16} /> Cancelar
            </Button>
          </div>
        </div>
      )}

      {qr && (
        <div className="flex flex-col items-center gap-3 rounded-md border bg-muted/30 p-4">
          <p className="text-center text-sm">
            Aponte o celular para o código. Ele vai pedir a foto de cada item, em ordem.
          </p>
          <div className="rounded-md bg-white p-3" dangerouslySetInnerHTML={{ __html: qr.svg }} />
          <p className="flex items-center gap-1.5 text-xs text-muted-foreground">
            <Loader2 size={13} className="animate-spin" /> Recebidas {feitas} de {itens.length}…
          </p>
          <Button type="button" variant="ghost" size="sm" onClick={() => setQr(null)}>Parar de aguardar</Button>
        </div>
      )}

      {/* Roteiro: uma linha por item, com a miniatura quando já fotografado */}
      <ul className="flex flex-col gap-2">
        {itens.map((it) => {
          const f = foto(it.ordem);
          const src = f?.dataUrl ?? (f?.path ? `/api/media/${f.path}` : null);
          return (
            <li key={it.ordem} className="flex items-center gap-3 rounded-md border p-2">
              <span className="w-6 shrink-0 text-center text-xs text-muted-foreground tabular-nums">{it.ordem + 1}</span>
              {src ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={src} alt={it.rotulo} className="h-12 w-12 shrink-0 rounded object-cover" />
              ) : (
                <span className="grid h-12 w-12 shrink-0 place-items-center rounded border border-dashed text-muted-foreground">
                  <Circle size={16} />
                </span>
              )}
              <span className="min-w-0 flex-1 truncate text-sm">{it.rotulo}</span>
              {f ? (
                <Button type="button" variant="ghost" size="sm"
                  onClick={() => setFotos((x) => x.filter((y) => y.ordem !== it.ordem))}>
                  <X size={14} /> Refazer
                </Button>
              ) : temCamera ? (
                <Button type="button" variant="outline" size="sm" onClick={() => abrirCamera(it.ordem)}>
                  <Camera size={14} /> Fotografar
                </Button>
              ) : (
                <span className="text-xs text-muted-foreground">use o QR</span>
              )}
            </li>
          );
        })}
      </ul>

      <div className="flex flex-wrap gap-2">
        <Button type="button" variant="outline" onClick={gerarQr} disabled={gerando || Boolean(qr)}>
          {gerando ? <Loader2 size={16} className="animate-spin" /> : <QrCode size={16} />}
          Fotografar tudo pelo celular
        </Button>
        {fotos.length > 0 && (
          <Button type="button" variant="ghost" size="sm" onClick={() => setFotos([])}>Limpar fotos</Button>
        )}
      </div>

      <p className="text-xs text-muted-foreground">
        {temCamera === false
          ? "Sem câmera neste computador — use o QR Code para fotografar pelo celular."
          : "As fotos ficam anexadas aqui; o formulário só é enviado quando você confirmar."}
      </p>
    </div>
  );
}
