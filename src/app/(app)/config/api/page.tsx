import Link from "next/link";
import { ChevronLeft } from "lucide-react";
import { autorizarGeral } from "@/lib/guarda";
import { Alert, Badge, Card } from "@/components/ui";
import { ConfirmButton } from "@/components/confirm-button";
import { formatDateTime } from "@/lib/utils";
import { ESCOPOS, VALIDADES, listarTokens } from "@/modules/api-tokens";
import { EmitirToken } from "./emitir";
import { revogarTokenAction } from "./actions";

export const metadata = { title: "Tokens da API" };
export const dynamic = "force-dynamic";

/**
 * Tokens da API v1 da organização (SEC-48): quem integra outro sistema ao
 * SIGPAT recebe um token com escopo e validade, revogável sozinho.
 */
export default async function TokensDaApiPage({ searchParams }: { searchParams: Promise<{ ok?: string; erro?: string }> }) {
  const { ok, erro } = await searchParams;
  // o token alcança a organização inteira: só quem administra a organização toda
  const { s } = await autorizarGeral("org:manage");
  const tokens = await listarTokens(s.orgId);
  const agora = new Date();

  return (
    <div className="flex flex-col gap-4">
      <div>
        <Link href="/config" className="mb-1 inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground">
          <ChevronLeft size={14} /> Configurações
        </Link>
        <h1 className="text-xl font-bold">Tokens da API</h1>
        <p className="text-sm text-muted-foreground">
          Acesso de outros sistemas à API do SIGPAT (<code className="font-mono text-xs">/api/v1</code>).
          Cada token vale para esta organização inteira, só nos escopos escolhidos, até a data de validade.
          Revogue o que não for mais usado.
        </p>
      </div>
      {ok && <Alert tone="success">{ok}</Alert>}
      {erro && <Alert>{erro}</Alert>}

      <EmitirToken
        escopos={Object.entries(ESCOPOS).map(([chave, rotulo]) => ({ chave, rotulo }))}
        validades={VALIDADES}
      />

      <Card className="overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <caption className="sr-only">Tokens emitidos</caption>
            <thead>
              <tr className="border-b bg-muted/50 text-left text-xs uppercase tracking-wide text-muted-foreground">
                <th scope="col" className="px-3 py-2 font-medium">Token</th>
                <th scope="col" className="px-3 py-2 font-medium">Escopos</th>
                <th scope="col" className="px-3 py-2 font-medium">Emitido</th>
                <th scope="col" className="px-3 py-2 font-medium">Validade</th>
                <th scope="col" className="px-3 py-2 font-medium">Último uso</th>
                <th scope="col" className="px-3 py-2 font-medium">Situação</th>
              </tr>
            </thead>
            <tbody>
              {tokens.length === 0 && (
                <tr><td colSpan={6} className="px-3 py-6 text-center text-muted-foreground">Nenhum token emitido.</td></tr>
              )}
              {tokens.map((t) => {
                const vencido = t.expiraEm <= agora;
                return (
                  <tr key={t.id} className="border-b last:border-0">
                    <td className="px-3 py-2">
                      <span className="font-medium">{t.nome}</span>
                      <span className="block font-mono text-xs text-muted-foreground">{t.prefixo}…</span>
                    </td>
                    <td className="px-3 py-2 font-mono text-xs">{(t.escopos ?? []).join(", ")}</td>
                    <td className="px-3 py-2">
                      {formatDateTime(t.criadoEm)}
                      {t.criadoPor && <span className="block text-xs text-muted-foreground">{t.criadoPor}</span>}
                    </td>
                    <td className="px-3 py-2">{formatDateTime(t.expiraEm)}</td>
                    <td className="px-3 py-2">
                      {t.ultimoUsoEm ? formatDateTime(t.ultimoUsoEm) : "—"}
                      {t.ultimoIp && <span className="block font-mono text-xs text-muted-foreground">{t.ultimoIp}</span>}
                    </td>
                    <td className="px-3 py-2">
                      {t.revogadoEm ? (
                        <Badge>Revogado em {formatDateTime(t.revogadoEm)}</Badge>
                      ) : vencido ? (
                        <Badge>Vencido</Badge>
                      ) : (
                        <form action={revogarTokenAction}>
                          <input type="hidden" name="id" value={t.id} />
                          <ConfirmButton variant="outline" size="sm"
                            message={`Revogar o token "${t.nome}"? O sistema que o usa perde o acesso na hora.`}>
                            Revogar
                          </ConfirmButton>
                        </form>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}
