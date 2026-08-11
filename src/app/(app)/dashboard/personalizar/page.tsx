import Link from "next/link";
import { ChevronLeft, ChevronUp, ChevronDown, Plus, X, RotateCcw, Link2 } from "lucide-react";
import { requireUser } from "@/lib/auth";
import { painelDe, cartoesPermitidos, CARTAO_POR_CHAVE } from "@/modules/painel";
import { getOrgSettings } from "@/modules/org-settings";
import { gruposVisiveis } from "@/components/nav-items";
import { loadPermissions } from "@/lib/rbac";
import { Button, Card } from "@/components/ui";
import {
  incluirCartaoAction, removerCartaoAction, moverCartaoAction,
  restaurarPainelAction, criarAtalhoAction, removerAtalhoAction,
} from "./actions";

export const metadata = { title: "Personalizar o painel" };

export default async function PersonalizarPage({ searchParams }: { searchParams: Promise<{ ok?: string }> }) {
  const s = await requireUser();
  const [painel, permitidos, settings, sp] = await Promise.all([
    painelDe(s), cartoesPermitidos(s), getOrgSettings(s.orgId), searchParams,
  ]);

  const noPainel = painel.cartoes;
  const fora = permitidos.filter((c) => !noPainel.includes(c.chave));
  // Atalho só para tela que a pessoa abre — a lista é a mesma do menu.
  const permissoes = s.isSuperAdmin ? [] : [...(await loadPermissions(s.userId))];
  const telas = gruposVisiveis(
    { contabil: settings.contabilAtivo }, settings.menuRotulos,
    { permissoes, irrestrito: s.isSuperAdmin },
  );

  return (
    <div className="flex max-w-4xl flex-col gap-5">
      <div>
        <Link href="/dashboard" className="mb-1 inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground">
          <ChevronLeft size={14} /> Painel
        </Link>
        <h1 className="text-xl font-bold">Personalizar o painel</h1>
        <p className="text-sm text-muted-foreground">
          Escolha o que aparece, em que ordem, e crie atalhos para as telas que você mais usa.
          A escolha é sua — não muda o painel de mais ninguém.
        </p>
      </div>

      {sp.ok && (
        <p className="rounded-md border border-green-600/30 bg-green-600/10 px-3 py-2 text-sm font-medium text-green-800 dark:text-green-400">
          {sp.ok}
        </p>
      )}

      <Card className="p-4">
        <h2 className="mb-1 text-sm font-bold">No seu painel</h2>
        <p className="mb-3 text-xs text-muted-foreground">
          {painel.padrao
            ? "Você ainda não mexeu: esta é a lista padrão do seu grupo. Qualquer ajuste passa a valer só para você."
            : `${noPainel.length} cartão(ões) escolhido(s) por você.`}
        </p>

        <ul className="flex flex-col gap-2">
          {noPainel.length === 0 && (
            <li className="py-2 text-sm text-muted-foreground">Nenhum cartão. Inclua abaixo.</li>
          )}
          {noPainel.map((chave, i) => {
            const def = CARTAO_POR_CHAVE.get(chave);
            if (!def) return null;
            return (
              <li key={chave} className="flex items-center gap-2 rounded-md border p-2">
                <span className="w-6 shrink-0 text-center text-xs font-bold tabular-nums text-muted-foreground">
                  {i + 1}
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block text-sm font-semibold">{def.titulo}</span>
                  <span className="block text-xs text-muted-foreground">{def.descricao}</span>
                </span>
                <form action={moverCartaoAction}>
                  <input type="hidden" name="chave" value={chave} />
                  <input type="hidden" name="direcao" value="cima" />
                  <button type="submit" disabled={i === 0} aria-label={`Mover ${def.titulo} para cima`}
                    className="grid h-8 w-8 place-items-center rounded-md border hover:bg-muted disabled:opacity-30">
                    <ChevronUp size={15} />
                  </button>
                </form>
                <form action={moverCartaoAction}>
                  <input type="hidden" name="chave" value={chave} />
                  <input type="hidden" name="direcao" value="baixo" />
                  <button type="submit" disabled={i === noPainel.length - 1} aria-label={`Mover ${def.titulo} para baixo`}
                    className="grid h-8 w-8 place-items-center rounded-md border hover:bg-muted disabled:opacity-30">
                    <ChevronDown size={15} />
                  </button>
                </form>
                <form action={removerCartaoAction}>
                  <input type="hidden" name="chave" value={chave} />
                  <button type="submit" aria-label={`Remover ${def.titulo}`}
                    className="grid h-8 w-8 place-items-center rounded-md border text-destructive hover:bg-destructive/10">
                    <X size={15} />
                  </button>
                </form>
              </li>
            );
          })}
        </ul>
      </Card>

      <Card className="p-4">
        <h2 className="mb-1 text-sm font-bold">Disponíveis para incluir</h2>
        <p className="mb-3 text-xs text-muted-foreground">
          A lista traz só o que o seu acesso alcança — cartão de módulo desligado ou de área que
          você não administra não aparece aqui.
        </p>
        {fora.length === 0 ? (
          <p className="text-sm text-muted-foreground">Você já está usando todos os cartões disponíveis.</p>
        ) : (
          <ul className="flex flex-col gap-2">
            {fora.map((def) => (
              <li key={def.chave} className="flex items-center gap-2 rounded-md border border-dashed p-2">
                <span className="min-w-0 flex-1">
                  <span className="block text-sm font-semibold">{def.titulo}</span>
                  <span className="block text-xs text-muted-foreground">{def.descricao}</span>
                </span>
                <form action={incluirCartaoAction}>
                  <input type="hidden" name="chave" value={def.chave} />
                  <Button type="submit" size="sm" variant="outline"><Plus size={14} /> Incluir</Button>
                </form>
              </li>
            ))}
          </ul>
        )}
      </Card>

      <Card className="p-4">
        <h2 className="mb-1 flex items-center gap-2 text-sm font-bold"><Link2 size={15} /> Meus atalhos</h2>
        <p className="mb-3 text-xs text-muted-foreground">
          Até 12 atalhos para as telas do sistema. Eles aparecem no cartão <strong>Meus atalhos</strong>.
        </p>

        {painel.atalhos.length > 0 && (
          <ul className="mb-3 flex flex-wrap gap-2">
            {painel.atalhos.map((a) => (
              <li key={a.href} className="flex items-center gap-1 rounded-md border py-1 pl-3 pr-1 text-sm">
                <span className="font-medium">{a.rotulo}</span>
                <span className="font-mono text-xs text-muted-foreground">{a.href}</span>
                <form action={removerAtalhoAction}>
                  <input type="hidden" name="href" value={a.href} />
                  <button type="submit" aria-label={`Remover atalho ${a.rotulo}`}
                    className="grid h-6 w-6 place-items-center rounded text-destructive hover:bg-destructive/10">
                    <X size={13} />
                  </button>
                </form>
              </li>
            ))}
          </ul>
        )}

        <form action={criarAtalhoAction} className="flex flex-col gap-2 sm:flex-row sm:items-end">
          <label className="flex flex-1 flex-col gap-1 text-xs">
            <span className="font-bold">Nome do atalho</span>
            <input name="rotulo" required maxLength={28} placeholder="Ex.: Instrumentos"
              className="h-9 rounded-md border bg-background px-2 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring" />
          </label>
          <label className="flex flex-1 flex-col gap-1 text-xs">
            <span className="font-bold">Tela</span>
            <select name="href" required defaultValue=""
              className="h-9 rounded-md border bg-background px-2 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring">
              <option value="" disabled>Selecione…</option>
              {telas.map((g) => (
                <optgroup key={g.chave} label={g.titulo || "Atalhos"}>
                  {g.itens.map((i) => <option key={i.href} value={i.href}>{i.label}</option>)}
                </optgroup>
              ))}
            </select>
          </label>
          <Button type="submit"><Plus size={15} /> Criar atalho</Button>
        </form>
      </Card>

      <form action={restaurarPainelAction}>
        <Button type="submit" variant="outline"><RotateCcw size={15} /> Voltar ao painel padrão do meu grupo</Button>
      </form>
    </div>
  );
}
