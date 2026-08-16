import Link from "next/link";
import { requireUser } from "@/lib/auth";
import { getOrgSettings } from "@/modules/org-settings";
import { dadosDaEntidade } from "@/modules/contabil";
import { NATUREZAS, REGIMES } from "@/db/planos-de-contas";
import { Button, Card } from "@/components/ui";
import { Field, Input, Select } from "@/components/form";
import { savePreferencesAction } from "./actions";
import { ChevronLeft, Eye, Calculator, Hash, Mail, Landmark, TrendingUp } from "lucide-react";

export default async function PreferenciasPage({ searchParams }: { searchParams: Promise<{ ok?: string; erro?: string }> }) {
  const s = await requireUser();
  const [settings, entidade, sp] = await Promise.all([getOrgSettings(s.orgId), dadosDaEntidade(s.orgId), searchParams]);

  return (
    <div className="flex flex-col gap-4">
      <div>
        <Link href="/config" className="mb-1 inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground"><ChevronLeft size={14} /> Configurações</Link>
        <h1 className="text-xl font-bold">Preferências da organização</h1>
        <p className="text-sm text-muted-foreground">Ajustes de exibição e comportamento do sistema.</p>
      </div>

      {sp.ok && <p className="max-w-xl rounded-md border border-green-600/30 bg-green-600/10 px-3 py-2 text-sm text-green-700 dark:text-green-400">{sp.ok}</p>}
      {sp.erro && <p className="max-w-xl rounded-md border border-destructive/30 bg-destructive/10 px-3 py-2 text-sm text-destructive">{sp.erro}</p>}

      <Card className="max-w-xl p-5">
        <form action={savePreferencesAction} className="flex flex-col gap-4">
          <label className="flex items-start gap-3">
            <input type="checkbox" name="showValues" defaultChecked={settings.showValues} className="mt-1 h-4 w-4" />
            <span>
              <span className="flex items-center gap-1.5 font-medium"><Eye size={15} /> Exibir valores dos bens</span>
              <span className="mt-0.5 block text-sm text-muted-foreground">
                Quando desmarcado, o sistema oculta custos, valores de aquisição/venais e o patrimônio total —
                mantendo apenas o controle dos bens. Ideal para organizações que não registram valores.
              </span>
            </span>
          </label>
          <label className="flex items-start gap-3 border-t pt-4">
            <input type="checkbox" name="twoFactorMath" defaultChecked={settings.twoFactorMath} className="mt-1 h-4 w-4" />
            <span>
              <span className="flex items-center gap-1.5 font-medium"><Calculator size={15} /> Confirmação em duas etapas</span>
              <span className="mt-0.5 block text-sm text-muted-foreground">
                Depois da senha, o sistema pede o resultado de uma conta simples (ex.: 7 + 12) antes de
                concluir a entrada. Vale para todos os usuários desta organização.
              </span>
            </span>
          </label>

          <div className="border-t pt-4">
            <span className="flex items-center gap-1.5 font-medium"><Hash size={15} /> Numeração dos bens</span>
            <p className="mt-0.5 text-sm text-muted-foreground">
              Como o sistema monta o número de tombamento quando ele é gerado automaticamente —
              no cadastro, no lote e na folha de etiquetas.
            </p>
            <label className="mt-3 flex items-start gap-3">
              <input type="checkbox" name="tombamentoUsaPrefixo" defaultChecked={settings.tombamentoUsaPrefixo} className="mt-1 h-4 w-4" />
              <span>
                <span className="font-medium">Usar prefixo antes do número</span>
                <span className="mt-0.5 block text-sm text-muted-foreground">
                  Marcado, a etiqueta sai como <code className="font-mono">{settings.tombamentoPrefixo}-{"0".repeat(settings.tombamentoDigitos - 1)}1</code>.
                  Desmarcado, sai só o número: <code className="font-mono">{"0".repeat(settings.tombamentoDigitos - 1)}1</code> —
                  é como muita entidade tomba, e o campo de prefixo passa a poder ficar vazio nas demais telas.
                </span>
              </span>
            </label>
            <div className="mt-3 grid gap-3 pl-7 sm:grid-cols-2">
              <Field label="Prefixo" htmlFor="tombamentoPrefixo" hint="Letras, números e _ — sai em maiúsculas.">
                <Input id="tombamentoPrefixo" name="tombamentoPrefixo" defaultValue={settings.tombamentoPrefixo}
                  maxLength={16} className="font-mono" />
              </Field>
              <Field label="Dígitos do número" htmlFor="tombamentoDigitos" hint="Quantas casas, com zeros à esquerda.">
                <Input id="tombamentoDigitos" name="tombamentoDigitos" type="number" min="1" max="8"
                  defaultValue={settings.tombamentoDigitos} />
              </Field>
            </div>
            <p className="mt-2 pl-7 text-xs text-muted-foreground">
              Mudar isto vale para os <b>próximos</b> números. As etiquetas já emitidas continuam
              como estão — tombo não se reescreve, é o que liga a plaqueta na parede ao registro.
            </p>
            <p className="mt-2 pl-7 text-sm">
              <Link href="/config/numeracao" className="font-medium text-primary hover:underline">
                Faixa de tombamento por unidade →
              </Link>{" "}
              <span className="text-muted-foreground">
                Numa rede, cada filial numera dentro do seu bloco da mesma sequência.
              </span>
            </p>
          </div>

          <div className="border-t pt-4">
            <label className="flex items-start gap-3">
              <input type="checkbox" name="alertsEnabled" defaultChecked={settings.alertsEnabled} className="mt-1 h-4 w-4" />
              <span>
                <span className="flex items-center gap-1.5 font-medium"><Mail size={15} /> Resumo de pendências por e-mail</span>
                <span className="mt-0.5 block text-sm text-muted-foreground">
                  Envia devoluções atrasadas, manutenções vencidas, licenças a vencer e estoque baixo
                  para os endereços abaixo. No máximo um resumo por dia, e nada é enviado quando não há pendências.
                </span>
              </span>
            </label>
            <label className="mt-3 flex flex-col gap-1 pl-7 text-sm">
              <span className="font-medium">Destinatários</span>
              <input name="alertEmails" defaultValue={settings.alertEmails ?? ""}
                placeholder="patrimonio@entidade.org, diretoria@entidade.org"
                className="h-9 rounded-md border bg-background px-3 text-sm" />
              <span className="text-xs text-muted-foreground">Separe por vírgula. Requer SMTP configurado no servidor.</span>
            </label>
          </div>

          <div className="border-t pt-4">
            <label className="flex items-start gap-3">
              <input type="checkbox" name="contabilAtivo" defaultChecked={settings.contabilAtivo} className="mt-1 h-4 w-4" />
              <span>
                <span className="flex items-center gap-1.5 font-medium"><Landmark size={15} /> Módulo contábil</span>
                <span className="mt-0.5 block text-sm text-muted-foreground">
                  Desligado, o sistema funciona só como controle de patrimônio — nada muda em relação
                  ao uso atual. Ligado, habilita plano de contas, depreciação mensal, reavaliação por
                  índices, relatório de bens com valores atuais e prestação de contas.
                </span>
              </span>
            </label>

            <div className="mt-3 grid gap-3 pl-7 sm:grid-cols-2">
              <Field label="Natureza jurídica" htmlFor="naturezaJuridica"
                hint="Determina o plano de contas da entidade.">
                <Select id="naturezaJuridica" name="naturezaJuridica" defaultValue={entidade?.natureza ?? "outra"}>
                  {NATUREZAS.map((n) => <option key={n.valor} value={n.valor}>{n.rotulo}</option>)}
                </Select>
              </Field>
              <Field label="Regime tributário" htmlFor="regimeTributario">
                <Select id="regimeTributario" name="regimeTributario" defaultValue={entidade?.regime ?? "simples"}>
                  {REGIMES.map((r) => <option key={r.valor} value={r.valor}>{r.rotulo}</option>)}
                </Select>
              </Field>
            </div>

            <label className="mt-3 flex items-start gap-3 pl-7">
              <input type="checkbox" name="reavaliacaoAutomatica" defaultChecked={settings.reavaliacaoAutomatica} className="mt-1 h-4 w-4" />
              <span>
                <span className="flex items-center gap-1.5 font-medium"><TrendingUp size={15} /> Reavaliação automática</span>
                <span className="mt-0.5 block text-sm text-muted-foreground">
                  No fechamento de cada mês, corrige o valor dos bens pelo índice ligado à categoria
                  (IPCA, INCC, FIPE…). O valor corrigido é <b>gerencial</b> — serve para seguro e reposição.
                  A Lei 11.638/07 vedou a reavaliação no balanço, então o valor contábil legal
                  (custo − depreciação) continua sendo apurado e exibido lado a lado.
                </span>
              </span>
            </label>
          </div>

          <div><Button type="submit">Salvar preferências</Button></div>
        </form>
      </Card>
    </div>
  );
}
