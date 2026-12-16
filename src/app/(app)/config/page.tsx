import Link from "next/link";
import { requireUser } from "@/lib/auth";
import { loadPermissions } from "@/lib/rbac";
import { podeAbrir } from "@/lib/rotas";
import { RESOURCES } from "@/config/registry";
import { resourceCounts } from "@/config/crud";
import { Card } from "@/components/ui";
import {
  MapPin, Building, Building2, Tags, Factory, Truck, CircleDot, Boxes, Users, ShieldCheck, TrendingDown, ListPlus, Webhook, Radio, Play, Fingerprint, FileSignature, Eye, Palette, DatabaseBackup, Library, ListChecks, KeyRound, ListTree, Hash, Plug,
} from "lucide-react";

const ICONS: Record<string, React.ComponentType<{ size?: number }>> = {
  locais: MapPin, departamentos: Building, categorias: Tags, fabricantes: Factory,
  fornecedores: Truck, status: CircleDot, modelos: Boxes, depreciacoes: TrendingDown, campos: ListPlus, webhooks: Webhook,
};

export default async function ConfigPage() {
  const s = await requireUser();
  const counts = await resourceCounts(s.orgId);
  const permissoes = s.isSuperAdmin ? [] : [...(await loadPermissions(s.userId))];

  const todos = [
    ...Object.values(RESOURCES).map((r) => ({ href: `/config/${r.key}`, label: r.label, count: counts[r.key], Icon: ICONS[r.key] ?? Tags })),
    { href: "/config/organizacoes", label: "Organizações", count: undefined, Icon: Building2 },
    { href: "/config/usuarios", label: "Usuários", count: undefined, Icon: Users },
    { href: "/config/papeis", label: "Papéis & permissões", count: undefined, Icon: ShieldCheck },
    { href: "/config/seguranca", label: "Segurança da conta", count: undefined, Icon: KeyRound },
    { href: "/rfid", label: "RFID & Portais", count: undefined, Icon: Radio },
    { href: "/config/preferencias", label: "Preferências", count: undefined, Icon: Eye },
    { href: "/config/numeracao", label: "Numeração dos bens", count: undefined, Icon: Hash },
    { href: "/config/identidade", label: "Identidade visual", count: undefined, Icon: Palette },
    { href: "/config/backups", label: "Backups", count: undefined, Icon: DatabaseBackup },
    { href: "/config/catalogo", label: "Catálogo padrão", count: undefined, Icon: Library },
    { href: "/config/tipos", label: "Listas do sistema", count: undefined, Icon: ListChecks },
    { href: "/config/menu", label: "Nomes dos menus", count: undefined, Icon: ListTree },
    { href: "/config/rotinas", label: "Rotinas & Integrações", count: undefined, Icon: Play },
    { href: "/config/api", label: "Tokens da API", count: undefined, Icon: Plug },
    { href: "/config/termos", label: "Termos de responsabilidade", count: undefined, Icon: FileSignature },
    { href: "/config/sso", label: "SSO & Diretórios", count: undefined, Icon: Fingerprint },
  ];

  // O índice segue a mesma regra do menu: cartão que leva a uma tela recusada é
  // convite frustrado.
  const cards = todos.filter((c) => podeAbrir(c.href, permissoes, s.isSuperAdmin));

  return (
    <div className="flex flex-col gap-4">
      <div>
        <h1 className="text-xl font-bold">Configurações</h1>
        <p className="text-sm text-muted-foreground">Cadastros base da organização.</p>
      </div>
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {cards.map((c) => {
          const Icon = c.Icon;
          return (
            <Link key={c.href} href={c.href}>
              <Card className="flex items-center gap-3 p-4 transition-colors hover:bg-muted/50">
                <span className="grid h-10 w-10 place-items-center rounded-md bg-accent text-accent-foreground"><Icon size={18} /></span>
                <div>
                  <div className="font-medium">{c.label}</div>
                  {c.count !== undefined && <div className="text-xs text-muted-foreground">{c.count} registro(s)</div>}
                </div>
              </Card>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
