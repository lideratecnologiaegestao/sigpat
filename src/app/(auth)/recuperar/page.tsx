import { getBranding } from "@/modules/branding";
import { AuthShell } from "../auth-shell";
import { RecuperarForm } from "./recuperar-form";

export const dynamic = "force-dynamic";

export default async function RecuperarPage() {
  const b = await getBranding();
  return (
    <AuthShell branding={b} titulo="Recuperar acesso" subtitulo="Enviaremos um link para você criar uma nova senha">
      <RecuperarForm />
    </AuthShell>
  );
}
