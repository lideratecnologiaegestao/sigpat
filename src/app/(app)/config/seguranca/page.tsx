import Link from "next/link";
import { ChevronLeft } from "lucide-react";
import { requireUser } from "@/lib/auth";
import { situacaoDoSegundoFator } from "@/modules/two-factor";
import { can } from "@/lib/rbac";
import { listarInstalacoes } from "@/modules/rede-app";
import { Alert } from "@/components/ui";
import { ListaDeInstalacoes } from "../../rede/instalacoes/lista";
import { SegundoFatorPainel } from "./painel";
import { revogarMinhaInstalacaoAction } from "./actions";

export const metadata = { title: "Segurança da conta" };

export default async function SegurancaPage({ searchParams }: { searchParams: Promise<{ ok?: string; erro?: string }> }) {
  const { ok, erro } = await searchParams;
  const s = await requireUser();
  const [situacao, instalacoes, veRede] = await Promise.all([
    situacaoDoSegundoFator(s.userId),
    listarInstalacoes(s.orgId, { userId: s.userId }),
    can(s, "network:view"),
  ]);

  return (
    <div className="flex max-w-3xl flex-col gap-4">
      <div>
        <Link href="/config" className="mb-1 inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground">
          <ChevronLeft size={14} /> Configurações
        </Link>
        <h1 className="text-xl font-bold">Segurança da conta</h1>
        <p className="text-sm text-muted-foreground">
          Ajustes da sua própria conta — {s.email}.
        </p>
      </div>

      {ok && <Alert tone="success">{ok}</Alert>}
      {erro && <Alert>{erro}</Alert>}
      {s.superAdminSemMfa && !situacao.ativo && (
        <Alert>
          Esta conta é da administração da plataforma. Organizações, backups e identidade visual só
          ficam disponíveis depois de ativar o aplicativo autenticador abaixo.
        </Alert>
      )}

      <SegundoFatorPainel ativo={situacao.ativo} codigosRestantes={situacao.codigosRestantes} />

      {(veRede || instalacoes.length > 0) && (
        <section className="flex flex-col gap-2" aria-labelledby="sigpat-rede">
          <h2 id="sigpat-rede" className="text-base font-semibold">Computadores com o SIGPAT Rede</h2>
          <p className="text-sm text-muted-foreground">
            O app SIGPAT Rede entra com o seu login e o código do aplicativo autenticador, e cada computador
            recebe um acesso próprio. Desconecte o computador perdido ou que você não usa mais.
          </p>
          <ListaDeInstalacoes linhas={instalacoes} mostrarUsuario={false} revogar={revogarMinhaInstalacaoAction} />
        </section>
      )}
    </div>
  );
}
