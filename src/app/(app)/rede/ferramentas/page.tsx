import Link from "next/link";
import { requireUser } from "@/lib/auth";
import { lerRede, lerIPv4, infoDaSubRede, dividirRede, quantasSubRedes, prefixoParaHosts, estaNaRede } from "@/lib/rede/netcalc";
import { lerMac, formatarMac, naturezaDoMac, acharMacsNoTexto, FORMATOS_MAC } from "@/lib/rede/mac";
import { Alert, Button, Card } from "@/components/ui";
import { Field, Input, Textarea } from "@/components/form";
import { ChevronLeft, Calculator, Fingerprint } from "lucide-react";

/**
 * Ferramentas de TI (FR-03): calculadora de sub-rede e conversor de MAC.
 *
 * Tudo é calculado aqui no servidor, a partir dos campos do formulário (GET):
 * o link pode ser copiado para um colega, e o código vindo do NetAdminDesk não
 * vai para o navegador.
 */

const LIMITE_TEXTO = 8000;

function Linha({ rotulo, valor, mono = true }: { rotulo: string; valor: React.ReactNode; mono?: boolean }) {
  return (
    <div className="flex justify-between gap-4 border-b py-1.5 text-sm last:border-0">
      <dt className="text-muted-foreground">{rotulo}</dt>
      <dd className={mono ? "text-right font-mono" : "text-right"}>{valor}</dd>
    </div>
  );
}

const numero = (n: number) => n.toLocaleString("pt-BR");

