import {
  LayoutDashboard, BarChart3, Package, Contact, Boxes, KeyRound, Car, Building2, ClipboardList,
  Wrench, Inbox, ScanLine, QrCode, ArrowLeftRight, FileBarChart, ScrollText, Trash2, Settings, Bell,
  Headphones, Cpu, Upload, HandCoins, CalendarDays, Landmark, CarFront, Undo2, BookOpen,
} from "lucide-react";

/** `className` entra no tipo porque o menu tinge o ícone do item ativo. */
export type NavItem = {
  href: string;
  label: string;
  icon: React.ComponentType<{ size?: number; className?: string; strokeWidth?: number }>;
};
export type NavGroup = {
  titulo: string;
  itens: NavItem[];
  /** Grupo só aparece quando o módulo correspondente está habilitado. */
  requer?: "contabil";
};

/** Módulos opcionais ligados nas preferências da organização. */
export type NavFlags = { contabil?: boolean };

/**
 * Menu agrupado por assunto. O primeiro grupo não tem título — são os atalhos
 * que se usa o tempo todo e não precisam de cabeçalho para serem achados.
 */
export const NAV_GROUPS: NavGroup[] = [
  {
    titulo: "",
    itens: [
      { href: "/dashboard", label: "Início", icon: LayoutDashboard },
      { href: "/analytics", label: "Analytics", icon: BarChart3 },
    ],
  },
  {
    titulo: "Patrimônio",
    itens: [
      { href: "/ativos", label: "Bens móveis", icon: Package },
      { href: "/frota", label: "Frota", icon: Car },
      { href: "/imoveis", label: "Bens imóveis", icon: Building2 },
      { href: "/licencas", label: "Licenças", icon: KeyRound },
      { href: "/kits", label: "Kits", icon: Boxes },
    ],
  },
  {
    titulo: "Estoque",
    itens: [
      { href: "/almoxarifado", label: "Almoxarifado", icon: Boxes },
      { href: "/acessorios", label: "Acessórios", icon: Headphones },
      { href: "/componentes", label: "Componentes", icon: Cpu },
    ],
  },
  {
    titulo: "Operação",
    itens: [
      { href: "/agenda", label: "Agenda", icon: CalendarDays },
      { href: "/emprestimos", label: "Empréstimos", icon: HandCoins },
      { href: "/frota/saida", label: "Saída de veículo", icon: CarFront },
      { href: "/frota/retorno", label: "Retorno de veículo", icon: Undo2 },
      { href: "/inventario", label: "Inventário", icon: ClipboardList },
      { href: "/movimentacoes", label: "Movimentações", icon: ArrowLeftRight },
      { href: "/manutencao", label: "Manutenção", icon: Wrench },
      { href: "/solicitacoes", label: "Solicitações", icon: Inbox },
      { href: "/terminal", label: "Terminal", icon: ScanLine },
      { href: "/scan", label: "Escanear", icon: QrCode },
    ],
  },
  {
    titulo: "Pessoas",
    itens: [
      { href: "/pessoas", label: "Pessoas", icon: Contact },
    ],
  },
  {
    titulo: "Contabilidade",
    requer: "contabil",
    itens: [
      { href: "/contabil", label: "Painel contábil", icon: Landmark },
      { href: "/contabil/plano", label: "Plano de contas", icon: ScrollText },
      { href: "/contabil/indices", label: "Índices", icon: BarChart3 },
      { href: "/contabil/fechamento", label: "Fechamento", icon: CalendarDays },
      { href: "/contabil/prestacao", label: "Prestação de contas", icon: FileBarChart },
    ],
  },
  {
    titulo: "Relatórios",
    itens: [
      { href: "/relatorios", label: "Relatórios", icon: FileBarChart },
      { href: "/auditoria", label: "Auditoria", icon: ScrollText },
      { href: "/notificacoes", label: "Notificações", icon: Bell },
    ],
  },
  {
    titulo: "Administração",
    itens: [
      { href: "/importar", label: "Importar", icon: Upload },
      { href: "/lixeira", label: "Desativados", icon: Trash2 },
      { href: "/config", label: "Configurações", icon: Settings },
    ],
  },
  {
    titulo: "Ajuda",
    itens: [
      { href: "/manual", label: "Manual do sistema", icon: BookOpen },
    ],
  },
];

/** Grupos visíveis para os módulos habilitados na organização. */
export function gruposVisiveis(flags: NavFlags = {}): NavGroup[] {
  return NAV_GROUPS.filter((g) => !g.requer || flags[g.requer]);
}

/** Lista achatada — usada pelo menu do celular, que mostra tudo em grade. */
export const NAV: NavItem[] = NAV_GROUPS.flatMap((g) => g.itens);
