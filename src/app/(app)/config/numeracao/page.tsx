import Link from "next/link";
import { ChevronLeft, Hash, Info } from "lucide-react";
import { requireUser } from "@/lib/auth";
import { assertCan } from "@/lib/rbac";
import { getOrgSettings, prefixoDaOrg } from "@/modules/org-settings";
import { usoDasFaixas } from "@/modules/numeracao";
import { formatarTag } from "@/lib/tombo";
import { formatInteiro } from "@/lib/utils";
import { Alert, Badge, Button, Card } from "@/components/ui";
import { salvarFaixasAction } from "./actions";

export const dynamic = "force-dynamic";
export const metadata = { title: "Numeração dos bens" };

export default async function NumeracaoPage({ searchParams }: { searchParams: Promise<{ ok?: string; erro?: string }> }) {
  const s = await requireUser();
  await assertCan(s, "location:view");
  const [sp, settings] = await Promise.all([searchParams, getOrgSettings(s.orgId)]);
  const prefixo = prefixoDaOrg(settings);
  // o bloco conta a série da entidade: etiqueta de outra série não gasta número dele
  const unidades = await usoDasFaixas(s.orgId, prefixo);
  const dig = settings.tombamentoDigitos;
  // A árvore é o que dá sentido à grade: quem tem bloco cobre também as salas
  // abaixo dele, e ver isso indentado evita configurar sala a sala.
  const filhos = new Map<number | null, typeof unidades>();
  for (const u of unidades) {
    const lista = filhos.get(u.parentId) ?? [];
    lista.push(u);
    filhos.set(u.parentId, lista);
  }
  const emOrdem: { u: (typeof unidades)[number]; nivel: number }[] = [];
  const descer = (pai: number | null, nivel: number) => {
    for (const u of filhos.get(pai) ?? []) {
      emOrdem.push({ u, nivel });
      descer(u.id, nivel + 1);
    }
  };
  descer(null, 0);
  // unidade órfã (pai fora da abrangência ou apagado) não pode sumir da grade
  for (const u of unidades) if (!emOrdem.some((e) => e.u.id === u.id)) emOrdem.push({ u, nivel: 0 });

  const comBloco = unidades.filter((u) => u.de != null);
  const campo = "h-9 w-full rounded-md border bg-background px-2 text-sm tabular-nums outline-none focus-visible:ring-2 focus-visible:ring-ring";

  return (
    <div className="flex flex-col gap-4">
      <div>
        <Link href="/config" className="mb-1 inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground">
          <ChevronLeft size={14} /> Configurações
        </Link>
        <h1 className="flex items-center gap-2 text-xl font-bold"><Hash size={20} /> Numeração dos bens</h1>
        <p className="text-sm text-muted-foreground">
          Faixa reservada de tombamento para cada unidade.
        </p>
      </div>

      {sp.ok && <Alert tone="success">{sp.ok}</Alert>}
      {sp.erro && <Alert tone="error">{sp.erro}</Alert>}

      <Card className="max-w-3xl p-4 text-sm">
        <p className="flex items-start gap-2">
          <Info size={15} className="mt-0.5 shrink-0 text-muted-foreground" />
          <span>
            Numa rede, a numeração é <b>uma só</b> para a entidade inteira e é o próprio número que
            diz de quem é o bem: a primeira filial tomba de {formatarTag(prefixo, 1, dig)} a{" "}
            {formatarTag(prefixo, 9999, dig)}, a segunda de {formatarTag(prefixo, 10000, dig)} em
            diante, e assim por diante. Sem os blocos, duas unidades numerando ao mesmo tempo
            brigariam pelo mesmo número.
          </span>
        </p>
        <ul className="mt-3 flex list-disc flex-col gap-1 pl-6 text-muted-foreground">
          <li>Unidade <b className="text-foreground">sem faixa</b> segue a sequência geral da entidade.</li>
          <li>O bloco de uma filial vale também para as <b className="text-foreground">salas abaixo dela</b> — não é preciso configurar sala a sala.</li>
          <li>As faixas <b className="text-foreground">não podem se cruzar</b>: numa sequência única cada número é de uma unidade só.</li>
          <li>
            O prefixo e a quantidade de dígitos ficam em{" "}
            <Link href="/config/preferencias" className="font-medium text-primary hover:underline">Preferências</Link>.
            Hoje: {prefixo ? <>prefixo <code className="font-mono">{prefixo}</code></> : <b>sem prefixo</b>}, {dig} dígitos —
            exemplo <code className="font-mono">{formatarTag(prefixo, 42, dig)}</code>.
          </li>
        </ul>
      </Card>

      <form action={salvarFaixasAction}>
        <Card className="max-w-3xl overflow-x-auto p-0">
          <table className="w-full text-sm">
            <thead className="border-b bg-muted/50 text-left">
              <tr>
                <th className="px-3 py-2 font-semibold">Unidade</th>
                <th className="w-28 px-3 py-2 font-semibold">De</th>
                <th className="w-28 px-3 py-2 font-semibold">Até</th>
                <th className="px-3 py-2 font-semibold">Situação</th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {emOrdem.map(({ u, nivel }) => (
                <tr key={u.id} className="align-middle">
                  <td className="px-3 py-1.5">
                    <span style={{ paddingLeft: nivel * 14 }} className="inline-block">
                      {nivel > 0 && <span className="mr-1 text-muted-foreground">└</span>}
                      {u.nome}
                    </span>
                  </td>
                  <td className="px-3 py-1.5">
                    <input name={`de-${u.id}`} defaultValue={u.de ?? ""} inputMode="numeric"
                      placeholder="—" className={campo} />
                  </td>
                  <td className="px-3 py-1.5">
                    <input name={`ate-${u.id}`} defaultValue={u.ate ?? ""} inputMode="numeric"
                      placeholder="—" className={campo} />
                  </td>
                  <td className="px-3 py-1.5 text-xs">
                    {u.de == null ? (
                      <span className="text-muted-foreground">segue a sequência geral</span>
                    ) : u.proximo == null ? (
                      <Badge color="#dc2626">bloco esgotado</Badge>
                    ) : (
                      <span className="tabular-nums text-muted-foreground">
                        {formatInteiro(u.usados)} de {formatInteiro(u.total ?? 0)} usados · próximo{" "}
                        <b className="font-mono text-foreground">{formatarTag(prefixo, u.proximo, dig)}</b>
                      </span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </Card>

        <div className="mt-3 flex items-center gap-3">
          <Button type="submit">Salvar grade</Button>
          <span className="text-sm text-muted-foreground">
            {comBloco.length === 0
              ? "Nenhuma unidade com bloco próprio."
              : `${comBloco.length} unidade(s) com bloco próprio.`}
          </span>
        </div>
      </form>

      <p className="max-w-3xl text-xs text-muted-foreground">
        Mudar a grade vale para os <b>próximos</b> números. Os bens já tombados ficam com o número
        que receberam — é ele que liga a plaqueta na parede ao registro, e reescrevê-lo quebraria
        essa ligação. Bem transferido de filial também mantém o tombo de origem: o número conta a
        história de onde ele entrou, não de onde está hoje.
      </p>
    </div>
  );
}
