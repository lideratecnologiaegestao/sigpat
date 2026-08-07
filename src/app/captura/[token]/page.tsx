import { lerCaptura } from "@/modules/capture";
import { EnviarFoto } from "./enviar-foto";
import { AlertTriangle } from "lucide-react";

export const dynamic = "force-dynamic";

/**
 * Página aberta pelo celular ao ler o QR Code.
 * Fica fora do grupo (app) de propósito: quem escaneia normalmente não tem
 * sessão no aparelho. Quem autoriza é o token — por isso a tela mostra o mínimo.
 */
export default async function CapturaPage({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  const sessao = await lerCaptura(token);

  if (!sessao) {
    return (
      <div className="grid min-h-screen place-items-center bg-muted/30 p-6">
        <div className="w-full max-w-sm rounded-lg border bg-card p-6 text-center">
          <AlertTriangle className="mx-auto mb-3 text-destructive" size={28} />
          <h1 className="text-lg font-bold">QR Code expirado</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Este código não vale mais. Gere um novo na tela do computador e escaneie de novo.
          </p>
        </div>
      </div>
    );
  }

  const completo = sessao.itens.length
    ? sessao.fotos.length >= sessao.itens.length
    : Boolean(sessao.photoPath);

  if (completo) {
    return (
      <div className="grid min-h-screen place-items-center bg-muted/30 p-6">
        <div className="w-full max-w-sm rounded-lg border bg-card p-6 text-center">
          <h1 className="text-lg font-bold">Fotos já enviadas</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Esta sessão já está completa. Confira no computador — as imagens devem estar no formulário.
          </p>
        </div>
      </div>
    );
  }

  return (
    <EnviarFoto
      token={token}
      rotulo={sessao.rotulo}
      itens={sessao.itens}
      jaEnviadas={sessao.fotos.map((f) => f.ordem)}
    />
  );
}
