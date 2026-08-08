import Link from "next/link";
import { requireUser } from "@/lib/auth";
import { Alert, Badge, Button, Card } from "@/components/ui";
import { Field, Input } from "@/components/form";
import { listarTudo, usoDoDominio } from "@/modules/tipos";
import {
  criarTipoAction, renomearTipoAction, moverTipoAction,
  alternarTipoAction, definirPadraoAction, instalarTiposAction,
} from "./actions";
import { ChevronLeft, ChevronUp, ChevronDown, Lock, Plus, Star, RefreshCw } from "lucide-react";

export default async function TiposPage({
  searchParams,
}: { searchParams: Promise<{ d?: string; ok?: string; erro?: string }> }) {
  const s = await requireUser();
  const sp = await searchParams;
  const listas = await listarTudo(s.orgId);
  const atual = listas.find((l) => l.dominio === sp.d) ?? listas[0];
  const uso = await usoDoDominio(s.orgId, atual.dominio);

  const editaveis = listas.filter((l) => l.editavel);
  const doSistema = listas.filter((l) => !l.editavel);

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-start gap-3">
        <div>
          <Link href="/config" className="mb-1 inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground">
            <ChevronLeft size={14} /> Configurações
          </Link>
          <h1 className="text-xl font-bold">Listas do sistema</h1>
          <p className="text-sm text-muted-foreground">
            Tipos de pessoa, de local, de veículo, de manutenção e demais classificações usadas nos formulários.
          </p>
        </div>
        <form action={instalarTiposAction} className="ml-auto">
          <input type="hidden" name="dominio" value={atual.dominio} />
          <Button variant="outline" size="sm" type="submit"><RefreshCw size={14} /> Conferir listas</Button>
        </form>
      </div>

      {sp.ok && <Alert tone="success">{sp.ok}</Alert>}
      {sp.erro && <Alert>{sp.erro}</Alert>}

      <div className="grid gap-4 lg:grid-cols-[19rem_1fr]">
        <Card className="h-fit overflow-hidden">
          <h2 className="border-b px-4 py-2 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
            Listas que você controla
          </h2>
          {editaveis.map((l) => (
            <Link key={l.dominio} href={`/config/tipos?d=${l.dominio}`}
              className={`flex items-center gap-2 border-b px-4 py-2.5 text-sm last:border-0 hover:bg-muted/50 ${l.dominio === atual.dominio ? "bg-accent font-medium" : ""}`}>
              <span className="flex-1">{l.titulo}</span>
              <span className="text-xs text-muted-foreground">{l.itens.filter((i) => i.ativo).length}</span>
            </Link>
          ))}
          <h2 className="border-y bg-muted/30 px-4 py-2 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
            Usadas pelo sistema
          </h2>
          {doSistema.map((l) => (
            <Link key={l.dominio} href={`/config/tipos?d=${l.dominio}`}
              className={`flex items-center gap-2 border-b px-4 py-2.5 text-sm last:border-0 hover:bg-muted/50 ${l.dominio === atual.dominio ? "bg-accent font-medium" : ""}`}>
              <Lock size={12} className="shrink-0 text-muted-foreground" />
              <span className="flex-1">{l.titulo}</span>
              <span className="text-xs text-muted-foreground">{l.itens.length}</span>
            </Link>
          ))}
        </Card>

        <div className="flex flex-col gap-4">
          <Card className="overflow-hidden">
            <div className="border-b px-4 py-3">
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="font-semibold">{atual.titulo}</h2>
                {!atual.editavel && <Badge color="#6b7280"><Lock size={11} /> códigos fixos</Badge>}
              </div>
              <p className="mt-0.5 text-sm text-muted-foreground">{atual.descricao}</p>
              <p className="mt-1 text-xs text-muted-foreground">Aparece em: {atual.onde}</p>
            </div>

            {!atual.editavel && (
              <p className="border-b bg-amber-500/5 px-4 py-3 text-sm">
                O sistema decide o que fazer a partir destes valores — uma reserva “em uso” não pode ser
                retirada de novo, uma sessão de inventário “encerrada” não aceita contagem. Por isso não é
                possível acrescentar nem desativar itens aqui. <b>Você pode reescrever os nomes</b>, e a tela
                passa a falar do jeito da casa sem que a regra mude por baixo.
              </p>
            )}

            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b bg-muted/50 text-left text-xs uppercase tracking-wide text-muted-foreground">
                    <th scope="col" className="px-3 py-2 font-medium">Ordem</th>
                    <th scope="col" className="px-3 py-2 font-medium">Nome exibido</th>
                    <th scope="col" className="px-3 py-2 font-medium">Código gravado</th>
                    <th scope="col" className="px-3 py-2 font-medium text-right">Em uso</th>
                    <th scope="col" className="px-3 py-2 font-medium">Situação</th>
                    <th scope="col" className="px-3 py-2 font-medium"><span className="sr-only">Ações</span></th>
                  </tr>
                </thead>
                <tbody>
                  {atual.itens.map((t) => (
                    <tr key={t.id} className={`border-b last:border-0 ${t.ativo ? "" : "bg-muted/20 text-muted-foreground"}`}>
                      <td className="px-3 py-2">
                        <div className="flex gap-0.5">
                          {(["cima", "baixo"] as const).map((dir) => (
                            <form key={dir} action={moverTipoAction}>
                              <input type="hidden" name="dominio" value={atual.dominio} />
                              <input type="hidden" name="id" value={t.id} />
                              <input type="hidden" name="direcao" value={dir} />
                              <Button variant="ghost" size="sm" type="submit" aria-label={dir === "cima" ? "Subir" : "Descer"}>
                                {dir === "cima" ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
                              </Button>
                            </form>
                          ))}
                        </div>
                      </td>
                      <td className="px-3 py-2" colSpan={2}>
                        <form action={renomearTipoAction} className="flex flex-wrap items-center gap-2">
                          <input type="hidden" name="dominio" value={atual.dominio} />
                          <input type="hidden" name="id" value={t.id} />
                          <Input name="rotulo" defaultValue={t.rotulo} className="h-8 w-48 text-sm" aria-label={`Nome de ${t.rotulo}`} />
                          <Input name="cor" type="color" defaultValue={t.cor ?? "#6b7280"} className="h-8 w-12 p-1" aria-label="Cor" />
                          <code className="rounded bg-muted px-1.5 py-0.5 font-mono text-xs text-muted-foreground">{t.codigo}</code>
                          <Button variant="outline" size="sm" type="submit">Salvar</Button>
                        </form>
                      </td>
                      <td className="px-3 py-2 text-right tabular-nums text-muted-foreground">{uso[t.codigo] ?? 0}</td>
                      <td className="px-3 py-2">
                        <div className="flex flex-wrap items-center gap-1">
                          {t.padrao && <Badge color="#2563eb"><Star size={10} /> padrão</Badge>}
                          {!t.ativo && <Badge color="#6b7280">desativado</Badge>}
                          {t.sistema && <Badge color="#94a3b8"><Lock size={10} /> sistema</Badge>}
                        </div>
                      </td>
                      <td className="px-3 py-2">
                        <div className="flex flex-wrap justify-end gap-1">
                          {!t.padrao && t.ativo && (
                            <form action={definirPadraoAction}>
                              <input type="hidden" name="dominio" value={atual.dominio} />
                              <input type="hidden" name="id" value={t.id} />
                              <Button variant="ghost" size="sm" type="submit">Tornar padrão</Button>
                            </form>
                          )}
                          {!t.sistema && (
                            <form action={alternarTipoAction}>
                              <input type="hidden" name="dominio" value={atual.dominio} />
                              <input type="hidden" name="id" value={t.id} />
                              <input type="hidden" name="ativo" value={t.ativo ? "0" : "1"} />
                              <Button variant="ghost" size="sm" type="submit"
                                className={t.ativo ? "text-destructive hover:bg-destructive/10" : undefined}>
                                {t.ativo ? "Desativar" : "Reativar"}
                              </Button>
                            </form>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Card>

          {atual.editavel && (
            <Card className="p-4">
              <h2 className="mb-3 flex items-center gap-2 text-sm font-semibold"><Plus size={16} /> Acrescentar a “{atual.titulo}”</h2>
              <form action={criarTipoAction} className="flex flex-wrap items-end gap-3">
                <input type="hidden" name="dominio" value={atual.dominio} />
                <Field label="Nome" htmlFor="rotulo" required
                  hint="O código de gravação é gerado a partir do nome e nunca muda depois.">
                  <Input id="rotulo" name="rotulo" required placeholder="Ex.: Líder de célula" className="w-64" />
                </Field>
                <Field label="Cor" htmlFor="cor"><Input id="cor" name="cor" type="color" defaultValue="#6b7280" className="h-9 w-14 p-1" /></Field>
                <Button type="submit">Acrescentar</Button>
              </form>
            </Card>
          )}

          <p className="text-xs text-muted-foreground">
            <b>Nome</b> é o que aparece na tela e pode ser reescrito quando quiser. <b>Código</b> é o que fica
            gravado em cada registro e não muda — é isso que permite renomear “Funcionário” para “Colaborador”
            sem reescrever o histórico. <b>Desativar</b> tira o tipo dos formulários, mas quem já foi gravado
            com ele continua sendo exibido normalmente.
          </p>
        </div>
      </div>
    </div>
  );
}
