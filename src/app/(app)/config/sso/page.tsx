import Link from "next/link";
import { requireUser } from "@/lib/auth";
import { Badge, Card } from "@/components/ui";
import { Field, Input } from "@/components/form";
import { ChevronLeft, KeyRound, Building2, Network } from "lucide-react";

/**
 * Estrutura de SSO/Diretórios. A ativação real exige um IdP externo
 * (Google/Microsoft OAuth, SAML) ou servidor LDAP/Azure AD — configurados na Fase 4 completa.
 */
export default async function SsoPage() {
  await requireUser();
  return (
    <div className="flex flex-col gap-5">
      <div>
        <Link href="/config" className="mb-1 inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground"><ChevronLeft size={14} /> Configurações</Link>
        <h1 className="text-xl font-bold">SSO & Diretórios</h1>
        <p className="text-sm text-muted-foreground">Integração com login corporativo e diretórios de usuários.</p>
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        <Card className="p-4">
          <h2 className="mb-2 flex items-center gap-2 text-sm font-semibold"><KeyRound size={16} /> OAuth / OIDC <Badge color="#d97706">a configurar</Badge></h2>
          <p className="mb-3 text-xs text-muted-foreground">Login com Google ou Microsoft (Entra ID).</p>
          <div className="flex flex-col gap-2">
            <Field label="Client ID" htmlFor="oauthId"><Input id="oauthId" placeholder="…" disabled /></Field>
            <Field label="Client Secret" htmlFor="oauthSecret"><Input id="oauthSecret" type="password" placeholder="…" disabled /></Field>
          </div>
        </Card>

        <Card className="p-4">
          <h2 className="mb-2 flex items-center gap-2 text-sm font-semibold"><Network size={16} /> SAML 2.0 <Badge color="#d97706">a configurar</Badge></h2>
          <p className="mb-3 text-xs text-muted-foreground">Federação com IdP corporativo.</p>
          <div className="flex flex-col gap-2">
            <Field label="Entity ID / Metadata URL" htmlFor="samlMeta"><Input id="samlMeta" placeholder="https://idp/metadata" disabled /></Field>
            <Field label="ACS URL (SIGPAT)" htmlFor="acs"><Input id="acs" defaultValue="/api/auth/saml/acs" disabled /></Field>
          </div>
        </Card>

        <Card className="p-4">
          <h2 className="mb-2 flex items-center gap-2 text-sm font-semibold"><Building2 size={16} /> LDAP / Azure AD <Badge color="#d97706">a configurar</Badge></h2>
          <p className="mb-3 text-xs text-muted-foreground">Sincronização de usuários e grupos.</p>
          <div className="flex flex-col gap-2">
            <Field label="Servidor" htmlFor="ldapHost"><Input id="ldapHost" placeholder="ldaps://dc.org:636" disabled /></Field>
            <Field label="Base DN" htmlFor="ldapBase"><Input id="ldapBase" placeholder="dc=org,dc=com" disabled /></Field>
          </div>
        </Card>
      </div>

      <Card className="p-4 text-sm text-muted-foreground">
        A base já está pronta (RBAC por papéis, contexto de auditoria, tabela de usuários com <code className="font-mono text-xs">external_id</code>).
        A ativação conecta um provedor real: implementa-se o handler de callback (OAuth/SAML) e o job de sincronização (LDAP), mapeando grupos do diretório para papéis do SIGPAT. Requer credenciais do IdP/diretório do cliente.
      </Card>
    </div>
  );
}
