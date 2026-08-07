import { getBranding } from "@/modules/branding";
import { AuthShell } from "../auth-shell";
import { LoginForm } from "./login-form";

export const dynamic = "force-dynamic";

export default async function LoginPage() {
  const b = await getBranding();
  return (
    <AuthShell branding={b}>
      <LoginForm />
    </AuthShell>
  );
}
