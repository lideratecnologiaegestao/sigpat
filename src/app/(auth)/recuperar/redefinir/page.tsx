import Link from "next/link";
import { getBranding } from "@/modules/branding";
import { validarToken } from "@/modules/password-reset";
import { Button } from "@/components/ui";
import { AuthShell } from "../../auth-shell";
import { RedefinirForm } from "./redefinir-form";
import { AlertTriangle } from "lucide-react";

export const dynamic = "force-dynamic";

export default async function RedefinirPage({ searchParams }: { searchParams: Promise<{ token?: string }> }) {
  const { token } = await searchParams;
  const b = await getBranding();
  const valido = token ? await validarToken(token) : null;

  if (!valido) {
    return (
      <AuthShell branding={b} titulo="Link inválido" subtitulo="Este endereço não pode mais ser usado">
        <div className="flex flex-col gap-4">
          <div className="flex items-start gap-3 rounded-md border border-destructive/30 bg-destructive/5 p-3" role="alert">
            <AlertTriangle size={18} className="mt-0.5 shrink-0 text-destructive" aria-hidden />
            <p className="text-sm">
              O link expirou ou já foi utilizado. Por segurança, cada link vale uma única vez
              e por poucos minutos.
            </p>
          </div>
          <Button asChild className="h-11"><Link href="/recuperar">Pedir um novo link</Link></Button>
        </div>
      </AuthShell>
    );
  }

  return (
    <AuthShell branding={b} titulo="Criar nova senha" subtitulo="Escolha uma senha que você não use em outros sites">
      <RedefinirForm token={token!} />
    </AuthShell>
  );
}
