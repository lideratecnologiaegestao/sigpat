import Link from "next/link";
import { requireUserComEscopo } from "@/lib/auth";
import { can } from "@/lib/rbac";
import { listarPerfis, trocaVencida, DIAS_PARA_TROCA } from "@/modules/rede";
import { nomeDaPlataforma } from "@/lib/rede/plataformas";
import { Alert, Badge, Button, Card } from "@/components/ui";
import { Input } from "@/components/form";
import { formatDate } from "@/lib/utils";
import { Network, Upload, Search, Calculator, BookOpen, Laptop } from "lucide-react";

export default async function RedePage({ searchParams }: { searchParams: Promise<{ q?: string }> }) {
  const { q } = await searchParams;
  const { s, escopo } = await requireUserComEscopo();
  const [{ linhas, cortado }, podeGerir] = await Promise.all([
    listarPerfis(s.orgId, escopo, q),
    can(s, "network:manage"),
  ]);
  const vencidas = linhas.filter((l) => l.credentialRef && trocaVencida(l.credentialRotatedAt)).length;

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center gap-3">
        <div>
          <h1 className="flex items-center gap-2 text-xl font-bold"><Network size={20} /> Rede</h1>
          <p className="text-sm text-muted-foreground">
            Como chegar a cada equipamento: endereço de gerência, protocolo e onde está a credencial.
            A senha não fica aqui — fica no cofre do computador do técnico.
          </p>
        </div>
        <div className="ml-auto flex gap-2">
          <Button asChild variant="outline"><Link href="/rede/guia"><BookOpen size={16} /> Manual de TI</Link></Button>
          <Button asChild variant="outline"><Link href="/rede/ferramentas"><Calculator size={16} /> Ferramentas</Link></Button>
          {podeGerir && (
            <Button asChild variant="outline"><Link href="/rede/instalacoes"><Laptop size={16} /> Computadores</Link></Button>
          )}
          {podeGerir && (
            <Button asChild><Link href="/rede/importar"><Upload size={16} /> Importar</Link></Button>
          )}
        </div>
      </div>

      {vencidas > 0 && (
        <Alert tone="info">
          {vencidas} credencial(is) sem troca há mais de {DIAS_PARA_TROCA} dias, ou sem data de troca. Estão marcadas na lista.
        </Alert>
      )}

      <form className="flex max-w-md gap-2" role="search">
        <Input name="q" defaultValue={q ?? ""} placeholder="Bem, tombamento ou endereço" aria-label="Buscar" />
        <Button type="submit" variant="outline"><Search size={16} /> Buscar</Button>
      </form>

      <Card className="overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b bg-muted/50 text-left text-xs uppercase tracking-wide text-muted-foreground">
                <th scope="col" className="px-3 py-2 font-medium">Bem</th>
                <th scope="col" className="px-3 py-2 font-medium">Plataforma</th>
                <th scope="col" className="px-3 py-2 font-medium">Acesso</th>
                <th scope="col" className="px-3 py-2 font-medium">Credencial no cofre</th>
                <th scope="col" className="px-3 py-2 font-medium">Última troca</th>
              </tr>
            </thead>
            <tbody>
              {linhas.length === 0 && (
                <tr><td colSpan={5} className="px-3 py-8 text-center text-muted-foreground">
                  {q ? "Nada encontrado com essa busca." : "Nenhum equipamento com perfil de rede na sua área. "
                    + "Abra um bem e use \"Perfil de rede\", ou importe uma lista."}
                </td></tr>
              )}
              {linhas.map((l) => (
                <tr key={l.id} className="border-b last:border-0">
                  <td className="px-3 py-2">
                    <Link href={`/ativos/${l.assetId}`} className="font-medium hover:underline">{l.bem}</Link>
                    {l.tombamento && <span className="ml-2 font-mono text-xs text-muted-foreground">{l.tombamento}</span>}
                  </td>
                  <td className="px-3 py-2">{nomeDaPlataforma(l.platform)}</td>
                  <td className="px-3 py-2 font-mono text-xs">
                    {l.protocol}://{l.username ? `${l.username}@` : ""}{l.host}{l.port ? `:${l.port}` : ""}
                    {l.intermediario && <span className="block text-muted-foreground">via {l.intermediario}</span>}
                    {l.readOnly && <Badge className="ml-0 mt-1">só consulta</Badge>}
                  </td>
                  <td className="px-3 py-2">
                    {l.credentialRef ?? <span className="text-muted-foreground">—</span>}
                    {l.responsavel && <span className="block text-xs text-muted-foreground">{l.responsavel}</span>}
                  </td>
                  <td className="px-3 py-2">
                    {l.credentialRef && trocaVencida(l.credentialRotatedAt)
                      ? <Badge color="#d97706">{l.credentialRotatedAt ? formatDate(l.credentialRotatedAt) : "sem data"}</Badge>
                      : l.credentialRotatedAt ? formatDate(l.credentialRotatedAt) : <span className="text-muted-foreground">—</span>}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
      {cortado && <p className="text-xs text-muted-foreground">Mostrando os primeiros 500. Use a busca para achar o resto.</p>}
    </div>
  );
}
