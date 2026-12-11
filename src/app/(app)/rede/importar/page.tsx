import Link from "next/link";
import { requireUser } from "@/lib/auth";
import { ChevronLeft } from "lucide-react";
import { Importador } from "./importador";

export default async function ImportarRedePage() {
  await requireUser();
  return (
    <div className="flex flex-col gap-4">
      <div>
        <Link href="/rede" className="mb-1 inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground">
          <ChevronLeft size={14} /> Rede
        </Link>
        <h1 className="text-xl font-bold">Importar equipamentos de rede</h1>
        <p className="max-w-3xl text-sm text-muted-foreground">
          Aceita planilha CSV, lista em texto (um endereço por linha), JSON, o arquivo de configuração do SSH
          (<code className="font-mono text-xs">~/.ssh/config</code>) e o arquivo de dispositivos do NetAdminDesk
          (<code className="font-mono text-xs">.nadevices</code>, exportado sem senhas).
          Cada linha precisa achar um bem já cadastrado — pelo tombamento, pelo endereço ou pelo nome exato.
          Antes de gravar, você vê o que vai acontecer com cada uma.
        </p>
      </div>
      <Importador />
    </div>
  );
}