export default async function FerramentasDeRedePage({
  searchParams,
}: { searchParams: Promise<{ rede?: string; dividir?: string; hosts?: string; conferir?: string; mac?: string; texto?: string }> }) {
  const sp = await searchParams;
  await requireUser();

  // ----- calculadora
  const entrada = (sp.rede ?? "").slice(0, 64);
  const lida = entrada ? lerRede(entrada) : null;
  const info = lida && !("erro" in lida) ? infoDaSubRede(lida.ip, lida.prefixo) : null;
  const novoPrefixo = Number((sp.dividir ?? "").replace("/", ""));
  type Divisao = { erro: string } | { linhas: ReturnType<typeof dividirRede>; total: number };
  const divisao: Divisao | null = info && lida && !("erro" in lida) && sp.dividir
    ? (Number.isInteger(novoPrefixo) && novoPrefixo >= lida.prefixo && novoPrefixo <= 32
      ? { linhas: dividirRede(lida.ip, lida.prefixo, novoPrefixo, 256), total: quantasSubRedes(lida.prefixo, novoPrefixo) }
      : { erro: `O novo prefixo precisa ficar entre /${lida.prefixo} e /32.` })
    : null;
  const hosts = Number(sp.hosts);
  const porHosts = sp.hosts && Number.isInteger(hosts) && hosts > 0 && hosts <= 2 ** 31 ? prefixoParaHosts(hosts) : null;
  const conferir = sp.conferir ? lerIPv4(sp.conferir.slice(0, 32)) : null;

  // ----- MAC
  const mac = sp.mac ? lerMac(sp.mac.slice(0, 32)) : null;
  const texto = (sp.texto ?? "").slice(0, LIMITE_TEXTO);
  const achados = texto ? acharMacsNoTexto(texto) : [];
  const unicos = [...new Map(achados.map((a) => [a.hex, a])).values()];

  return (
    <div className="flex flex-col gap-4">
      <div>
        <Link href="/rede" className="mb-1 inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground">
          <ChevronLeft size={14} /> Rede
        </Link>
        <h1 className="text-xl font-bold">Ferramentas de TI</h1>
        <p className="text-sm text-muted-foreground">Calculadora de sub-rede IPv4 e conversor de endereço MAC. Nada aqui é gravado.</p>
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <Card className="flex flex-col gap-4 p-5">
          <h2 className="flex items-center gap-2 text-sm font-semibold"><Calculator size={16} /> Sub-rede IPv4</h2>
          <form className="grid gap-3 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <Field label="Endereço e máscara" htmlFor="rede" hint="10.0.5.17/26 · 10.0.5.17 255.255.255.192 · 10.0.5.0 0.0.0.63 (wildcard de ACL)">
                <Input id="rede" name="rede" defaultValue={entrada} className="font-mono" maxLength={64} />
              </Field>
            </div>
            <Field label="Dividir em /" htmlFor="dividir" hint="Prefixo das sub-redes (opcional).">
              <Input id="dividir" name="dividir" type="number" min={0} max={32} defaultValue={sp.dividir ?? ""} />
            </Field>
            <Field label="Este IP está na rede?" htmlFor="conferir" hint="Opcional.">
              <Input id="conferir" name="conferir" defaultValue={sp.conferir ?? ""} className="font-mono" maxLength={32} />
            </Field>
            <Field label="Quantos hosts preciso?" htmlFor="hosts" hint="Diz o menor prefixo que comporta.">
              <Input id="hosts" name="hosts" type="number" min={1} defaultValue={sp.hosts ?? ""} />
            </Field>
            <div className="flex items-end"><Button type="submit">Calcular</Button></div>
            {/* mantém o que está no conversor de MAC */}
            {sp.mac && <input type="hidden" name="mac" value={sp.mac} />}
          </form>

          {lida && "erro" in lida && <Alert tone="error">{lida.erro}</Alert>}
          {porHosts != null && (
            <Alert tone="info">
              Para {numero(hosts)} host(s): <b className="font-mono">/{porHosts}</b> ({numero(Math.max(2 ** (32 - porHosts) - 2, 0))} utilizáveis).
            </Alert>
          )}
          {info && (
            <dl>
              <Linha rotulo="Rede" valor={`${info.rede}/${info.prefixo}`} />
              <Linha rotulo="Máscara" valor={info.mascara} />
              <Linha rotulo="Wildcard (ACL)" valor={info.wildcard} />
              <Linha rotulo="Broadcast" valor={info.broadcast} />
              <Linha rotulo="Primeiro host" valor={info.primeiroHost} />
              <Linha rotulo="Último host" valor={info.ultimoHost} />
              <Linha rotulo="Hosts utilizáveis" valor={numero(info.hosts)} />
              <Linha rotulo="Total de endereços" valor={numero(info.total)} />
              <Linha rotulo="Tipo do endereço" valor={info.tipo} mono={false} />
            </dl>
          )}
          {info?.ipEspecial && (
            <Alert tone="info">
              {info.ip} é o endereço de {info.ipEspecial === "rede" ? "rede" : "broadcast"} desta sub-rede: não se configura numa interface.
            </Alert>
          )}
          {info && sp.conferir && (conferir == null
            ? <Alert tone="error">{`"${sp.conferir}" não é um IPv4.`}</Alert>
            : <Alert tone={estaNaRede(conferir, lerIPv4(info.rede)!, info.prefixo) ? "success" : "info"}>
              {sp.conferir.trim()} {estaNaRede(conferir, lerIPv4(info.rede)!, info.prefixo) ? "está" : "NÃO está"} em {info.rede}/{info.prefixo}.
            </Alert>)}
          {divisao && "erro" in divisao && <Alert tone="error">{divisao.erro}</Alert>}
          {divisao && "linhas" in divisao && (
            <div className="overflow-hidden rounded-md border">
              <p className="border-b bg-muted/50 px-3 py-1.5 text-xs text-muted-foreground">
                {numero(divisao.total)} sub-rede(s) /{novoPrefixo}{divisao.total > divisao.linhas.length ? ` — mostrando as ${divisao.linhas.length} primeiras` : ""}
              </p>
              <div className="max-h-80 overflow-auto">
                <table className="w-full font-mono text-xs">
                  <thead className="sticky top-0 bg-muted text-left font-sans text-muted-foreground">
                    <tr><th scope="col" className="px-3 py-1.5 font-medium">Rede</th><th scope="col" className="px-3 py-1.5 font-medium">Hosts</th><th scope="col" className="px-3 py-1.5 font-medium">Broadcast</th></tr>
                  </thead>
                  <tbody>
                    {divisao.linhas.map((l) => (
                      <tr key={l.rede} className="border-t"><td className="px-3 py-1">{l.rede}</td><td className="px-3 py-1">{l.primeiro} – {l.ultimo}</td><td className="px-3 py-1">{l.broadcast}</td></tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </Card>

        <Card className="flex flex-col gap-4 p-5">
          <h2 className="flex items-center gap-2 text-sm font-semibold"><Fingerprint size={16} /> Endereço MAC</h2>
          <form className="flex flex-col gap-3">
            <Field label="MAC em qualquer formato" htmlFor="mac" hint="00:11:22:33:44:aa · 0011.2233.44aa · 0011-2233-44aa · 001122-3344aa">
              <Input id="mac" name="mac" defaultValue={sp.mac ?? ""} className="font-mono" maxLength={32} />
            </Field>
            <Field label="Ou cole a saída do equipamento" htmlFor="texto"
              hint={`Tabela MAC, ARP, DHCP… até ${numero(LIMITE_TEXTO)} caracteres. Os MACs são listados.`}>
              <Textarea id="texto" name="texto" rows={5} defaultValue={texto} className="font-mono text-xs" maxLength={LIMITE_TEXTO} />
            </Field>
            {sp.rede && <input type="hidden" name="rede" value={sp.rede} />}
            <div><Button type="submit">Converter</Button></div>
          </form>

          {sp.mac && !mac && <Alert tone="error">{`"${sp.mac}" não é um MAC reconhecido.`}</Alert>}
          {mac && (
            <dl>
              {FORMATOS_MAC.map((f) => (
                <Linha key={f.id} rotulo={f.quem} valor={formatarMac(mac, f.id)} />
              ))}
              <Linha rotulo="Fabricante (OUI)" valor={formatarMac(mac, "dois-pontos").slice(0, 8).toUpperCase()} />
              <Linha rotulo="Tipo" mono={false} valor={[
                naturezaDoMac(mac).grupo ? "grupo (multicast/broadcast)" : "individual",
                naturezaDoMac(mac).local ? "administrado localmente (aleatório ou virtual)" : "gravado pelo fabricante",
              ].join(" · ")} />
            </dl>
          )}
          {texto && (
            unicos.length === 0
              ? <Alert tone="info">Nenhum MAC encontrado no texto.</Alert>
              : (
                <div className="overflow-hidden rounded-md border">
                  <p className="border-b bg-muted/50 px-3 py-1.5 text-xs text-muted-foreground">{unicos.length} MAC(s) diferente(s)</p>
                  <ul className="max-h-60 overflow-auto font-mono text-xs">
                    {unicos.map((a) => (
                      <li key={a.hex} className="flex justify-between gap-3 border-t px-3 py-1 first:border-0">
                        <span>{formatarMac(a.hex, "dois-pontos")}</span>
                        <span className="text-muted-foreground">{formatarMac(a.hex, "cisco")}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )
          )}
        </Card>
      </div>
    </div>
  );
}
