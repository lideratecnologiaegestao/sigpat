import "server-only";
import { promises as fs } from "node:fs";
import path from "node:path";

const ROOT = path.join(process.cwd(), "storage", "uploads");

/** Salva um arquivo enviado sob storage/uploads/<subdir>/<name>.<ext>. Retorna o caminho relativo. */
export async function saveUpload(file: File, subdir: string, name: string): Promise<string> {
  const dir = path.join(ROOT, subdir);
  await fs.mkdir(dir, { recursive: true });
  const rawExt = (file.name.split(".").pop() || "jpg").toLowerCase().replace(/[^a-z0-9]/g, "");
  const ext = ["jpg", "jpeg", "png", "webp", "gif"].includes(rawExt) ? rawExt : "jpg";
  const filename = `${name}.${ext}`;
  const buf = Buffer.from(await file.arrayBuffer());
  await fs.writeFile(path.join(dir, filename), buf);
  return `${subdir}/${filename}`;
}

export function uploadsRoot() { return ROOT; }
