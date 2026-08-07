"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui";
import { Camera, CameraOff, QrCode, RefreshCw, X, CheckCircle2, Loader2, Upload } from "lucide-react";

type Modo = "escolha" | "camera" | "qr";

/**
 * Captura da foto sem sair do formulário.
 *
 * Ordem de preferência:
 *  1. câmera do próprio aparelho, quando existir;
 *  2. QR Code para o celular fotografar e mandar de volta.
 *
 * Tudo acontece dentro da página: nada é enviado, nenhuma navegação ocorre, e
 * por isso o que já foi digitado no formulário continua lá.
 */
export function PhotoCapture({
  destino, rotulo, nomeArquivo = "fotoData", nomeCaminho = "fotoPath",
}: {
  /** Pasta de destino no servidor, ex.: "loans/12". */
  destino: string;
  /** Texto mostrado no celular para a pessoa saber do que é a foto. */
  rotulo?: string;
  /** Campo oculto que leva a imagem tirada aqui (data URL). */
  nomeArquivo?: string;
  /** Campo oculto que leva o caminho da imagem enviada pelo celular. */
  nomeCaminho?: string;
}) {
  const [modo, setModo] = useState<Modo>("escolha");
  const [temCamera, setTemCamera] = useState<boolean | null>(null);
  const [erro, setErro] = useState<string | null>(null);
  const [previa, setPrevia] = useState<string | null>(null);
  const [dataUrl, setDataUrl] = useState("");
  const [caminho, setCaminho] = useState("");

  const [qr, setQr] = useState<{ svg: string; url: string; token: string } | null>(null);
  const [gerando, setGerando] = useState(false);

  const videoRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);

  // Descobre se existe câmera. enumerateDevices não pede permissão, então serve
  // para decidir o caminho antes de incomodar o usuário com o pedido de acesso.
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
      } catch {
        if (vivo) setTemCamera(false);
      }
    })();
    return () => { vivo = false; };
  }, []);

  const pararCamera = useCallback(() => {
    streamRef.current?.getTracks().forEach((t) => t.stop());
    streamRef.current = null;
  }, []);

  useEffect(() => pararCamera, [pararCamera]);

  async function abrirCamera() {
    setErro(null);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: "environment" } });
      streamRef.current = stream;
      setModo("camera");
      // o elemento só existe depois da troca de modo
      requestAnimationFrame(async () => {
        if (videoRef.current) { videoRef.current.srcObject = stream; await videoRef.current.play().catch(() => {}); }
      });
    } catch (e) {
      const nome = (e as Error)?.name;
      setErro(nome === "NotAllowedError"
        ? "Permissão de câmera negada. Libere o acesso ou use o QR Code."
        : "Não foi possível abrir a câmera. Use o QR Code para fotografar pelo celular.");
      setTemCamera(false);
    }
  }

  function tirarFoto() {
    const v = videoRef.current;
    if (!v || !v.videoWidth) return;
    const canvas = document.createElement("canvas");
    // reduz a maior dimensão para 1600px: qualidade suficiente e envio leve
    const escala = Math.min(1, 1600 / Math.max(v.videoWidth, v.videoHeight));
    canvas.width = Math.round(v.videoWidth * escala);
    canvas.height = Math.round(v.videoHeight * escala);
    canvas.getContext("2d")?.drawImage(v, 0, 0, canvas.width, canvas.height);
    const url = canvas.toDataURL("image/jpeg", 0.85);
    setDataUrl(url);
    setCaminho("");
    setPrevia(url);
    pararCamera();
    setModo("escolha");
  }

  async function gerarQr() {
    setGerando(true);
    setErro(null);
    try {
      const res = await fetch("/api/captura", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ destino, rotulo }),
      });
      const data = await res.json();
      if (!res.ok || data.error) throw new Error(data.error ?? "Não foi possível gerar o código.");
      setQr({ svg: data.qrSvg, url: data.url, token: data.token });
      setModo("qr");
    } catch (e) {
      setErro((e as Error).message);
    } finally {
      setGerando(false);
    }
  }

  // Enquanto o QR está na tela, pergunta ao servidor se a foto chegou.
  // É consulta, não navegação — o formulário permanece intacto.
  useEffect(() => {
    if (modo !== "qr" || !qr) return;
    let parar = false;
    const timer = setInterval(async () => {
      try {
        const res = await fetch(`/api/captura/${encodeURIComponent(qr.token)}`);
        const d = await res.json();
        if (parar) return;
        if (d.expirada) { setErro("O código expirou. Gere um novo."); setQr(null); setModo("escolha"); return; }
        if (d.pronto && d.caminho) {
          setCaminho(d.caminho);
          setDataUrl("");
          setPrevia(`/api/media/${d.caminho}`);
          setQr(null);
          setModo("escolha");
        }
      } catch { /* rede instável: tenta de novo no próximo ciclo */ }
    }, 2500);
    return () => { parar = true; clearInterval(timer); };
  }, [modo, qr]);

  function limpar() {
    setDataUrl(""); setCaminho(""); setPrevia(null); setErro(null);
  }

  return (
    <div className="flex flex-col gap-3 rounded-md border p-3">
      <div className="flex items-center gap-2">
        <Camera size={16} className="text-muted-foreground" aria-hidden />
        <span className="text-sm font-medium">Foto do bem</span>
        {previa && <span className="ml-auto inline-flex items-center gap-1 text-xs text-emerald-600"><CheckCircle2 size={14} /> anexada</span>}
      </div>

      {/* Campos que viajam no envio do formulário */}
      <input type="hidden" name={nomeArquivo} value={dataUrl} />
      <input type="hidden" name={nomeCaminho} value={caminho} />

      {erro && (
        <p role="alert" className="rounded-md border border-destructive/30 bg-destructive/5 px-3 py-2 text-sm text-destructive">
          {erro}
        </p>
      )}

      {previa && (
        <div className="flex items-start gap-3">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={previa} alt="Foto do bem" className="h-28 w-28 rounded-md border object-cover" />
          <Button type="button" variant="outline" size="sm" onClick={limpar}>
            <X size={14} /> Remover
          </Button>
        </div>
      )}

      {modo === "camera" && (
        <div className="flex flex-col gap-2">
          <div className="relative aspect-video overflow-hidden rounded-md bg-black">
            <video ref={videoRef} playsInline muted className="h-full w-full object-cover" />
          </div>
          <div className="flex gap-2">
            <Button type="button" onClick={tirarFoto}><Camera size={16} /> Capturar</Button>
            <Button type="button" variant="outline" onClick={() => { pararCamera(); setModo("escolha"); }}>
              <CameraOff size={16} /> Cancelar
            </Button>
          </div>
        </div>
      )}

      {modo === "qr" && qr && (
        <div className="flex flex-col items-center gap-3 rounded-md border bg-muted/30 p-4">
          <p className="text-center text-sm">
            Aponte a câmera do celular para o código, tire a foto e ela aparece aqui.
          </p>
          <div className="rounded-md bg-white p-3" dangerouslySetInnerHTML={{ __html: qr.svg }} />
          <p className="flex items-center gap-1.5 text-xs text-muted-foreground">
            <Loader2 size={13} className="animate-spin" /> Aguardando a foto do celular…
          </p>
          <p className="break-all text-center text-[11px] text-muted-foreground">{qr.url}</p>
          <Button type="button" variant="ghost" size="sm" onClick={() => { setQr(null); setModo("escolha"); }}>
            Cancelar
          </Button>
        </div>
      )}

      {modo === "escolha" && (
        <div className="flex flex-wrap gap-2">
          {temCamera !== false && (
            <Button type="button" variant="outline" onClick={abrirCamera} disabled={temCamera === null}>
              <Camera size={16} /> {previa ? "Tirar outra foto" : "Usar a câmera deste aparelho"}
            </Button>
          )}
          <Button type="button" variant="outline" onClick={gerarQr} disabled={gerando}>
            {gerando ? <Loader2 size={16} className="animate-spin" /> : <QrCode size={16} />}
            Fotografar pelo celular
          </Button>
          {previa && (
            <Button type="button" variant="ghost" size="sm" onClick={limpar}><RefreshCw size={14} /> Recomeçar</Button>
          )}
        </div>
      )}

      <p className="flex items-start gap-1.5 text-xs text-muted-foreground">
        <Upload size={13} className="mt-0.5 shrink-0" />
        {temCamera === false
          ? "Nenhuma câmera detectada neste computador — use o QR Code para fotografar pelo celular."
          : "A foto fica anexada aqui; o formulário só é enviado quando você confirmar."}
      </p>
    </div>
  );
}
