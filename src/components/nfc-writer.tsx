"use client";
import { useEffect, useState } from "react";
import { Button, Card } from "@/components/ui";
import { Nfc, CheckCircle2, AlertTriangle, Loader2 } from "lucide-react";

type LeitorNdef = { write: (msg: unknown, opts?: { signal?: AbortSignal }) => Promise<void> };
type Estado = "verificando" | "indisponivel" | "parado" | "gravando" | "pronto" | "erro";

/**
 * Grava a etiqueta de patrimônio dentro de uma tag NFC.
 *
 * Sem isso, a leitura só devolve o número de série do chip, que precisa ser
 * vinculado ao bem antes de servir para alguma coisa. Gravando, a etiqueta passa
 * a se identificar sozinha — qualquer celular com NFC abre o bem direto.
 */
export function NfcWriter({ conteudo, rotulo }: { conteudo: string; rotulo?: string }) {
  const [estado, setEstado] = useState<Estado>("verificando");
  const [motivo, setMotivo] = useState<string | null>(null);

  useEffect(() => {
    if (!("NDEFReader" in globalThis)) {
      setEstado("indisponivel");
      setMotivo(!window.isSecureContext
        ? "A gravação NFC exige conexão segura (https)."
        : "Este navegador não expõe o NFC. Funciona no Chrome/Edge para Android.");
      return;
    }
    setEstado("parado");
  }, []);

  async function gravar() {
    setEstado("gravando"); setMotivo(null);
    try {
      const Reader = (globalThis as unknown as { NDEFReader: new () => LeitorNdef }).NDEFReader;
      // grava a etiqueta como texto simples: é o que a leitura procura primeiro
      await new Reader().write({ records: [{ recordType: "text", data: conteudo }] });
      setEstado("pronto");
      if (navigator.vibrate) navigator.vibrate(120);
    } catch (e) {
      const nome = (e as Error)?.name;
      setEstado("erro");
      setMotivo(nome === "NotAllowedError"
        ? "Permissão de NFC negada."
        : nome === "NotReadableError"
          ? "Não consegui gravar. A etiqueta pode estar protegida ou fora de alcance."
          : (e as Error).message || "Falha ao gravar.");
    }
  }

  return (
    <Card className="p-4">
      <h2 className="mb-1 flex items-center gap-2 text-sm font-semibold">
        <Nfc size={16} /> Gravar etiqueta NFC
      </h2>
      <p className="mb-3 text-sm text-muted-foreground">
        Escreve <span className="font-mono">{conteudo}</span> na etiqueta{rotulo ? ` de ${rotulo}` : ""},
        para ela ser reconhecida sem cadastro prévio.
      </p>

      {estado === "indisponivel" ? (
        <div className="flex items-start gap-2 rounded-md border bg-muted/40 px-3 py-2 text-sm">
          <AlertTriangle size={16} className="mt-0.5 shrink-0 text-amber-600" aria-hidden />
          <p>{motivo}</p>
        </div>
      ) : (
        <div className="flex flex-col gap-2">
          <div>
            <Button type="button" onClick={gravar} disabled={estado === "gravando" || estado === "verificando"}>
              {estado === "gravando"
                ? <><Loader2 size={16} className="animate-spin" /> Aproxime a etiqueta…</>
                : <><Nfc size={16} /> Gravar na etiqueta</>}
            </Button>
          </div>
          {estado === "pronto" && (
            <p className="flex items-center gap-1.5 text-sm text-emerald-600">
              <CheckCircle2 size={15} /> Etiqueta gravada.
            </p>
          )}
          {motivo && estado === "erro" && (
            <p role="alert" className="rounded-md border border-destructive/30 bg-destructive/5 px-3 py-2 text-sm text-destructive">
              {motivo}
            </p>
          )}
        </div>
      )}
    </Card>
  );
}
