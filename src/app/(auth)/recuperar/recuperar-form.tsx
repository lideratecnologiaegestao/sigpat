"use client";
import Link from "next/link";
import { useActionState } from "react";
import { pedirRecuperacaoAction, type RecuperarState } from "./actions";
import { Button } from "@/components/ui";
import { Mail, ArrowLeft, CheckCircle2 } from "lucide-react";

const vazio: RecuperarState = {};

export function RecuperarForm() {
  const [state, action, pending] = useActionState(pedirRecuperacaoAction, vazio);

  if (state.ok) {
    return (
      <div className="flex flex-col gap-4">
        <div className="flex items-start gap-3 rounded-md border border-emerald-500/30 bg-emerald-500/5 p-3" role="status">
          <CheckCircle2 size={18} className="mt-0.5 shrink-0 text-emerald-600" aria-hidden />
          <p className="text-sm">
            Se houver uma conta com esse e-mail, o link para criar uma nova senha já foi enviado.
            Confira também a caixa de spam.
          </p>
        </div>
        <Button asChild variant="outline" className="h-11">
          <Link href="/login"><ArrowLeft size={16} /> Voltar para a entrada</Link>
        </Button>
      </div>
    );
  }

  return (
    <form action={action} className="flex flex-col gap-4">
      <label className="flex flex-col gap-1.5 text-sm">
        <span className="font-medium">E-mail cadastrado</span>
        <input name="email" type="email" autoComplete="username" required autoFocus
          className="h-11 w-full rounded-md border bg-background px-3 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring"
          placeholder="voce@suaorganizacao.com" />
      </label>

      {state.error && (
        <p role="alert" className="rounded-md border border-destructive/30 bg-destructive/5 px-3 py-2 text-sm text-destructive">
          {state.error}
        </p>
      )}

      <Button type="submit" className="h-11 text-base" disabled={pending}>
        <Mail size={17} /> {pending ? "Enviando…" : "Enviar link de recuperação"}
      </Button>

      <Link href="/login" className="inline-flex items-center justify-center gap-1 text-sm text-muted-foreground hover:text-foreground">
        <ArrowLeft size={14} /> Voltar
      </Link>
    </form>
  );
}
