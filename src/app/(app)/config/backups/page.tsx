import Link from "next/link";
import { exigirPlataforma } from "@/lib/guarda";
import { listarBackups, backupsDir } from "@/modules/backup";
import { Alert, Button, Card } from "@/components/ui";
import { ConfirmButton } from "@/components/confirm-button";
import { formatDateTime } from "@/lib/utils";
import { gerarBackupAction, apagarBackupAction, podarBackupsAction } from "./actions";
import { ChevronLeft, DatabaseBackup, Download, Trash2, Archive } from "lucide-react";

export const dynamic = "force-dynamic";

const mb = (b: number) => `${(b / 1048576).toFixed(2)} MB`;

export default async function BackupsPage({ searchParams }: { searchParams: Promise<{ ok?: string; erro?: string }> }) {
  const { ok, erro } = await searchParams;
  await exigirPlataforma();
  const arquivos = await listarBackups();
  const total = arquivos.reduce((s, f) => s + f.bytes, 0);

  return (
    <div className="flex flex-col gap-4">
      {erro && <Alert tone="error">{erro}</Alert>}
      {ok && <Alert tone="success">{ok}</Alert>}

      <div className="flex flex-wrap items-center gap-3">
        <div>
          <Link href="/config" className="mb-1 inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground">
            <ChevronLeft size={14} /> Configurações
          </Link>
          <h1 className="text-xl font-bold">Backups</h1>
          <p className="text-sm text-muted-foreground">
            {arquivos.length} arquivo(s) · {mb(total)} · cópia completa do banco de dados.
          </p>
        </div>
        <form action={gerarBackupAction} className="ml-auto">
          <Button type="submit"><DatabaseBackup size={16} /> Gerar backup agora</Button>
        </form>
      </div>

      <Card className="overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b bg-muted/50 text-left text-xs uppercase tracking-wide text-muted-foreground">
                <th scope="col" className="px-3 py-2 font-medium">Arquivo</th>
                <th scope="col" className="px-3 py-2 font-medium">Gerado em</th>
                <th scope="col" className="px-3 py-2 font-medium text-right">Tamanho</th>
                <th scope="col" className="px-3 py-2 font-medium text-right">Ações</th>
              </tr>
            </thead>
            <tbody>
              {arquivos.length === 0 && (
                <tr><td colSpan={4} className="px-3 py-8 text-center text-muted-foreground">
                  <Archive className="mx-auto mb-2 opacity-50" /> Nenhum backup ainda. Clique em “Gerar backup agora”.
                </td></tr>
              )}
              {arquivos.map((f) => (
                <tr key={f.nome} className="border-b last:border-0 hover:bg-muted/40">
                  <td className="px-3 py-2 font-mono text-xs">{f.nome}</td>
                  <td className="px-3 py-2 text-muted-foreground">{formatDateTime(f.criadoEm)}</td>
                  <td className="px-3 py-2 text-right tabular-nums">{mb(f.bytes)}</td>
                  <td className="px-3 py-2 text-right">
                    <div className="inline-flex items-center gap-1">
                      <Button asChild variant="ghost" size="sm">
                        <a href={`/api/backups/${encodeURIComponent(f.nome)}`} download><Download size={14} /> Baixar</a>
                      </Button>
                      <form action={apagarBackupAction} className="inline">
                        <input type="hidden" name="nome" value={f.nome} />
                        <ConfirmButton variant="ghost" size="sm" className="text-destructive hover:bg-destructive/10"
                          message={`Apagar o backup ${f.nome}? Esta remoção é definitiva — o arquivo sai do disco.`}>
                          <Trash2 size={14} /> Apagar
                        </ConfirmButton>
                      </form>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>

      <div className="grid gap-4 lg:grid-cols-2">
        <Card className="p-5">
          <h2 className="mb-1 text-sm font-semibold">Limpar backups antigos</h2>
          <p className="mb-3 text-sm text-muted-foreground">Mantém apenas os mais recentes e apaga o restante.</p>
          <form action={podarBackupsAction} className="flex items-end gap-2">
            <label className="flex flex-col gap-1 text-sm">
              <span className="font-medium">Manter</span>
              <input name="manter" type="number" min={1} defaultValue={10}
                className="h-9 w-24 rounded-md border bg-background px-3 text-sm" />
            </label>
            <Button type="submit" variant="outline">Limpar</Button>
          </form>
        </Card>

        <Card className="p-5">
          <h2 className="mb-1 text-sm font-semibold">Restaurar um backup</h2>
          <p className="text-sm text-muted-foreground">
            A restauração <b>substitui todo o banco atual</b>. Por isso ela não tem botão aqui —
            é feita no servidor, com confirmação explícita:
          </p>
          <pre className="mt-3 overflow-x-auto rounded-md border bg-muted/40 p-3 text-xs">
{`npm run db:restore -- <arquivo.dump> --confirmar`}
          </pre>
          <p className="mt-2 text-xs text-muted-foreground">
            Sem argumentos, o comando lista os backups disponíveis. Os arquivos ficam em <code>{backupsDir()}</code>.
          </p>
        </Card>
      </div>

      <Card className="p-5">
        <h2 className="mb-1 text-sm font-semibold">Backup automático</h2>
        <p className="text-sm text-muted-foreground">
          Agende o comando abaixo (Agendador de Tarefas do Windows ou cron) para gerar um backup
          diário mantendo os 14 últimos:
        </p>
        <pre className="mt-3 overflow-x-auto rounded-md border bg-muted/40 p-3 text-xs">
{`npm run db:backup -- --manter=14`}
        </pre>
        <p className="mt-2 text-xs text-muted-foreground">
          Guarde uma cópia dos arquivos <b>fora deste servidor</b> — um backup no mesmo disco não protege contra perda da máquina.
        </p>
      </Card>
    </div>
  );
}
