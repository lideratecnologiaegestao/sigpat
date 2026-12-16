"use client";
import Image from "next/image";
import { useActionState, useState, useTransition } from "react";
import { ShieldCheck, ShieldOff, Smartphone, KeyRound, RefreshCw } from "lucide-react";
import { Button, Card, Alert } from "@/components/ui";
import {
  iniciarCadastroAction, confirmarCadastroAction, desativarAction, renovarCodigosAction,
  type ResultadoCodigos,
} from "./actions";

const vazio: ResultadoCodigos = {};
const campo = "h-10 w-full rounded-md border bg-background px-3 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring";

export function SegundoFatorPainel({ ativo, codigosRestantes }: { ativo: boolean; codigosRestantes: number }) {
  const [cadastro, setCadastro] = useState<{ qr: string; segredo: string } | null>(null);
  const [erroInicio, setErroInicio] = useState<string | null>(null);
  const [iniciando, iniciar] = useTransition();

  const [conf, confirmar, confPendente] = useActionState(confirmarCadastroAction, vazio);
  const [desl, desligar, deslPendente] = useActionState(desativarAction, vazio);
  const [renov, renovar, renovPendente] = useActionState(renovarCodigosAction, vazio);

  const codigos = conf.codigos ?? renov.codigos;

  if (codigos) return <CodigosDeRecuperacao codigos={codigos} />;

  if (ativo && !desl.ok) {
    return (
      <div className="flex flex-col gap-4">
        <Card className="flex items-start gap-3 p-4">
          <ShieldCheck size={20} className="mt-0.5 shrink-0 text-emerald-600" />
          <div>
            <p className="font-medium">Verificação em duas etapas ativa</p>
            <p className="text-sm text-muted-foreground">
              A entrada pede o código do seu aplicativo autenticador.
              Você tem <strong>{codigosRestantes}</strong> código(s) de recuperação guardado(s).
            </p>
          </div>
        </Card>

        <Card className="p-4">
          <h2 className="mb-2 flex items-center gap-2 text-sm font-semibold">
            <RefreshCw size={16} /> Gerar novos códigos de recuperação
          </h2>
          <p className="mb-3 text-sm text-muted-foreground">
            Os códigos anteriores deixam de valer. Faça isto se achar que a lista foi vista por outra pessoa.
            Confirme com a senha atual.
          </p>
          <form action={renovar} className="flex max-w-sm flex-col gap-3">
            <input name="senha" type="password" required placeholder="Senha atual"
              aria-label="Senha atual" autoComplete="current-password" className={campo} />
            {renov.erro && <Alert>{renov.erro}</Alert>}
            <Button type="submit" variant="outline" disabled={renovPendente}>
              {renovPendente ? "Gerando…" : "Gerar novos códigos"}
            </Button>
          </form>
        </Card>

        <Card className="p-4">
          <h2 className="mb-2 flex items-center gap-2 text-sm font-semibold">
            <ShieldOff size={16} /> Desativar
          </h2>
          <p className="mb-3 text-sm text-muted-foreground">
            Sua conta volta a ser protegida só pela senha. Confirme com a senha atual.
          </p>
          <form action={desligar} className="flex max-w-sm flex-col gap-3">
            <input name="senha" type="password" required placeholder="Senha atual"
              aria-label="Senha atual" autoComplete="current-password" className={campo} />
            {desl.erro && <Alert>{desl.erro}</Alert>}
            <Button type="submit" variant="outline" disabled={deslPendente}>
              {deslPendente ? "Desativando…" : "Desativar verificação"}
            </Button>
          </form>
        </Card>
      </div>
    );
  }

  if (!cadastro) {
    return (
      <Card className="flex flex-col items-start gap-3 p-5">
        <div className="flex items-start gap-3">
          <Smartphone size={20} className="mt-0.5 shrink-0 text-muted-foreground" />
          <div>
            <p className="font-medium">Verificação em duas etapas</p>
            <p className="text-sm text-muted-foreground">
              Além da senha, a entrada passa a pedir um código de seis dígitos gerado no seu celular.
              Funciona com Google Authenticator, Microsoft Authenticator, Authy, 1Password e similares.
            </p>
          </div>
        </div>
        {erroInicio && <Alert>{erroInicio}</Alert>}
        <Button
          disabled={iniciando}
          onClick={() => iniciar(async () => {
            const r = await iniciarCadastroAction();
            if (r.erro) setErroInicio(r.erro);
            else if (r.qr && r.segredo) { setErroInicio(null); setCadastro({ qr: r.qr, segredo: r.segredo }); }
          })}
        >
          <ShieldCheck size={16} /> {iniciando ? "Preparando…" : "Ativar verificação"}
        </Button>
      </Card>
    );
  }

  return (
    <Card className="p-5">
      <ol className="flex flex-col gap-5">
        <li>
          <p className="mb-2 text-sm font-medium">1. Leia o QR Code no aplicativo autenticador</p>
          <Image src={cadastro.qr} alt="QR Code da verificação em duas etapas" width={220} height={220}
            className="rounded-lg border bg-white p-2" unoptimized />
        </li>
        <li>
          <p className="mb-1 text-sm font-medium">2. Não consegue ler o código?</p>
          <p className="text-sm text-muted-foreground">Digite esta chave no aplicativo:</p>
          <code className="mt-1 inline-block break-all rounded bg-muted px-2 py-1 font-mono text-sm">
            {cadastro.segredo}
          </code>
        </li>
        <li>
          <p className="mb-2 text-sm font-medium">3. Digite o código que apareceu</p>
          <form action={confirmar} className="flex max-w-xs flex-col gap-3">
            <input name="codigo" inputMode="numeric" autoComplete="one-time-code" required
              placeholder="000000" className={`${campo} text-center font-mono text-lg tracking-[0.3em]`} />
            {conf.erro && <Alert>{conf.erro}</Alert>}
            <Button type="submit" disabled={confPendente}>
              {confPendente ? "Conferindo…" : "Confirmar e ativar"}
            </Button>
          </form>
        </li>
      </ol>
    </Card>
  );
}

function CodigosDeRecuperacao({ codigos }: { codigos: string[] }) {
  return (
    <Card className="p-5">
      <h2 className="flex items-center gap-2 text-sm font-semibold"><KeyRound size={16} /> Códigos de recuperação</h2>
      <Alert tone="info">
        Guarde estes códigos agora, fora do celular. Eles não serão mostrados de novo — cada um
        serve uma única vez, e são a sua entrada se você perder o aparelho.
      </Alert>
      <ul className="my-4 grid grid-cols-2 gap-2 sm:grid-cols-3">
        {codigos.map((c) => (
          <li key={c} className="rounded border bg-muted/40 px-3 py-2 text-center font-mono text-sm tracking-wider">
            {c}
          </li>
        ))}
      </ul>
      <Button variant="outline" onClick={() => window.print()}>Imprimir</Button>
    </Card>
  );
}
