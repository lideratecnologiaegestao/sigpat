import Link from "next/link";
import { ShieldOff } from "lucide-react";
import { Button } from "@/components/ui";

/**
 * Tela de recusa.
 *
 * Não é 404: fingir que a página não existe deixa a pessoa procurando um erro
 * de digitação. Dizer que existe e que ela não alcança é mais honesto e mais
 * curto — e diz a quem pedir.
 */
export function SemPermissao({ permissao }: { permissao: string }) {
  return (
    <div className="mx-auto flex max-w-lg flex-col items-start gap-4 py-10">
      <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-destructive/10 text-destructive">
        <ShieldOff size={24} />
      </span>
      <div>
        <h1 className="text-xl font-bold">Esta tela não é do seu acesso</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          O seu grupo não tem a permissão <code className="rounded bg-muted px-1 py-0.5 font-mono text-xs">{permissao}</code>.
          Se você precisa dela para trabalhar, fale com quem administra o sistema na sua organização —
          é uma marcação na tela de grupos.
        </p>
      </div>
      <div className="flex gap-2">
        <Button asChild><Link href="/dashboard">Voltar ao painel</Link></Button>
        <Button asChild variant="outline"><Link href="/manual/acessos">Como funcionam os acessos</Link></Button>
      </div>
    </div>
  );
}
