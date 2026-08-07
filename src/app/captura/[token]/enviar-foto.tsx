"use client";
import { useRef, useState } from "react";
import { Camera, CheckCircle2, Loader2, Upload, ChevronRight } from "lucide-react";
import { IconeSigpat } from "@/components/marca";

type Item = { ordem: number; rotulo: string };
type Estado = "aguardando" | "enviando" | "concluido" | "erro";

/**
 * Envio das fotos pelo celular.
 * Com roteiro, percorre um item por vez — "foto do item 1, do item 2…" — para o
 * operador não se perder no meio de um kit grande.
 */
export function EnviarFoto({
  token, rotulo, itens, jaEnviadas,
}: {
  token: string;
  rotulo: string | null;
  itens: Item[];
  jaEnviadas: number[];
}) {
  const temRoteiro = itens.length > 0;
  const [feitas, setFeitas] = useState<number[]>(jaEnviadas);
  const [atual, setAtual] = useState(() => itens.find((i) => !jaEnviadas.includes(i.ordem))?.ordem ?? 0);
  const [estado, setEstado] = useState<Estado>("aguardando");
  const [erro, setErro] = useState<string | null>(null);
  const [previa, setPrevia] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const restantes = temRoteiro ? itens.filter((i) => !feitas.includes(i.ordem)) : [];
  const item = itens.find((i) => i.ordem === atual);

  async function enviar(arquivo: File) {
    setPrevia(URL.createObjectURL(arquivo));
    setEstado("enviando");
    setErro(null);
    try {
      const fd = new FormData();
      fd.set("foto", arquivo);
      if (temRoteiro) fd.set("ordem", String(atual));
      const res = await fetch(`/api/captura/${encodeURIComponent(token)}`, { method: "POST", body: fd });
      const data = await res.json();
      if (!res.ok || data.error) throw new Error(data.error ?? "Falha no envio.");

      const novas = [...new Set([...feitas, atual])];
      setFeitas(novas);
      setPrevia(null);

      const proximo = itens.find((i) => !novas.includes(i.ordem));
      if (!temRoteiro || !proximo) setEstado("concluido");
      else { setAtual(proximo.ordem); setEstado("aguardando"); }
    } catch (e) {
      setErro((e as Error).message);
      setEstado("erro");
    }
  }

  if (estado === "concluido") {
    return (
      <div className="grid min-h-screen place-items-center bg-muted/30 p-6">
        <div className="w-full max-w-sm rounded-lg border bg-card p-6 text-center">
          <CheckCircle2 className="mx-auto mb-3 text-emerald-600" size={36} />
          <h1 className="text-lg font-bold">
            {temRoteiro ? `${feitas.length} foto(s) enviada(s)` : "Foto enviada"}
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Já apareceram no formulário do computador. Pode fechar esta página.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="grid min-h-screen place-items-center bg-muted/30 p-4">
      <div className="w-full max-w-sm rounded-lg border bg-card p-6">
        <div className="mb-4 flex items-center gap-2">
          <IconeSigpat className="h-9 w-9 shrink-0" />
          <div>
            <div className="font-bold leading-tight">Enviar foto</div>
            <div className="text-xs text-muted-foreground">{rotulo ?? "SIGPAT"}</div>
          </div>
        </div>

        {temRoteiro ? (
          <>
            <div className="mb-1 flex items-center justify-between text-xs text-muted-foreground">
              <span>Item {feitas.length + 1} de {itens.length}</span>
              <span>{restantes.length} restante(s)</span>
            </div>
            <div className="mb-4 h-1.5 overflow-hidden rounded-full bg-muted">
              <div className="h-full bg-primary transition-all"
                style={{ width: `${(feitas.length / itens.length) * 100}%` }} />
            </div>
            <p className="mb-4 rounded-md border bg-accent/50 px-3 py-3 text-center">
              <span className="block text-xs uppercase tracking-wide text-muted-foreground">Fotografe agora</span>
              <span className="mt-0.5 block text-lg font-bold">{item?.rotulo}</span>
            </p>
          </>
        ) : (
          rotulo && (
            <p className="mb-4 rounded-md border bg-muted/40 px-3 py-2 text-sm">
              <span className="text-muted-foreground">Referente a:</span> <b>{rotulo}</b>
            </p>
          )
        )}

        {previa && (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={previa} alt="Prévia" className="mb-4 w-full rounded-md border object-cover" />
        )}

        {erro && (
          <p role="alert" className="mb-4 rounded-md border border-destructive/30 bg-destructive/5 px-3 py-2 text-sm text-destructive">
            {erro}
          </p>
        )}

        <input
          ref={inputRef} type="file" accept="image/*" capture="environment" className="hidden"
          onChange={(e) => { const f = e.target.files?.[0]; if (f) enviar(f); e.target.value = ""; }}
        />

        <button
          type="button"
          onClick={() => inputRef.current?.click()}
          disabled={estado === "enviando"}
          className="flex h-14 w-full items-center justify-center gap-2 rounded-md bg-primary text-base font-medium text-primary-foreground disabled:opacity-60"
        >
          {estado === "enviando"
            ? <><Loader2 size={20} className="animate-spin" /> Enviando…</>
            : <><Camera size={22} /> Abrir a câmera</>}
        </button>

        {temRoteiro && restantes.length > 1 && estado !== "enviando" && (
          <button
            type="button"
            onClick={() => {
              const prox = restantes.find((i) => i.ordem !== atual);
              if (prox) setAtual(prox.ordem);
            }}
            className="mt-2 flex w-full items-center justify-center gap-1 rounded-md border px-3 py-2 text-sm text-muted-foreground"
          >
            Pular este item <ChevronRight size={15} />
          </button>
        )}

        {temRoteiro && feitas.length > 0 && (
          <p className="mt-3 text-center text-xs text-emerald-600">
            {feitas.length} foto(s) já enviada(s).
          </p>
        )}

        <p className="mt-3 flex items-center justify-center gap-1.5 text-center text-xs text-muted-foreground">
          <Upload size={13} /> As fotos vão direto para o formulário no computador.
        </p>
      </div>
    </div>
  );
}
