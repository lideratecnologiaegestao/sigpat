"use client";
import Link from "next/link";
import { useActionState } from "react";
import { Alert, Badge, Button, Card } from "@/components/ui";
import { Field, Textarea } from "@/components/form";
import { ROTULO_DO_FORMATO } from "@/lib/rede/importar";
import { nomeDaPlataforma } from "@/lib/rede/plataformas";
import { ROTULO_DA_SITUACAO } from "@/lib/rede/situacao";
import { previaDaImportacaoAction, importarAction, type EstadoDaImportacao } from "../actions";

const inicio: EstadoDaImportacao = { etapa: "inicio" };

const COR: Record<string, string> = {
  novo: "#16a34a", atualizar: "#2563eb", "ja-tem-perfil": "#64748b",
};

export function Importador() {
  const [previa, verPrevia, lendo] = useActionState(previaDaImportacaoAction, inicio);
  const [feito, importar, gravando] = useActionState(importarAction, inicio);

  if (feito.etapa === "feito") {
    const r = feito.resultado;
    return (
      <Card className="flex max-w-3xl flex-col gap-3 p-5">
        <Alert tone="success">
          {r.criados} perfil(is) criado(s), {r.atualizados} atualizado(s), {r.pulados} linha(s) pulada(s)
          {r.intermediarios ? `, ${r.intermediarios} intermediário(s) ligado(s)` : ""}.
        </Alert>
        {r.avisos.length > 0 && (
          <ul className="list-disc pl-5 text-sm text-muted-foreground">
            {r.avisos.map((a, i) => <li key={i}>{a}</li>)}
          </ul>
        )}
        <div className="flex gap-2">
          <Button asChild><Link href="/rede">Ver a lista</Link></Button>
          <Button asChild variant="outline"><a href="/rede/importar">Importar outro</a></Button>
        </div>
      </Card>
    );
  }

  const erroGravar = feito.etapa === "inicio" ? feito.erro : undefined;

  if (previa.etapa === "previa") {
    const entram = (previa.contagem.novo ?? 0) + (previa.contagem.atualizar ?? 0);
    return (
      <div className="flex flex-col gap-3">
        {erroGravar && <Alert tone="error">{erroGravar}</Alert>}
        <Card className="flex flex-col gap-2 p-4 text-sm">
          <p>
            <b>{previa.nome}</b> — lido como {ROTULO_DO_FORMATO[previa.formato]}, {previa.linhas.length} linha(s).
          </p>
          <p className="flex flex-wrap gap-2">
            {Object.entries(previa.contagem).map(([k, n]) => (
              <Badge key={k} color={COR[k] ?? "#dc2626"}>{ROTULO_DA_SITUACAO[k as keyof typeof ROTULO_DA_SITUACAO]}: {n}</Badge>
            ))}
          </p>
          {previa.erros.map((e, i) => <Alert key={`e${i}`} tone="error">{e}</Alert>)}
          {previa.avisos.map((a, i) => <Alert key={`a${i}`} tone="info">{a}</Alert>)}
        </Card>

        {previa.linhas.length > 0 && (
          <Card className="overflow-hidden">
            <div className="max-h-[60vh] overflow-auto">
              <table className="w-full text-sm">
                <thead className="sticky top-0 bg-muted">
                  <tr className="border-b text-left text-xs uppercase tracking-wide text-muted-foreground">
                    <th scope="col" className="px-3 py-2 font-medium">Linha</th>
                    <th scope="col" className="px-3 py-2 font-medium">No arquivo</th>
                    <th scope="col" className="px-3 py-2 font-medium">Bem</th>
                    <th scope="col" className="px-3 py-2 font-medium">Acesso</th>
                    <th scope="col" className="px-3 py-2 font-medium">Resultado</th>
                  </tr>
                </thead>
                <tbody>
                  {previa.linhas.map((l) => (
                    <tr key={l.linha} className="border-b align-top last:border-0">
                      <td className="px-3 py-2 font-mono text-xs">{l.linha}</td>
                      <td className="px-3 py-2">{l.nome ?? "—"}</td>
                      <td className="px-3 py-2">
                        {l.bem ? <>{l.bem.nome}{l.bem.tombamento && <span className="ml-1 font-mono text-xs text-muted-foreground">{l.bem.tombamento}</span>}</> : "—"}
                      </td>
                      <td className="px-3 py-2 font-mono text-xs">
                        {l.host ? `${l.protocolo}://${l.host}${l.porta ? `:${l.porta}` : ""}` : "—"}
                        {l.plataforma && <span className="block font-sans text-muted-foreground">{nomeDaPlataforma(l.plataforma)}</span>}
                        {l.intermediario && <span className="block text-muted-foreground">via {l.intermediario}</span>}
                      </td>
                      <td className="px-3 py-2">
                        <Badge color={COR[l.situacao] ?? "#dc2626"}>{ROTULO_DA_SITUACAO[l.situacao]}</Badge>
                        {l.mensagem && <p className="mt-1 text-xs text-muted-foreground">{l.mensagem}</p>}
                        {l.avisos.map((a, i) => <p key={i} className="mt-1 text-xs text-amber-700 dark:text-amber-400">{a}</p>)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Card>
        )}

        <form action={importar} className="flex flex-wrap items-center gap-2">
          <input type="hidden" name="nome" value={previa.nome} />
          <input type="hidden" name="texto" value={previa.texto} />
          {previa.atualizar && <input type="hidden" name="atualizar" value="1" />}
          <Button type="submit" disabled={gravando || entram === 0}>
            {gravando ? "Gravando…" : `Gravar ${entram} perfil(is)`}
          </Button>
          <Button asChild variant="outline"><a href="/rede/importar">Escolher outro arquivo</a></Button>
          {entram === 0 && <span className="text-sm text-muted-foreground">Nenhuma linha pronta para entrar.</span>}
        </form>
      </div>
    );
  }

  return (
    <Card className="max-w-3xl p-5">
      <form action={verPrevia} className="flex flex-col gap-3">
        {previa.etapa === "inicio" && previa.erro && <Alert tone="error">{previa.erro}</Alert>}
        <Field label="Arquivo" htmlFor="arquivo" hint=".csv, .txt, .json, config do SSH ou .nadevices — até 512 KB.">
          <input id="arquivo" name="arquivo" type="file"
            accept=".csv,.txt,.json,.nadevices,.conf,text/plain,text/csv,application/json"
            className="text-sm file:mr-3 file:rounded-md file:border file:bg-background file:px-3 file:py-1.5 file:text-sm" />
        </Field>
        <Field label="Ou cole a lista" htmlFor="texto"
          hint="Um equipamento por linha: o endereço e, se quiser, o tombamento ou o nome do bem.">
          <Textarea id="texto" name="texto" rows={6} className="font-mono text-xs"
            placeholder={"10.0.0.1 SW-CORE-01\n10.0.0.2 Switch do térreo\n# linhas com # são ignoradas"} />
        </Field>
        <label className="flex items-center gap-2 text-sm">
          <input type="checkbox" name="atualizar" /> Atualizar os bens que já têm perfil de rede
        </label>
        <p className="text-xs text-muted-foreground">
          Colunas de senha, chave ou comunidade SNMP são descartadas sem ler. A credencial fica no cofre do
          computador do técnico; aqui vai só o nome dela no cofre.
        </p>
        <div>
          <Button type="submit" disabled={lendo}>{lendo ? "Lendo…" : "Ver prévia"}</Button>
        </div>
      </form>
    </Card>
  );
}
