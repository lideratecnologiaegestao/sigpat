"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import { Button, Card } from "@/components/ui";
import { Wifi, WifiOff, Check, Loader2, Camera, CameraOff, MapPin, ScanLine } from "lucide-react";

type Entry = { tag: string; status: "queued" | "sent" | "error"; msg?: string; lat?: string; lng?: string };

function extractTag(raw: string): string {
  const v = raw.trim();
  const m = v.match(/\/p\/([^/?#]+)/) || v.match(/\/ativos\/([^/?#]+)/);
  if (m) return decodeURIComponent(m[1]);
  try { const u = new URL(v); return decodeURIComponent(u.pathname.split("/").filter(Boolean).pop() ?? v); } catch { return v; }
}

/** Máximo de leituras já enviadas que ficam guardadas só para exibição. */
const HISTORICO_ENVIADAS = 50;

export function OfflineCounter({ sessionId }: { sessionId: number }) {
  const key = `sigpat-inv-${sessionId}`;
  const [online, setOnline] = useState(true);
  const [entries, setEntries] = useState<Entry[]>([]);
  const [input, setInput] = useState("");
  const [geo, setGeo] = useState<{ lat: string; lng: string } | null>(null);
  const [geoErro, setGeoErro] = useState(false);
  const [scanning, setScanning] = useState(false);
  const [cameraSupported, setCameraSupported] = useState(true);
  const [cameraErro, setCameraErro] = useState<string | null>(null);
  const [storageErro, setStorageErro] = useState(false);
  const videoRef = useRef<HTMLVideoElement>(null);
  const syncing = useRef(false);
  const lastScan = useRef<{ tag: string; at: number }>({ tag: "", at: 0 });

  /** Lê a fila do armazenamento sem nunca lançar: um dado corrompido não pode travar a contagem. */
  const lerFila = useCallback((): Entry[] => {
    try {
      const parsed = JSON.parse(localStorage.getItem(key) ?? "[]");
      return Array.isArray(parsed) ? (parsed as Entry[]) : [];
    } catch {
      localStorage.removeItem(key);
      return [];
    }
  }, [key]);

  // fila local + status de rede
  useEffect(() => {
    setOnline(navigator.onLine);
    setEntries(lerFila());
    const on = () => setOnline(true), off = () => setOnline(false);
    window.addEventListener("online", on); window.addEventListener("offline", off);
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    setCameraSupported(!!(globalThis as any).BarcodeDetector);
    return () => { window.removeEventListener("online", on); window.removeEventListener("offline", off); };
  }, [lerFila]);

  // GPS contínuo
  useEffect(() => {
    if (!("geolocation" in navigator)) { setGeoErro(true); return; }
    const id = navigator.geolocation.watchPosition(
      (p) => { setGeo({ lat: p.coords.latitude.toFixed(6), lng: p.coords.longitude.toFixed(6) }); setGeoErro(false); },
      () => setGeoErro(true),
      { enableHighAccuracy: true, maximumAge: 10000, timeout: 10000 },
    );
    return () => navigator.geolocation.clearWatch(id);
  }, []);

  const persist = useCallback((list: Entry[]) => {
    // Nunca descarta pendente; do que já foi sincronizado guarda só as últimas,
    // senão a fila cresce indefinidamente e acaba estourando a cota do navegador.
    const manter = new Set<Entry>([
      ...list.filter((e) => e.status !== "sent"),
      ...list.filter((e) => e.status === "sent").slice(0, HISTORICO_ENVIADAS),
    ]);
    const podada = list.filter((e) => manter.has(e));
    setEntries(podada);
    try { localStorage.setItem(key, JSON.stringify(podada)); setStorageErro(false); }
    catch { setStorageErro(true); }
  }, [key]);

  const sync = useCallback(async () => {
    if (syncing.current || !navigator.onLine) return;
    syncing.current = true;
    try {
      const list = lerFila();
      for (let i = 0; i < list.length; i++) {
        if (list[i].status === "sent") continue;
        try {
          const res = await fetch("/api/inventario/count", {
            method: "POST", headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ sessionId, tag: list[i].tag, lat: list[i].lat, lng: list[i].lng }),
          });
          const data = await res.json();
          list[i] = { ...list[i], status: data.ok ? "sent" : "error", msg: data.ok ? data.name : data.error };
          persist([...list]);
        } catch { list[i] = { ...list[i], status: "error", msg: "sem conexão" }; break; }
      }
    } finally {
      // sem isto, uma falha deixaria a trava ligada e a sincronização morreria até recarregar
      syncing.current = false;
    }
  }, [lerFila, sessionId, persist]);

  useEffect(() => { if (online) sync(); }, [online, sync]);

  const addTag = useCallback((raw: string) => {
    const tag = raw.trim();
    if (!tag) return;
    persist([{ tag, status: "queued", lat: geo?.lat, lng: geo?.lng }, ...lerFila()]);
    if (navigator.vibrate) navigator.vibrate(60);
    if (navigator.onLine) setTimeout(sync, 50);
  }, [geo, lerFila, persist, sync]);

  // Scanner por câmera
  useEffect(() => {
    if (!scanning) return;
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const BD = (globalThis as any).BarcodeDetector;
    if (!BD) { setScanning(false); return; }
    let stream: MediaStream | null = null, timer: ReturnType<typeof setInterval> | null = null, stopped = false;
    const detector = new BD({ formats: ["qr_code", "code_128", "ean_13", "data_matrix"] });
    (async () => {
      try {
        setCameraErro(null);
        stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: "environment" } });
        if (stopped) { stream.getTracks().forEach((t) => t.stop()); return; }
        if (videoRef.current) { videoRef.current.srcObject = stream; await videoRef.current.play(); }
        timer = setInterval(async () => {
          if (!videoRef.current) return;
          try {
            const codes = await detector.detect(videoRef.current);
            if (codes?.length) {
              const tag = extractTag(codes[0].rawValue);
              const now = Date.now();
              if (tag !== lastScan.current.tag || now - lastScan.current.at > 2500) {
                lastScan.current = { tag, at: now };
                addTag(tag);
              }
            }
          } catch { /* frame sem leitura */ }
        }, 500);
      } catch (e) {
        // permissão negada ou site sem HTTPS: sem aviso, o botão parece quebrado
        const nome = (e as Error)?.name;
        setCameraErro(
          nome === "NotAllowedError"
            ? "Permissão de câmera negada. Libere o acesso nas configurações do navegador."
            : !window.isSecureContext
              ? "A câmera exige HTTPS. Acesse o sistema por um endereço seguro (https://)."
              : "Não foi possível acessar a câmera deste aparelho.",
        );
        setScanning(false);
      }
    })();
    return () => { stopped = true; if (timer) clearInterval(timer); stream?.getTracks().forEach((t) => t.stop()); };
  }, [scanning, addTag]);

  const pending = entries.filter((x) => x.status !== "sent").length;

  return (
    <div className="flex flex-col gap-3">
      {/* status */}
      <div className="grid grid-cols-2 gap-2">
        <Card className="flex items-center gap-2 p-3 text-sm">
          {online ? <Wifi size={18} className="text-green-600" /> : <WifiOff size={18} className="text-amber-600" />}
          <span className="text-xs">{online ? "Online" : "Offline (na fila)"}</span>
          {pending > 0 && <span className="ml-auto rounded-full bg-muted px-2 py-0.5 text-xs">{pending}</span>}
        </Card>
        <Card className="flex items-center gap-2 p-3 text-sm">
          <MapPin size={18} className={geo ? "text-green-600" : geoErro ? "text-amber-600" : "text-muted-foreground"} />
          <span className="text-xs">{geo ? `${geo.lat}, ${geo.lng}` : geoErro ? "Sem GPS" : "GPS…"}</span>
        </Card>
      </div>

      {storageErro && (
        <Card className="border-destructive/40 bg-destructive/5 p-3 text-sm text-destructive" role="alert">
          Armazenamento do aparelho cheio — as leituras podem se perder. Sincronize agora e não feche esta página.
        </Card>
      )}
      {geoErro && (
        <p className="text-xs text-muted-foreground">
          Localização indisponível — as contagens serão gravadas sem coordenadas.
        </p>
      )}

      {/* câmera */}
      {scanning ? (
        <Card className="overflow-hidden p-0">
          <div className="relative aspect-square bg-black">
            <video ref={videoRef} playsInline muted className="h-full w-full object-cover" />
            <div className="pointer-events-none absolute inset-10 rounded-2xl border-4 border-white/70" />
          </div>
          <div className="flex items-center gap-2 p-3">
            <span className="text-sm text-muted-foreground">Aponte para o QR / código de barras…</span>
            <Button variant="outline" size="sm" className="ml-auto" onClick={() => setScanning(false)}><CameraOff size={16} /> Parar</Button>
          </div>
        </Card>
      ) : (
        <div className="flex flex-col gap-2">
          <Button className="h-14 text-base" onClick={() => setScanning(true)} disabled={!cameraSupported}>
            <Camera size={22} /> {cameraSupported ? "Escanear com a câmera" : "Câmera indisponível"}
          </Button>
          {cameraErro && (
            <p role="alert" className="rounded-md border border-destructive/30 bg-destructive/5 px-3 py-2 text-sm text-destructive">
              {cameraErro}
            </p>
          )}
          {!cameraSupported && (
            <p className="text-xs text-muted-foreground">
              Este navegador não lê códigos pela câmera. Use o campo abaixo para digitar a etiqueta.
            </p>
          )}
        </div>
      )}

      {/* entrada manual */}
      <Card className="p-3">
        <form onSubmit={(e) => { e.preventDefault(); addTag(input); setInput(""); }} className="flex items-end gap-2">
          <label className="flex flex-1 flex-col gap-1 text-sm">
            <span className="flex items-center gap-1 font-medium"><ScanLine size={14} /> Digitar etiqueta</span>
            <input value={input} onChange={(e) => setInput(e.target.value)} autoComplete="off"
              className="h-12 rounded-md border bg-background px-3 text-lg" placeholder="SIGPAT-0001" />
          </label>
          <Button type="submit" className="h-12">Contar</Button>
        </form>
      </Card>

      {/* lidos */}
      <Card className="overflow-hidden">
        <ul className="divide-y text-sm">
          {entries.length === 0 && <li className="px-4 py-4 text-center text-muted-foreground">Nenhuma leitura ainda.</li>}
          {entries.map((e, i) => (
            <li key={i} className="flex items-center gap-2 px-4 py-2.5">
              <span className="font-mono text-xs">{e.tag}</span>
              {e.lat && <MapPin size={12} className="text-muted-foreground" />}
              {e.status === "sent" && <span className="ml-auto flex items-center gap-1 text-xs text-green-600"><Check size={13} /> {e.msg}</span>}
              {e.status === "queued" && <span className="ml-auto flex items-center gap-1 text-xs text-muted-foreground"><Loader2 size={13} className="animate-spin" /> na fila</span>}
              {e.status === "error" && <span className="ml-auto text-xs text-destructive">{e.msg}</span>}
            </li>
          ))}
        </ul>
      </Card>
    </div>
  );
}
