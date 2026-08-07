import type { ReactNode } from "react";
import type { Branding } from "@/modules/branding";
import { LogoSigpat, CreditoLidera } from "@/components/marca";

/**
 * Moldura das telas de acesso: vitrine da entidade em 2/3 e área de ação em 1/3.
 * No celular a vitrine sai de cena — quem entra pelo telefone precisa do formulário,
 * não da imagem.
 */
export function AuthShell({
  branding: b, titulo, subtitulo, children,
}: {
  branding: Branding;
  titulo?: string;
  subtitulo?: string;
  children: ReactNode;
}) {
  const nome = b.entidade ?? "SIGPAT";
  const chamada = b.chamada ?? "Sistema Integrado de Gestão de Patrimônio";

  return (
    <div className="flex min-h-screen">
      <aside className="relative hidden w-2/3 shrink-0 bg-primary md:block" aria-hidden>
        {b.imagemLogin ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src="/api/branding/imagem" alt="" className="absolute inset-0 h-full w-full object-cover" />
        ) : (
          <div className="absolute inset-0 bg-[linear-gradient(140deg,#0f766e,#0d9488_45%,#14b8a6)]" />
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/25 to-transparent" />
        <div className="absolute inset-x-0 bottom-0 p-10">
          <h2 className="max-w-xl text-balance text-3xl font-bold leading-tight text-white">{nome}</h2>
          <p className="mt-2 max-w-lg text-white/80">{chamada}</p>
        </div>
      </aside>

      <main className="flex w-full flex-col justify-center px-6 py-10 md:w-1/3 md:px-10">
        <div className="mx-auto w-full max-w-sm">
          <div className="mb-8 flex flex-col items-center gap-3 text-center md:items-start md:text-left">
            {b.logo ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src="/api/branding/logo" alt={nome} className="h-16 w-auto max-w-[220px] object-contain" />
            ) : (
              // sem marca da entidade, a do próprio sistema
              <LogoSigpat className="h-14 max-w-[240px]" />
            )}
            <div>
              <h1 className="text-xl font-bold leading-tight">{titulo ?? nome}</h1>
              <p className="text-sm text-muted-foreground">{subtitulo ?? "Acesse sua conta para continuar"}</p>
            </div>
          </div>

          {children}

          <div className="mt-8 flex flex-col items-center gap-3 md:items-start">
            <p className="text-xs text-muted-foreground">SIGPAT · Gestão de Patrimônio</p>
            <CreditoLidera className="md:items-start md:px-0" />
          </div>
        </div>
      </main>
    </div>
  );
}
