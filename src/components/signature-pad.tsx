"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui";
import { Eraser } from "lucide-react";

/** Canvas de assinatura — grava o PNG (data URL) num input oculto `name`. */
export function SignaturePad({ name, label = "Assinatura do responsável" }: { name: string; label?: string }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const drawing = useRef(false);
  const [hasInk, setHasInk] = useState(false);

  const ctxOf = useCallback(() => {
    const c = canvasRef.current!;
    const ctx = c.getContext("2d")!;
    ctx.lineWidth = 2; ctx.lineCap = "round"; ctx.lineJoin = "round"; ctx.strokeStyle = "#111827";
    return ctx;
  }, []);

  useEffect(() => {
    const c = canvasRef.current;
    if (!c) return;
    // dimensiona o buffer conforme o tamanho renderizado
    const rect = c.getBoundingClientRect();
    c.width = rect.width; c.height = rect.height;
  }, []);

  function pos(e: React.PointerEvent) {
    const rect = canvasRef.current!.getBoundingClientRect();
    return { x: e.clientX - rect.left, y: e.clientY - rect.top };
  }
  function start(e: React.PointerEvent) {
    e.preventDefault();
    drawing.current = true;
    const ctx = ctxOf(); const p = pos(e);
    ctx.beginPath(); ctx.moveTo(p.x, p.y);
    canvasRef.current!.setPointerCapture(e.pointerId);
  }
  function move(e: React.PointerEvent) {
    if (!drawing.current) return;
    const ctx = ctxOf(); const p = pos(e);
    ctx.lineTo(p.x, p.y); ctx.stroke();
    if (!hasInk) setHasInk(true);
  }
  function end() {
    if (!drawing.current) return;
    drawing.current = false;
    if (inputRef.current && hasInk) inputRef.current.value = canvasRef.current!.toDataURL("image/png");
  }
  function clear() {
    const c = canvasRef.current!; const ctx = c.getContext("2d")!;
    ctx.clearRect(0, 0, c.width, c.height);
    setHasInk(false);
    if (inputRef.current) inputRef.current.value = "";
  }

  return (
    <div className="flex flex-col gap-1">
      <span className="text-sm font-medium">{label}</span>
      <div className="relative rounded-md border bg-white">
        <canvas
          ref={canvasRef}
          onPointerDown={start} onPointerMove={move} onPointerUp={end} onPointerLeave={end}
          className="h-32 w-full touch-none rounded-md"
          aria-label="Área de assinatura"
        />
        {!hasInk && <span className="pointer-events-none absolute inset-0 grid place-items-center text-xs text-neutral-400">assine aqui</span>}
      </div>
      <div className="flex items-center justify-between">
        <span className="text-xs text-muted-foreground">Assine com o dedo ou mouse.</span>
        <Button type="button" variant="ghost" size="sm" onClick={clear}><Eraser size={14} /> Limpar</Button>
      </div>
      <input ref={inputRef} type="hidden" name={name} />
    </div>
  );
}
