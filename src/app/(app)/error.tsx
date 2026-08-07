"use client";
import { useEffect } from "react";
import Link from "next/link";
import { Button, Card } from "@/components/ui";
import { AlertTriangle, RotateCcw, House } from "lucide-react";

/**
 * Rede de segurança das telas internas: mantém o usuário dentro do sistema
 * quando uma ação falha, em vez de jogá-lo na tela de erro genérica do Next.
 */
export default function AppError({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => { console.error(error); }, [error]);

  return (
    <div className="grid place-items-center py-10">
      <Card className="w-full max-w-lg p-6">
        <div className="flex items-start gap-3">
          <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-destructive/10 text-destructive">
            <AlertTriangle size={20} aria-hidden />
          </span>
          <div className="min-w-0">
            <h1 className="text-lg font-bold">Não foi possível concluir</h1>
            <p className="mt-1 text-sm text-muted-foreground">
              A operação não foi gravada. Você pode tentar de novo — nada foi alterado pela metade.
            </p>
            {error.message && (
              <p className="mt-3 rounded-md border border-destructive/30 bg-destructive/5 px-3 py-2 text-sm" role="alert">
                {error.message}
              </p>
            )}
            {error.digest && (
              <p className="mt-2 font-mono text-xs text-muted-foreground">Código: {error.digest}</p>
            )}
          </div>
        </div>
        <div className="mt-5 flex flex-wrap gap-2">
          <Button onClick={reset}><RotateCcw size={15} /> Tentar de novo</Button>
          <Button variant="outline" asChild><Link href="/dashboard"><House size={15} /> Ir para o início</Link></Button>
        </div>
      </Card>
    </div>
  );
}
