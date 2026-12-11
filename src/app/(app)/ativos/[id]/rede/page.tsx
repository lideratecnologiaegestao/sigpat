import Link from "next/link";
import { notFound } from "next/navigation";
import { and, eq, isNull } from "drizzle-orm";
import { db } from "@/db";
import { assets } from "@/db/schema";
import { requireUserComEscopo } from "@/lib/auth";
import { can } from "@/lib/rbac";
import { modoDoItem } from "@/modules/escopo";
import { perfilDoBem, opcoesDeIntermediario, responsaveisPossiveis } from "@/modules/rede";
import { PLATAFORMAS, VELOCIDADES_SERIAIS } from "@/lib/rede/plataformas";
import { Alert, Button, Card } from "@/components/ui";
import { Field, Input, Select, Textarea } from "@/components/form";
import { SemPermissao } from "@/components/sem-permissao";
import { ConfirmButton } from "@/components/confirm-button";
import { salvarPerfilAction, removerPerfilAction } from "../../../rede/actions";
import { ChevronLeft } from "lucide-react";

export default async function PerfilDeRedePage({
  params, searchParams,
}: { params: Promise<{ id: string }>; searchParams: Promise<{ erro?: string }> }) {
  const { id } = await params;
  const { erro } = await searchParams;
  const { s, escopo } = await requireUserComEscopo();
  const assetId = Number(id);
  if (!(await can(s, "network:manage"))) return <SemPermissao permissao="network:manage" />;

  const [a] = await db.select({
    id: assets.id, name: assets.name, tag: assets.assetTag,
    locationId: assets.locationId, departmentId: assets.departmentId,
    companyId: assets.companyId, categoryId: assets.categoryId,
  }).from(assets).where(and(eq(assets.id, assetId), eq(assets.organizationId, s.orgId), isNull(assets.deletedAt)));
  if (!a) notFound();
  const modo = modoDoItem(escopo, a);
  if (modo === "fora") notFound();

  const voltar = (
    <Link href={`/ativos/${a.id}`} className="mb-1 inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground">
      <ChevronLeft size={14} /> {a.name}
    </Link>
  );
  if (modo !== "alterar") {
    return (
      <div className="flex flex-col gap-4">
        <div>{voltar}<h1 className="text-xl font-bold">Perfil de rede</h1></div>
        <Alert tone="info">Só consulta: este bem é de outra área. Quem cadastra o perfil de rede é a área responsável por ele.</Alert>
      </div>
    );
  }

  const [p, intermediarios, responsaveis] = await Promise.all([
    perfilDoBem(s.orgId, assetId),
    opcoesDeIntermediario(s.orgId, escopo, assetId),
    responsaveisPossiveis(s.orgId),
  ]);
  const data = (d: Date | null | undefined) => (d ? new Date(d).toISOString().slice(0, 10) : "");

  return (
    <div className="flex flex-col gap-4">
      {erro && <Alert tone="error">{erro}</Alert>}
      <div>
        {voltar}
        <h1 className="text-xl font-bold">Perfil de rede{a.tag ? ` — ${a.tag}` : ""}</h1>
        <p className="max-w-3xl text-sm text-muted-foreground">
          Como o técnico chega a este equipamento. Não há campo de senha: ela fica no cofre do computador do
          técnico (o app SIGPAT Rede). Aqui fica o nome da entrada no cofre, quem responde por ela e quando foi trocada.
        </p>
      </div>

      <Card className="max-w-3xl p-5">
        <form action={salvarPerfilAction} className="grid gap-4 sm:grid-cols-2" autoComplete="off">
          <input type="hidden" name="assetId" value={a.id} />
          <Field label="Plataforma" htmlFor="platform" required>
            <Select id="platform" name="platform" defaultValue={p?.platform ?? "generico"}>
              {PLATAFORMAS.map((x) => <option key={x.id} value={x.id}>{x.nome}</option>)}
            </Select>
          </Field>
          <Field label="Protocolo" htmlFor="protocol" required hint="Telnet manda login e senha sem cifra: use só onde não há SSH.">
            <Select id="protocol" name="protocol" defaultValue={p?.protocol ?? "ssh"}>
              <option value="ssh">SSH</option>
              <option value="telnet">Telnet</option>
              <option value="serial">Serial (cabo de console)</option>
            </Select>
          </Field>
          <Field label="Endereço de gerência" htmlFor="host" required hint="IP ou nome; na serial, a porta (COM3, /dev/ttyUSB0).">
            <Input id="host" name="host" defaultValue={p?.host ?? ""} required maxLength={255} className="font-mono" />
          </Field>
          <Field label="Porta" htmlFor="port" hint="Em branco: 22 no SSH, 23 no Telnet.">
            <Input id="port" name="port" type="number" min={1} max={65535} defaultValue={p?.port ?? ""} />
          </Field>
          <Field label="Velocidade serial" htmlFor="serialBaud" hint="Só na serial.">
            <Select id="serialBaud" name="serialBaud" defaultValue={String(p?.serialBaud ?? 9600)}>
              {VELOCIDADES_SERIAIS.map((v) => <option key={v} value={v}>{v} bps</option>)}
            </Select>
          </Field>
          <Field label="Usuário de login" htmlFor="username" hint="Só o nome do usuário.">
            <Input id="username" name="username" defaultValue={p?.username ?? ""} maxLength={128} autoComplete="off" />
          </Field>
          <Field label="Host intermediário" htmlFor="jumpProfileId" hint="Quando o equipamento só é alcançado passando por outro (SSH).">
            <Select id="jumpProfileId" name="jumpProfileId" defaultValue={p?.jumpProfileId ? String(p.jumpProfileId) : ""}>
              <option value="">— direto —</option>
              {intermediarios.map((j) => (
                <option key={j.id} value={j.id}>{j.bem}{j.tombamento ? ` (${j.tombamento})` : ""} — {j.host}</option>
              ))}
            </Select>
          </Field>
          <Field label="Impressão digital da chave do host" htmlFor="hostKeyFingerprint" hint="SHA256:… — o app confere no primeiro acesso.">
            <Input id="hostKeyFingerprint" name="hostKeyFingerprint" defaultValue={p?.hostKeyFingerprint ?? ""} className="font-mono text-xs" />
          </Field>
          <Field label="Credencial no cofre" htmlFor="credentialRef" hint="O NOME da entrada no cofre (ex.: switches-sede), nunca a senha.">
            <Input id="credentialRef" name="credentialRef" defaultValue={p?.credentialRef ?? ""} maxLength={255} autoComplete="off" />
          </Field>
          <Field label="Responsável pela credencial" htmlFor="credentialOwnerId">
            <Select id="credentialOwnerId" name="credentialOwnerId" defaultValue={p?.credentialOwnerId ? String(p.credentialOwnerId) : ""}>
              <option value="">—</option>
              {responsaveis.map((u) => <option key={u.id} value={u.id}>{u.name}</option>)}
            </Select>
          </Field>
          <Field label="Última troca da senha" htmlFor="credentialRotatedAt">
            <Input id="credentialRotatedAt" name="credentialRotatedAt" type="date" defaultValue={data(p?.credentialRotatedAt)} />
          </Field>
          <div className="flex flex-col gap-2 text-sm sm:col-span-2">
            <label className="flex items-center gap-2">
              <input type="checkbox" name="readOnly" defaultChecked={p?.readOnly ?? false} />
              Só consulta: o terminal não envia comandos de alteração a este equipamento
            </label>
            <label className="flex items-center gap-2">
              <input type="checkbox" name="legacyAlgorithms" defaultChecked={p?.legacyAlgorithms ?? false} />
              Aceitar algoritmos antigos de SSH (equipamento velho que não fala os atuais)
            </label>
          </div>
          <div className="sm:col-span-2">
            <Field label="Observações" htmlFor="notes">
              <Textarea id="notes" name="notes" rows={3} defaultValue={p?.notes ?? ""} />
            </Field>
          </div>
          <div className="flex gap-2 sm:col-span-2">
            <Button type="submit">Salvar</Button>
            <Button asChild variant="outline"><Link href={`/ativos/${a.id}`}>Cancelar</Link></Button>
          </div>
        </form>
      </Card>

      {p && (
        <Card className="max-w-3xl p-5">
          <h2 className="mb-2 text-sm font-semibold">Retirar o perfil</h2>
          <p className="mb-3 text-sm text-muted-foreground">
            O bem deixa de aparecer na lista da rede. Nada é apagado: o histórico continua na auditoria.
          </p>
          <form action={removerPerfilAction}>
            <input type="hidden" name="assetId" value={a.id} />
            <ConfirmButton variant="outline" message="Retirar o perfil de rede deste bem?">Retirar o perfil</ConfirmButton>
          </form>
        </Card>
      )}
    </div>
  );
}
