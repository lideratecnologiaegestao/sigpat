import { Badge, Button, Card } from "@/components/ui";
import { formatDateTime } from "@/lib/utils";
import type { listarInstalacoes } from "@/modules/rede-app";

type Linha = Awaited<ReturnType<typeof listarInstalacoes>>[number];

const NOME_DO_SISTEMA: Record<string, string> = { windows: "Windows", macos: "macOS", linux: "Linux" };

/**
 * Computadores com o app SIGPAT Rede conectado. Serve à própria pessoa
 * (Segurança da conta) e a quem gere a rede (todas da organização).
 */
export function ListaDeInstalacoes({ linhas, mostrarUsuario, revogar }: {
  linhas: Linha[];
  mostrarUsuario: boolean;
  revogar: (formData: FormData) => Promise<void>;
}) {
  return (
    <Card className="overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b bg-muted/50 text-left text-xs uppercase tracking-wide text-muted-foreground">
              <th scope="col" className="px-3 py-2 font-medium">Computador</th>
              {mostrarUsuario && <th scope="col" className="px-3 py-2 font-medium">Pessoa</th>}
              <th scope="col" className="px-3 py-2 font-medium">Conectado em</th>
              <th scope="col" className="px-3 py-2 font-medium">Último uso</th>
              <th scope="col" className="px-3 py-2 font-medium">Situação</th>
            </tr>
          </thead>
          <tbody>
            {linhas.length === 0 && (
              <tr><td colSpan={mostrarUsuario ? 5 : 4} className="px-3 py-6 text-center text-muted-foreground">
                Nenhum computador conectado ao SIGPAT Rede.
              </td></tr>
            )}
            {linhas.map((l) => (
              <tr key={l.id} className="border-b last:border-0">
                <td className="px-3 py-2">
                  <span className="font-medium">{l.maquina}</span>
                  <span className="block text-xs text-muted-foreground">
                    {[l.sistema ? NOME_DO_SISTEMA[l.sistema] ?? l.sistema : null, l.versao ? `versão ${l.versao}` : null]
                      .filter(Boolean).join(" · ")}
                    {" "}<span className="font-mono">{l.prefixo}…</span>
                  </span>
                </td>
                {mostrarUsuario && <td className="px-3 py-2">{l.usuario}</td>}
                <td className="px-3 py-2">{formatDateTime(l.criadaEm)}</td>
                <td className="px-3 py-2">
                  {l.ultimoUso ? formatDateTime(l.ultimoUso) : "—"}
                  {l.ultimoIp && <span className="block font-mono text-xs text-muted-foreground">{l.ultimoIp}</span>}
                </td>
                <td className="px-3 py-2">
                  {l.revogadaEm ? (
                    <Badge>Desconectado em {formatDateTime(l.revogadaEm)}</Badge>
                  ) : (
                    <form action={revogar}>
                      <input type="hidden" name="id" value={l.id} />
                      <Button type="submit" variant="outline" size="sm">Desconectar</Button>
                    </form>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </Card>
  );
}
