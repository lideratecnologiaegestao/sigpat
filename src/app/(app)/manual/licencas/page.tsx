import Link from "next/link";
import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { requireUser } from "@/lib/auth";
import { Card } from "@/components/ui";
import { ChevronLeft } from "lucide-react";

export const metadata = { title: "Licenças de terceiros" };

/**
 * Avisos de copyright do código de terceiros que o SIGPAT incorpora.
 *
 * A licença MIT pede que o aviso acompanhe as cópias do software. Quem usa o
 * SIGPAT recebe o sistema pela web, então o aviso fica também aqui dentro, e não
 * só no repositório. A fonte é o `THIRD_PARTY_NOTICES.md` da raiz (vai na imagem).
 */
export default async function LicencasDeTerceirosPage() {
  await requireUser();
  const texto = await readFile(join(process.cwd(), "THIRD_PARTY_NOTICES.md"), "utf8")
    .catch(() => "O arquivo THIRD_PARTY_NOTICES.md não foi encontrado nesta instalação.");
  return (
    <div className="flex flex-col gap-4">
      <div>
        <Link href="/manual" className="mb-1 inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground">
          <ChevronLeft size={14} /> Manual
        </Link>
        <h1 className="text-xl font-bold">Licenças de terceiros</h1>
        <p className="text-sm text-muted-foreground">Código aberto de outros projetos que o SIGPAT usa, com a licença de cada um.</p>
      </div>
      <Card className="p-5">
        <pre className="whitespace-pre-wrap break-words font-mono text-xs leading-relaxed">{texto}</pre>
      </Card>
    </div>
  );
}
