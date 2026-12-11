import Link from "next/link";
import { ChevronLeft, Laptop } from "lucide-react";
import { requireUser } from "@/lib/auth";
import { assertCan } from "@/lib/rbac";
import { listarInstalacoes } from "@/modules/rede-app";
import { Alert } from "@/components/ui";
import { ListaDeInstalacoes } from "./lista";
import { revogarInstalacaoAction } from "./actions";

export const metadata = { title: "Computadores com o SIGPAT Rede" };

export default async function InstalacoesPage({ searchParams }: { searchParams: Promise<{ ok?: string; erro?: string }> }) {
  const { ok, erro } = await searchParams;
  const s = await requireUser();
  // além da guarda do layout: a lista mostra o endereço de cada técnico
  await assertCan(s, "network:manage");
  const linhas = await listarInstalacoes(s.orgId);

  return (
    <div className="flex flex-col gap-4">
      <div>
        <Link href="/rede" className="mb-1 inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground">
          <ChevronLeft size={14} /> Rede
        </Link>
        <h1 className="flex items-center gap-2 text-xl font-bold"><Laptop size={20} /> Computadores com o SIGPAT Rede</h1>
        <p className="text-sm text-muted-foreground">
          Cada computador entrou com o login e o 2º fator de uma pessoa e tem um token próprio.
          Desconecte o que foi perdido, trocado ou é de quem saiu da equipe: o token deixa de funcionar na hora.
        </p>
      </div>
      {ok && <Alert tone="success">{ok}</Alert>}
      {erro && <Alert>{erro}</Alert>}
      <ListaDeInstalacoes linhas={linhas} mostrarUsuario revogar={revogarInstalacaoAction} />
    </div>
  );
}
