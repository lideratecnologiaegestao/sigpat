"use client";
import Link from "next/link";
import { useActionState, useState } from "react";
import { redefinirSenhaAction, type RedefinirState } from "../actions";
import { Button } from "@/components/ui";
import { Eye, EyeOff, KeyRound, CheckCircle2, ArrowLeft } from "lucide-react";

const vazio: RedefinirState = {};
const campo = "h-11 w-full rounded-md border bg-background px-3 pr-11 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring";

export function RedefinirForm({ token }: { token: string }) {
  const [state, action, pending] = useActionState(redefinirSenhaAction, vazio);
  const [visivel, setVisivel] = useState(false);
  const [enviado, setEnviado] = useState(false);

  // sem erro depois de um envio = senha trocada
  if (enviado && !pending && !state.error) {
    return (
      <div className="flex flex-col gap-4">
        <div className="flex items-start gap-3 rounded-md border border-emerald-500/30 bg-emerald-500/5 p-3" role="status">
          <CheckCircle2 size={18} className="mt-0.5 shrink-0 text-emerald-600" aria-hidden />
          <p className="text-sm">Senha alterada. Você já pode entrar com a nova senha.</p>
        </div>
        <Button asChild className="h-11"><Link href="/login">Ir para a entrada</Link></Button>
      </div>
    );
  }

  return (
    <form action={action} onSubmit={() => setEnviado(true)} className="flex flex-col gap-4">
      <input type="hidden" name="token" value={token} />

      <label className="flex flex-col gap-1.5 text-sm">
        <span className="font-medium">Nova senha</span>
        <div className="relative">
          <input name="senha" type={visivel ? "text" : "password"} autoComplete="new-password"
            required minLength={12} maxLength={256} autoFocus className={campo} />
          <button type="button" onClick={() => setVisivel((v) => !v)}
            aria-label={visivel ? "Ocultar senha" : "Mostrar senha"} aria-pressed={visivel}
            className="absolute right-1 top-1 grid h-9 w-9 place-items-center rounded-md text-muted-foreground hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
            {visivel ? <EyeOff size={17} /> : <Eye size={17} />}
          </button>
        </div>
        <span className="text-xs text-muted-foreground">Mínimo de 12 caracteres; nada de senha comum nem o próprio e-mail.</span>
      </label>

      <label className="flex flex-col gap-1.5 text-sm">
        <span className="font-medium">Repetir a nova senha</span>
        <input name="repetir" type={visivel ? "text" : "password"} autoComplete="new-password"
          required minLength={12} maxLength={256} className={campo} />
      </label>

      {state.error && (
        <p role="alert" className="rounded-md border border-destructive/30 bg-destructive/5 px-3 py-2 text-sm text-destructive">
          {state.error}
        </p>
      )}

      <Button type="submit" className="h-11 text-base" disabled={pending}>
        <KeyRound size={17} /> {pending ? "Salvando…" : "Salvar nova senha"}
      </Button>

      <Link href="/login" className="inline-flex items-center justify-center gap-1 text-sm text-muted-foreground hover:text-foreground">
        <ArrowLeft size={14} /> Voltar
      </Link>
    </form>
  );
}
