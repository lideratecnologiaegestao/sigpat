// Sem "server-only": este módulo também é chamado pelos scripts de linha de comando
// (npm run db:backup / db:restore). Ele depende de child_process e fs, então já é
// impossível de usar no navegador.
import { spawn } from "node:child_process";
import { promises as fs } from "node:fs";
import path from "node:path";

export type BackupFile = { nome: string; bytes: number; criadoEm: Date };

export function backupsDir() {
  return path.join(process.cwd(), "storage", "backups");
}

/**
 * Caminho do pg_dump/pg_restore. Em produção defina PG_BIN_DIR; sem isso
 * tentamos o executável do PATH, que é o caso quando o cliente psql está instalado.
 */
function pgBin(nome: "pg_dump" | "pg_restore" | "psql") {
  const dir = process.env.PG_BIN_DIR;
  const exe = process.platform === "win32" ? `${nome}.exe` : nome;
  return dir ? path.join(dir, exe) : exe;
}

function conexao() {
  const url = process.env.DATABASE_URL;
  if (!url) throw new Error("DATABASE_URL não definido.");
  const u = new URL(url);
  return {
    host: u.hostname,
    port: u.port || "5432",
    user: decodeURIComponent(u.username),
    password: decodeURIComponent(u.password),
    database: u.pathname.replace(/^\//, ""),
  };
}

function executar(cmd: string, args: string[], env: Record<string, string>): Promise<void> {
  return new Promise((resolve, reject) => {
    const p = spawn(cmd, args, { env: { ...process.env, ...env } });
    let erro = "";
    p.stderr.on("data", (d) => { erro += String(d); });
    p.on("error", (e) => reject(new Error(`Não foi possível executar ${cmd}: ${e.message}`)));
    p.on("close", (code) => {
      if (code === 0) resolve();
      else reject(new Error(erro.trim().split("\n").slice(-3).join(" ") || `${cmd} terminou com código ${code}`));
    });
  });
}

/** Nome de arquivo previsível e ordenável; a data vem de quem chama para facilitar teste. */
export function nomeDoBackup(agora: Date) {
  const p = (n: number) => String(n).padStart(2, "0");
  return `sigpat-${agora.getFullYear()}${p(agora.getMonth() + 1)}${p(agora.getDate())}-${p(agora.getHours())}${p(agora.getMinutes())}${p(agora.getSeconds())}.dump`;
}

/**
 * Gera o dump do banco no formato custom do PostgreSQL (comprimido e restaurável
 * seletivamente). Retorna o nome do arquivo criado.
 */
export async function gerarBackup(): Promise<{ nome: string; bytes: number }> {
  const dir = backupsDir();
  await fs.mkdir(dir, { recursive: true });
  const c = conexao();
  const nome = nomeDoBackup(new Date());
  const destino = path.join(dir, nome);

  await executar(pgBin("pg_dump"), [
    "-h", c.host, "-p", c.port, "-U", c.user, "-d", c.database,
    "--format=custom", "--no-owner", "--no-privileges", "--file", destino,
  ], { PGPASSWORD: c.password });

  const st = await fs.stat(destino);
  return { nome, bytes: st.size };
}

export async function listarBackups(): Promise<BackupFile[]> {
  const dir = backupsDir();
  try {
    const nomes = await fs.readdir(dir);
    const arquivos = await Promise.all(
      nomes.filter((n) => n.endsWith(".dump")).map(async (n) => {
        const st = await fs.stat(path.join(dir, n));
        return { nome: n, bytes: st.size, criadoEm: st.mtime };
      }),
    );
    return arquivos.sort((a, b) => b.criadoEm.getTime() - a.criadoEm.getTime());
  } catch {
    return [];
  }
}

/** Rejeita qualquer nome que tente sair da pasta de backups. */
export function caminhoSeguro(nome: string): string {
  const dir = backupsDir();
  const abs = path.resolve(dir, path.basename(nome));
  const rel = path.relative(dir, abs);
  if (rel.startsWith("..") || path.isAbsolute(rel) || !abs.endsWith(".dump")) {
    throw new Error("Nome de arquivo inválido.");
  }
  return abs;
}

export async function apagarBackup(nome: string) {
  await fs.unlink(caminhoSeguro(nome));
}

/** Mantém apenas os N backups mais recentes; devolve quantos foram removidos. */
export async function podarBackups(manter: number): Promise<number> {
  const lista = await listarBackups();
  const excedente = lista.slice(Math.max(1, manter));
  for (const f of excedente) await fs.unlink(caminhoSeguro(f.nome));
  return excedente.length;
}

/**
 * Restaura um dump por cima do banco atual.
 * Destrutivo por natureza — é chamado apenas pelo script de linha de comando,
 * que exige confirmação explícita. Não há botão de restauração na interface.
 */
export async function restaurarBackup(nome: string): Promise<void> {
  const abs = caminhoSeguro(nome);
  await fs.access(abs);
  const c = conexao();
  await executar(pgBin("pg_restore"), [
    "-h", c.host, "-p", c.port, "-U", c.user, "-d", c.database,
    "--clean", "--if-exists", "--no-owner", "--no-privileges", "--single-transaction", abs,
  ], { PGPASSWORD: c.password });
}
