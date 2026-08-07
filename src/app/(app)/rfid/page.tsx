import { and, eq, isNull, asc, desc } from "drizzle-orm";
import { db } from "@/db";
import { tagScans, assetTags, assets } from "@/db/schema";
import { requireUser } from "@/lib/auth";
import { Badge, Button, Card } from "@/components/ui";
import { Field, Input, Select } from "@/components/form";
import { formatDateTime } from "@/lib/utils";
import Link from "next/link";
import { NfcReader } from "@/components/nfc-reader";
import { registerTagAction, simulateScanAction } from "./actions";
import { Radio, Tag } from "lucide-react";

export default async function RfidPage() {
  const s = await requireUser();
  const [scans, tags, assetOptions] = await Promise.all([
    db.select({ id: tagScans.id, code: tagScans.code, source: tagScans.source, purpose: tagScans.purpose, at: tagScans.scannedAt })
      .from(tagScans).where(eq(tagScans.organizationId, s.orgId)).orderBy(desc(tagScans.id)).limit(30),
    db.select({ id: assetTags.id, code: assetTags.code, type: assetTags.tagType, asset: assets.name, tag: assets.assetTag })
      .from(assetTags).leftJoin(assets, eq(assets.id, assetTags.taggableId))
      .where(and(eq(assetTags.organizationId, s.orgId), isNull(assetTags.deletedAt))).orderBy(desc(assetTags.id)).limit(30),
    db.select({ id: assets.id, name: assets.name, tag: assets.assetTag }).from(assets)
      .where(and(eq(assets.organizationId, s.orgId), isNull(assets.deletedAt))).orderBy(asc(assets.name)),
  ]);

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center gap-3">
        <div>
          <h1 className="text-xl font-bold">RFID, NFC & Portais</h1>
          <p className="text-sm text-muted-foreground">
            Etiquetas eletrônicas e leituras de coletores, portais e celular.
          </p>
        </div>
        <Button asChild variant="outline" className="ml-auto">
          <Link href="/rfid/dispositivos"><Radio size={16} /> Coletores e portais</Link>
        </Button>
      </div>

      <Card className="border-primary/30 bg-accent/40 p-4">
        <h2 className="mb-1 text-sm font-semibold">O que o celular consegue ler</h2>
        <ul className="flex flex-col gap-1 text-sm text-muted-foreground">
          <li>• <b className="text-foreground">NFC / RFID HF (13,56 MHz)</b> — sim, no Android com Chrome ou Edge e conexão <b>https</b>. Use o cartão abaixo.</li>
          <li>• <b className="text-foreground">QR e código de barras</b> — sim, pela câmera, em <a href="/scan" className="text-primary hover:underline">Escanear</a>.</li>
          <li>• <b className="text-foreground">RFID UHF (860–960 MHz)</b> — <b>não</b> por celular. Use um coletor ou portal em <Link href="/rfid/dispositivos" className="text-primary hover:underline">Coletores e portais</Link>, que lê a sala inteira e alimenta o inventário de uma vez.</li>
          <li>• <b className="text-foreground">iPhone</b> — o Safari não abre o NFC para páginas web; só QR pela câmera.</li>
        </ul>
      </Card>

      <div className="grid gap-4 lg:grid-cols-2">
        <NfcReader modo="consultar" />
        <NfcReader modo="preencher" campoDestino="code" />
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <Card className="p-4">
          <h2 className="mb-3 flex items-center gap-2 text-sm font-semibold"><Tag size={16} /> Vincular etiqueta RFID a um ativo</h2>
          <form action={registerTagAction} className="flex flex-col gap-2">
            <Field label="Ativo" htmlFor="taggableId" required>
              <Select id="taggableId" name="taggableId" required defaultValue=""><option value="" disabled>Selecione…</option>
                {assetOptions.map((a) => <option key={a.id} value={a.id}>{a.name} ({a.tag})</option>)}</Select>
            </Field>
            <Field label="Código da etiqueta" htmlFor="code" required><Input id="code" name="code" required placeholder="E2000017…" /></Field>
            <Field label="Tipo" htmlFor="tagType"><Select id="tagType" name="tagType" defaultValue="rfid_uhf">
              <option value="rfid_uhf">RFID UHF</option><option value="rfid_hf">RFID HF</option><option value="nfc">NFC</option><option value="barcode">Código de barras</option><option value="qr">QR</option>
            </Select></Field>
            <Button type="submit" size="sm">Vincular</Button>
          </form>
        </Card>

        <Card className="p-4">
          <h2 className="mb-3 flex items-center gap-2 text-sm font-semibold"><Radio size={16} /> Registrar leitura manualmente</h2>
          <p className="mb-2 text-xs text-muted-foreground">
            Para testar sem hardware, ou lançar à mão uma leitura que o coletor não conseguiu enviar.
          </p>
          <form action={simulateScanAction} className="flex flex-col gap-2">
            <Field label="Código lido" htmlFor="scode" required><Input id="scode" name="code" required placeholder="SIGPAT-0001 ou E2000017…" /></Field>
            <Field label="Propósito" htmlFor="purpose"><Select id="purpose" name="purpose" defaultValue="lookup">
              <option value="lookup">Consulta</option><option value="movement">Movimentação</option><option value="inventory">Inventário</option>
            </Select></Field>
            <Button type="submit" size="sm" variant="outline">Registrar leitura</Button>
          </form>
        </Card>
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <Card className="overflow-hidden">
          <h2 className="border-b px-4 py-3 text-sm font-semibold">Etiquetas RFID vinculadas ({tags.length})</h2>
          <ul className="divide-y text-sm">
            {tags.length === 0 && <li className="px-4 py-3 text-muted-foreground">Nenhuma etiqueta vinculada.</li>}
            {tags.map((t) => (
              <li key={t.id} className="flex items-center gap-2 px-4 py-2">
                <Badge color="#0d9488">{t.type}</Badge>
                <span className="font-mono text-xs">{t.code}</span>
                <span className="ml-auto text-xs text-muted-foreground">{t.asset} {t.tag}</span>
              </li>
            ))}
          </ul>
        </Card>

        <Card className="overflow-hidden">
          <h2 className="border-b px-4 py-3 text-sm font-semibold">Leituras recentes</h2>
          <ul className="divide-y text-sm">
            {scans.length === 0 && <li className="px-4 py-3 text-muted-foreground">Nenhuma leitura ainda.</li>}
            {scans.map((sc) => (
              <li key={sc.id} className="flex items-center gap-2 px-4 py-2">
                <span className="font-mono text-xs">{sc.code}</span>
                <Badge color="#6b7280">{sc.purpose}</Badge>
                <span className="ml-auto text-xs text-muted-foreground">{sc.source} · {formatDateTime(sc.at)}</span>
              </li>
            ))}
          </ul>
        </Card>
      </div>
    </div>
  );
}
