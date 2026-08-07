"use client";
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Button, Card } from "@/components/ui";
import { Camera, CameraOff, Keyboard } from "lucide-react";

function extractTag(raw: string): string {
  const v = raw.trim();
  const m = v.match(/\/p\/([^/?#]+)/) || v.match(/\/ativos\/([^/?#]+)/);
  if (m) return decodeURIComponent(m[1]);
  try { const u = new URL(v); return decodeURIComponent(u.pathname.split("/").filter(Boolean).pop() ?? v); } catch { /* not a url */ }
  return v;
}

export default function ScanPage() {
  const router = useRouter();
  const videoRef = useRef<HTMLVideoElement>(null);
  const [status, setStatus] = useState<"idle" | "running" | "unsupported" | "denied">("idle");
  const [last, setLast] = useState<string>("");

  useEffect(() => {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const BD = (globalThis as any).BarcodeDetector;
    if (!BD) { setStatus("unsupported"); return; }

    let stream: MediaStream | null = null;
    let timer: ReturnType<typeof setInterval> | null = null;
    let stopped = false;
    const detector = new BD({ formats: ["qr_code", "code_128", "ean_13", "data_matrix"] });

    (async () => {
      try {
        stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: "environment" } });
        if (stopped) { stream.getTracks().forEach((t) => t.stop()); return; }
        if (videoRef.current) { videoRef.current.srcObject = stream; await videoRef.current.play(); }
        setStatus("running");
        timer = setInterval(async () => {
          if (!videoRef.current) return;
          try {
            const codes = await detector.detect(videoRef.current);
            if (codes && codes.length) {
              const tag = extractTag(codes[0].rawValue);
              setLast(tag);
              if (timer) clearInterval(timer);
              stream?.getTracks().forEach((t) => t.stop());
              router.push(`/terminal?tag=${encodeURIComponent(tag)}`);
            }
          } catch { /* frame sem leitura */ }
        }, 400);
      } catch {
        setStatus("denied");
      }
    })();

    return () => { stopped = true; if (timer) clearInterval(timer); stream?.getTracks().forEach((t) => t.stop()); };
  }, [router]);

  return (
    <div className="mx-auto flex max-w-lg flex-col gap-4 py-4">
      <div className="text-center">
        <h1 className="text-2xl font-bold">Escanear</h1>
        <p className="text-sm text-muted-foreground">Aponte a câmera para o QR ou código de barras do bem.</p>
      </div>

      {status === "unsupported" && (
        <Card className="flex flex-col items-center gap-3 p-6 text-center">
          <CameraOff className="text-muted-foreground" />
          <p className="text-sm text-muted-foreground">Este navegador não tem leitura de câmera nativa. Use o Terminal para digitar a etiqueta.</p>
          <Button asChild><Link href="/terminal"><Keyboard size={16} /> Ir para o Terminal</Link></Button>
        </Card>
      )}
      {status === "denied" && (
        <Card className="flex flex-col items-center gap-3 p-6 text-center">
          <CameraOff className="text-destructive" />
          <p className="text-sm text-muted-foreground">Não foi possível acessar a câmera. Verifique a permissão.</p>
          <Button asChild variant="outline"><Link href="/terminal"><Keyboard size={16} /> Digitar no Terminal</Link></Button>
        </Card>
      )}
      {(status === "idle" || status === "running") && (
        <Card className="overflow-hidden p-0">
          <div className="relative aspect-square bg-black">
            <video ref={videoRef} playsInline muted className="h-full w-full object-cover" />
            <div className="pointer-events-none absolute inset-8 rounded-xl border-2 border-white/70" />
          </div>
          <div className="flex items-center gap-2 p-3 text-sm text-muted-foreground">
            <Camera size={16} /> {status === "running" ? (last ? `Lido: ${last}` : "Procurando código…") : "Iniciando câmera…"}
          </div>
        </Card>
      )}

      <div className="text-center">
        <Button asChild variant="ghost" size="sm"><Link href="/terminal"><Keyboard size={14} /> Digitar manualmente</Link></Button>
      </div>
    </div>
  );
}
