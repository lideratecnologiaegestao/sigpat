"use client";
import Link from "next/link";
import { useActionState, useState } from "react";
import { loginAction, verifyTwoFactorAction, escolherOrganizacaoAction, type LoginState } from "./actions";
import { Button } from "@/components/ui";
import { Eye, EyeOff, ShieldCheck, Calculator, ArrowLeft, Smartphone, Building2 } from "lucide-react";

const vazio: LoginState = {};
const campo = "h-11 w-full rounded-md border bg-background px-3 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring";

export function LoginForm() {
  const [state, action, pending] = useActionState(loginAction, vazio);

  // A senha já foi conferida; falta a segunda etapa.
  if (state.organizacoes) return <OrganizacaoForm organizacoes={state.organizacoes} />;
  if (state.pedirCodigo) return <CodigoForm />;
  if (state.desafio) return <DesafioForm pergunta={state.desafio} />;

  return (
    <form action={action} className="flex flex-col gap-4">
      <label className="flex flex-col gap-1.5 text-sm">
        <span className="font-medium">E-mail</span>
        <input name="email" type="email" autoComplete="username" required autoFocus
          className={campo} placeholder="voce@suaorganizacao.com" />
      </label>

      <SenhaComOlho />

      {state.error && (
        <p role="alert" className="rounded-md border border-destructive/30 bg-destructive/5 px-3 py-2 text-sm text-destructive">
          {state.error}
        </p>
      )}

      <Button type="submit" className="mt-1 h-11 text-base" disabled={pending}>
        <ShieldCheck size={17} /> {pending ? "Entrando…" : "Entrar"}
      </Button>

      <Link href="/recuperar" className="text-center text-sm text-muted-foreground underline-offset-4 hover:text-foreground hover:underline">
        Esqueci minha senha
      </Link>
    </form>
  );
}

/** Campo de senha com alternância de visibilidade. */
function SenhaComOlho() {
  const [visivel, setVisivel] = useState(false);
  return (
    <label className="flex flex-col gap-1.5 text-sm">
      <span className="font-medium">Senha</span>
      <div className="relative">
        <input
          name="password"
          type={visivel ? "text" : "password"}
          autoComplete="current-password"
          required
          className={`${campo} pr-11`}
        />
        <button
          type="button"
          onClick={() => setVisivel((v) => !v)}
          aria-label={visivel ? "Ocultar senha" : "Mostrar senha"}
          aria-pressed={visivel}
          className="absolute right-1 top-1 grid h-9 w-9 place-items-center rounded-md text-muted-foreground hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          {visivel ? <EyeOff size={17} /> : <Eye size={17} />}
        </button>
      </div>
    </label>
  );
}

function DesafioForm({ pergunta }: { pergunta: string }) {
  const [state, action, pending] = useActionState(verifyTwoFactorAction, { desafio: pergunta } as LoginState);
  const atual = state.desafio ?? pergunta;

  return (
    <form action={action} className="flex flex-col gap-4">
      <div className="flex items-start gap-3 rounded-md border bg-muted/40 p-3">
        <Calculator size={18} className="mt-0.5 shrink-0 text-muted-foreground" aria-hidden />
        <p className="text-sm text-muted-foreground">
          Confirmação em duas etapas: resolva a conta abaixo para concluir a entrada.
        </p>
      </div>

      <label className="flex flex-col gap-1.5 text-sm">
        <span className="font-medium">Quanto é <span className="font-mono text-base text-foreground">{atual}</span> ?</span>
        <input name="resposta" type="number" inputMode="numeric" required autoFocus
          className={campo} placeholder="Digite o resultado" />
      </label>

      {state.error && (
        <p role="alert" className="rounded-md border border-destructive/30 bg-destructive/5 px-3 py-2 text-sm text-destructive">
          {state.error}
        </p>
      )}

      <Button type="submit" className="h-11 text-base" disabled={pending}>
        <ShieldCheck size={17} /> {pending ? "Conferindo…" : "Confirmar e entrar"}
      </Button>

      <Link href="/login" className="inline-flex items-center justify-center gap-1 text-sm text-muted-foreground hover:text-foreground">
        <ArrowLeft size={14} /> Voltar
      </Link>
    </form>
  );
}

/** Segunda etapa por aplicativo autenticador. */
function CodigoForm() {
  const [state, action, pending] = useActionState(verifyTwoFactorAction, { pedirCodigo: true } as LoginState);

  return (
    <form action={action} className="flex flex-col gap-4">
      <div className="flex items-start gap-3 rounded-md border bg-muted/40 p-3">
        <Smartphone size={18} className="mt-0.5 shrink-0 text-muted-foreground" aria-hidden />
        <p className="text-sm text-muted-foreground">
          Verificação em duas etapas: digite o código de seis dígitos do seu aplicativo autenticador.
        </p>
      </div>

      <label className="flex flex-col gap-1.5 text-sm">
        <span className="font-medium">Código</span>
        <input name="resposta" inputMode="numeric" autoComplete="one-time-code" required autoFocus
          className={`${campo} text-center font-mono text-lg tracking-[0.3em]`} placeholder="000000" />
        <span className="text-xs text-muted-foreground">
          Sem o celular? Use um dos códigos de recuperação que você guardou.
        </span>
      </label>

      {state.error && (
        <p role="alert" className="rounded-md border border-destructive/30 bg-destructive/5 px-3 py-2 text-sm text-destructive">
          {state.error}
        </p>
      )}

      <Button type="submit" className="h-11 text-base" disabled={pending}>
        <ShieldCheck size={17} /> {pending ? "Conferindo…" : "Confirmar e entrar"}
      </Button>

      <Link href="/login" className="inline-flex items-center justify-center gap-1 text-sm text-muted-foreground hover:text-foreground">
        <ArrowLeft size={14} /> Voltar
      </Link>
    </form>
  );
}

/** O mesmo e-mail e senha valem em mais de uma organização: falta dizer qual. */
function OrganizacaoForm({ organizacoes }: { organizacoes: { id: number; nome: string }[] }) {
  const [state, action, pending] = useActionState(escolherOrganizacaoAction, {} as LoginState);

  return (
    <form action={action} className="flex flex-col gap-4">
      <div className="flex items-start gap-3 rounded-md border bg-muted/40 p-3">
        <Building2 size={18} className="mt-0.5 shrink-0 text-muted-foreground" aria-hidden />
        <p className="text-sm text-muted-foreground">
          Você tem acesso a mais de uma organização. Escolha em qual quer entrar.
        </p>
      </div>

      <div className="flex flex-col gap-2">
        {organizacoes.map((o, i) => (
          <label key={o.id} className="flex cursor-pointer items-center gap-3 rounded-md border p-3 text-sm hover:bg-accent/40">
            <input type="radio" name="orgId" value={o.id} required defaultChecked={i === 0} className="h-4 w-4" />
            <span className="font-medium">{o.nome}</span>
          </label>
        ))}
      </div>

      {state.error && (
        <p role="alert" className="rounded-md border border-destructive/30 bg-destructive/5 px-3 py-2 text-sm text-destructive">
          {state.error}
        </p>
      )}

      <Button type="submit" className="h-11 text-base" disabled={pending}>
        <ShieldCheck size={17} /> {pending ? "Entrando…" : "Entrar"}
      </Button>

      <Link href="/login" className="inline-flex items-center justify-center gap-1 text-sm text-muted-foreground hover:text-foreground">
        <ArrowLeft size={14} /> Voltar
      </Link>
    </form>
  );
}
