import Link from "next/link";
import { and, eq, isNull, desc } from "drizzle-orm";
import { db } from "@/db";
import { inventorySessions } from "@/db/schema";
import { requireUser } from "@/lib/auth";
import { listarDispositivos } from "@/modules/devices";
import { consumableFormOptions } from "@/modules/lookups";
import { Alert, Badge, Button, Card } from "@/components/ui";
import { Field, Input, Select } from "@/components/form";
import { ConfirmButton } from "@/components/confirm-button";
import { formatDateTime } from "@/lib/utils";
import { criarDispositivoAction, revogarDispositivoAction } from "./actions";
import { ChevronLeft, Radio, KeyRound, ShieldOff } from "lucide-react";

export const dynamic = "force-dynamic";

type Params = { novo?: string; ok?: string; erro?: string };

export default async function DispositivosPage({ searchParams }: { searchParams: Promise<Params> }) {
  const sp = await searchParams;
  const s = await requireUser();
  const [lista, opcoes, sessoes] = await Promise.all([
    listarDispositivos(s.orgId),
    consumableFormOptions(s.orgId),
    db.select({ id: inventorySessions.id, name: inventorySessions.name })
      .from(inventorySessions)
      .where(and(
        eq(inventorySessions.organizationId, s.orgId),
        eq(inventorySessions.status, "counting"),
        isNull(inventorySessions.deletedAt),
      ))
      .orderBy(desc(inventorySessions.id)).limit(5),
  ]);

  const exemploSessao = sessoes[0]?.id ?? 1;

  return (
    <div className="flex flex-col gap-4">
      {sp.erro && <Alert tone="error">{sp.erro}</Alert>}
      {sp.ok && <Alert tone="success">{sp.ok}</Alert>}

      <div>
        <Link href="/rfid" className="mb-1 inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground">
          <ChevronLeft size={14} /> RFID, NFC & Portais
        </Link>
        <h1 className="text-xl font-bold">Coletores e portais</h1>
        <p className="text-sm text-muted-foreground">
          Cada leitor sem navegador recebe um token próprio, para poder ser revogado sozinho
          e para a trilha saber de qual equipamento veio cada leitura.
        </p>
      </div>

      {sp.novo && (
        <Card className="border-emerald-500/40 bg-emerald-500/5 p-4">
          <h2 className="mb-1 flex items-center gap-2 text-sm font-semibold"><KeyRound size={16} /> Token criado</h2>
          <p className="mb-3 text-sm">
            Copie agora e configure no aparelho. <b>Ele não será mostrado de novo</b> — guardamos apenas o resumo criptográfico.
          </p>
          <code className="block overflow-x-auto rounded-md border bg-background px-3 py-2 font-mono text-sm">{sp.novo}</code>
        </Card>
      )}

      <div className="grid gap-4 lg:grid-cols-3">
        <Card className="p-4">
          <h2 className="mb-3 text-sm font-semibold">Novo aparelho</h2>
          <form action={criarDispositivoAction} className="flex flex-col gap-3">
            <Field label="Nome" htmlFor="nome" required hint="Como você reconhece o equipamento.">
              <Input id="nome" name="nome" required placeholder="Ex.: Coletor UHF — Almoxarifado" />
            </Field>
            <Field label="Local padrão" htmlFor="locationId" hint="Usado nas leituras que não informarem o local.">
              <Select id="locationId" name="locationId" defaultValue="">
                <option value="">—</option>
                {opcoes.locations.map((l) => <option key={l.id} value={l.id}>{l.name}</option>)}
              </Select>
            </Field>
            <Field label="Validade (dias)" htmlFor="diasValidade" hint="Em branco = não expira.">
              <Input id="diasValidade" name="diasValidade" type="number" min="1" placeholder="365" />
            </Field>
            <Button type="submit"><Radio size={16} /> Gerar token</Button>
          </form>
        </Card>

        <Card className="overflow-hidden p-0 lg:col-span-2">
          <h2 className="border-b px-4 py-3 text-sm font-semibold">Aparelhos cadastrados ({lista.length})</h2>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b bg-muted/50 text-left text-xs uppercase tracking-wide text-muted-foreground">
                  <th scope="col" className="px-3 py-2 font-medium">Aparelho</th>
                  <th scope="col" className="px-3 py-2 font-medium">Token</th>
                  <th scope="col" className="px-3 py-2 font-medium">Local</th>
                  <th scope="col" className="px-3 py-2 font-medium">Último uso</th>
                  <th scope="col" className="px-3 py-2 font-medium text-right">Ação</th>
                </tr>
              </thead>
              <tbody>
                {lista.length === 0 && (
                  <tr><td colSpan={5} className="px-3 py-8 text-center text-muted-foreground">
                    <Radio className="mx-auto mb-2 opacity-50" /> Nenhum aparelho cadastrado.
                  </td></tr>
                )}
                {lista.map((d) => {
                  const vencido = d.expiresAt ? new Date(d.expiresAt) < new Date() : false;
                  return (
                    <tr key={d.id} className="border-b last:border-0 hover:bg-muted/40">
                      <td className="px-3 py-2 font-medium">{d.nome}</td>
                      <td className="px-3 py-2 font-mono text-xs text-muted-foreground">{d.prefixo}…</td>
                      <td className="px-3 py-2 text-muted-foreground">{d.local ?? "—"}</td>
                      <td className="px-3 py-2 text-xs text-muted-foreground">
                        {d.lastUsedAt ? formatDateTime(d.lastUsedAt) : "nunca usado"}
                      </td>
                      <td className="px-3 py-2 text-right">
                        {d.revokedAt
                          ? <Badge color="#dc2626">revogado</Badge>
                          : vencido
                            ? <Badge color="#d97706">vencido</Badge>
                            : (
                              <form action={revogarDispositivoAction} className="inline">
                                <input type="hidden" name="id" value={d.id} />
                                <ConfirmButton variant="ghost" size="sm" className="text-destructive hover:bg-destructive/10"
                                  message={`Revogar "${d.nome}"? O token para de funcionar imediatamente e o aparelho precisará de um novo.`}>
                                  <ShieldOff size={14} /> Revogar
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

      <Card className="p-5">
        <h2 className="mb-2 text-sm font-semibold">Como o coletor envia as leituras</h2>
        <p className="mb-3 text-sm text-muted-foreground">
          Uma chamada por passagem, com até <b>1000 códigos</b>. Informando <code className="font-mono">sessionId</code>,
          os bens lidos já entram como <b>encontrados</b> na sessão de inventário; sem ele, a chamada apenas identifica e registra.
        </p>
        <pre className="overflow-x-auto rounded-md border bg-muted/40 p-3 text-xs">
{`POST /api/v1/scan/batch
Authorization: Bearer sigpat_dev_...
Content-Type: application/json

{
  "codes": ["E28011700000020F1234", "SIGPAT-0001", "SIGPAT-0002"],
  "sessionId": ${exemploSessao},
  "purpose": "inventory",
  "lat": "-15.601411", "lng": "-56.097892"
}`}
        </pre>
        <p className="mt-3 text-sm text-muted-foreground">Resposta:</p>
        <pre className="mt-1 overflow-x-auto rounded-md border bg-muted/40 p-3 text-xs">
{`{ "ok": true, "sessionId": ${exemploSessao}, "recebidos": 3, "identificados": 2,
  "contados": 2, "jaContados": 0, "desconhecidos": ["E28011700000020F1234"] }`}
        </pre>
        <ul className="mt-3 flex flex-col gap-1 text-xs text-muted-foreground">
          <li>• Códigos repetidos na mesma chamada são contados uma vez só.</li>
          <li>• Etiqueta lida que não pertence ao escopo da sessão entra como <b>fora do escopo</b>, para aparecer na conciliação.</li>
          <li>• Sessão já encerrada devolve <b>409</b> — nada é gravado.</li>
          <li>• Códigos sem vínculo voltam em <code className="font-mono">desconhecidos</code> para você cadastrar.</li>
        </ul>
      </Card>
    </div>
  );
}
