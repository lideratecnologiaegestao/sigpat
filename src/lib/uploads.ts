import "server-only";
import { promises as fs } from "node:fs";
import path from "node:path";

const ROOT = path.join(process.cwd(), "storage", "uploads");

/** Teto de uma imagem enviada (as telas já limitam antes; este é o do servidor). */
export const MAX_UPLOAD_BYTES = 15 * 1024 * 1024;

/** Pasta: `pasta` ou `pasta/<número>` — nada de `..`, barra invertida ou caminho absoluto. */
const SUBDIR = /^[a-z]+(?:\/[0-9]+)?$/;
/** Nome do arquivo (sem extensão): letras, números, hífen e sublinhado. */
const NOME = /^[A-Za-z0-9_-]{1,120}$/;

/**
 * Tipo da imagem pela ASSINATURA do conteúdo (os primeiros bytes), não pelo
 * nome nem pelo tipo que o navegador declara — os dois o cliente escolhe.
 */
export function tipoDaImagem(buf: Uint8Array): "jpg" | "png" | "gif" | "webp" | null {
  const b = (i: number) => buf[i];
  if (buf.length >= 3 && b(0) === 0xff && b(1) === 0xd8 && b(2) === 0xff) return "jpg";
  if (buf.length >= 8 && b(0) === 0x89 && b(1) === 0x50 && b(2) === 0x4e && b(3) === 0x47
    && b(4) === 0x0d && b(5) === 0x0a && b(6) === 0x1a && b(7) === 0x0a) return "png";
  if (buf.length >= 6 && String.fromCharCode(...buf.slice(0, 6)) === "GIF87a") return "gif";
  if (buf.length >= 6 && String.fromCharCode(...buf.slice(0, 6)) === "GIF89a") return "gif";
  if (buf.length >= 12 && String.fromCharCode(...buf.slice(0, 4)) === "RIFF"
    && String.fromCharCode(...buf.slice(8, 12)) === "WEBP") return "webp";
  return null;
}

/** Torna um texto livre (ex.: o tombo digitado) seguro para nome de arquivo. */
export function nomeDeArquivo(texto: string): string {
  const limpo = texto.normalize("NFKD").replace(/[^A-Za-z0-9_-]+/g, "_").replace(/^_+|_+$/g, "").slice(0, 60);
  return limpo || "arquivo";
}

/**
 * Salva uma imagem enviada sob storage/uploads/<subdir>/<name>.<ext>. Retorna
 * o caminho relativo.
 *
 * Endurecida em 16/12/2026 (SEC-16): o `name` vinha do tombo digitado sem
 * limpeza, e `../../public/x` gravava fora da pasta de uploads. Agora pasta e
 * nome seguem um formato fixo, o destino resolvido tem de ficar dentro da
 * raiz, e só entra imagem de verdade (assinatura de JPEG, PNG, GIF ou WebP) —
 * a extensão vem do conteúdo.
 */
export async function saveUpload(file: File, subdir: string, name: string): Promise<string> {
  if (!SUBDIR.test(subdir)) throw new Error("Pasta de destino inválida.");
  if (!NOME.test(name)) throw new Error("Nome de arquivo inválido.");
  if (file.size > MAX_UPLOAD_BYTES) throw new Error("Imagem grande demais (máximo de 15 MB).");

  const buf = Buffer.from(await file.arrayBuffer());
  const ext = tipoDaImagem(buf);
  if (!ext) throw new Error("O arquivo enviado não é uma imagem JPEG, PNG, GIF ou WebP.");

  const dir = path.resolve(ROOT, subdir);
  const destino = path.resolve(dir, `${name}.${ext}`);
  const rel = path.relative(ROOT, destino);
  if (rel.startsWith("..") || path.isAbsolute(rel)) throw new Error("Pasta de destino inválida.");

  await fs.mkdir(dir, { recursive: true });
  await fs.writeFile(destino, buf);
  return rel.split(path.sep).join("/");
}

export function uploadsRoot() { return ROOT; }
