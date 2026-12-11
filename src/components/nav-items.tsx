import {
  LayoutDashboard, BarChart3, Package, Contact, Boxes, KeyRound, Car, Building2, ClipboardList,
  Wrench, Inbox, ScanLine, QrCode, ArrowLeftRight, FileBarChart, ScrollText, Trash2, Settings, Bell,
  Headphones, Cpu, Upload, HandCoins, CalendarDays, Landmark, CarFront, Undo2, BookOpen, HandHeart, Network,
} from "lucide-react";
import { podeAbrir } from "@/lib/rotas";

/** `className` entra no tipo porque o menu tinge o ícone do item ativo. */
export type NavItem = {
  href: string;
  label: string;
  icon: React.ComponentType<{ size?: number; className?: string; strokeWidth?: number }>;
};
export type NavGroup = {
  /**
   * Identificador estável do grupo. É por ele que a organização guarda o nome
   * personalizado — o título muda, a chave não, e por isso renomear "Patrimônio"
   * não desfaz a personalização na próxima vez que alguém abrir a tela.
   */
  chave: string;
  titulo: string;
  itens: NavItem[];
  /** Grupo só aparece quando o módulo correspondente está habilitado. */
  requer?: "contabil";
};

/** Módulos opcionais ligados nas preferências da organização. */
export type NavFlags = { contabil?: boolean };

/** O que a pessoa pode: conjunto `recurso:ação`, ou irrestrita. */
export type Acesso = { permissoes?: string[]; irrestrito?: boolean };

/**
 * Nomes que a organização escolheu para os menus.
 *
 * A igreja chama de "Ministérios" o que a escola chama de "Departamentos", e a
 * empresa de "Setores". Em vez de decidir por elas, o vocabulário é delas: as
 * chaves são `href` do item e `chave` do grupo, e o valor é o nome que aparece.
 */
export type RotulosMenu = {
  itens?: Record<string, string>;
  grupos?: Record<string, string>;
};

/**
 * Menu agrupado por assunto. O primeiro grupo não tem título — são os atalhos
 * que se usa o tempo todo e não precisam de cabeçalho para serem achados.
 */
export const NAV_GROUPS: NavGroup[] = [
  {
    chave: "atalhos",
    titulo: "",
    itens: [
      { href: "/dashboard", label: "Painel", icon: LayoutDashboard },
      { href: "/comigo", label: "Comigo", icon: HandHeart },
    ],
  },
  {
    chave: "patrimonio",
    titulo: "Patrimônio",
    itens: [
      { href: "/ativos", label: "Bens móveis", icon: Package },
      { href: "/frota", label: "Frota", icon: Car },
      { href: "/imoveis", label: "Bens imóveis", icon: Building2 },
      { href: "/licencas", label: "Licenças", icon: KeyRound },
      { href: "/rede", label: "Rede", icon: Network },
      { href: "/kits", label: "Kits", icon: Boxes },
    ],
  },
  {
    chave: "estoque",
    titulo: "Estoque",
    itens: [
      { href: "/almoxarifado", label: "Almoxarifado", icon: Boxes },
      { href: "/acessorios", label: "Acessórios", icon: Headphones },
      { href: "/componentes", label: "Componentes", icon: Cpu },
    ],
  },
  {
    chave: "operacao",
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
    chave: "pessoas",
    titulo: "Pessoas",
    itens: [
      { href: "/pessoas", label: "Pessoas", icon: Contact },
    ],
  },
  {
    chave: "contabilidade",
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
    chave: "relatorios",
    titulo: "Relatórios",
    itens: [
      { href: "/relatorios", label: "Relatórios", icon: FileBarChart },
      { href: "/notificacoes", label: "Notificações", icon: Bell },
    ],
  },
  {
    chave: "administracao",
    titulo: "Administração",
    itens: [
      // A trilha de auditoria é dado pessoal e ferramenta de conferência, não
      // informação de trabalho diário: fica com a administração, atrás de
      // permissão própria, e o acesso a ela é registrado.
      { href: "/auditoria", label: "Auditoria", icon: ScrollText },
      { href: "/importar", label: "Importar", icon: Upload },
      { href: "/lixeira", label: "Desativados", icon: Trash2 },
      { href: "/config", label: "Configurações", icon: Settings },
    ],
  },
  {
    chave: "ajuda",
    titulo: "Ajuda",
    itens: [
      { href: "/manual", label: "Manual do sistema", icon: BookOpen },
    ],
  },
];

/**
 * Grupos visíveis para os módulos habilitados, já com os nomes da organização.
 *
 * Nome em branco volta ao padrão: é o que permite desfazer uma personalização
 * apagando o campo, sem precisar lembrar o texto original.
 */
export function gruposVisiveis(
  flags: NavFlags = {}, rotulos: RotulosMenu = {}, acesso?: Acesso,
): NavGroup[] {
  const permitidas = new Set(acesso?.permissoes ?? []);
  const irrestrito = acesso?.irrestrito ?? acesso === undefined; // sem informação, não esconde nada

  return NAV_GROUPS
    .filter((g) => !g.requer || flags[g.requer])
    .map((g) => ({
      ...g,
      titulo: rotulos.grupos?.[g.chave]?.trim() || g.titulo,
      itens: g.itens
        // O menu mostra só o que a pessoa abre de fato. A mesma regra guarda a
        // rota — esconder sem guardar seria enfeite, e guardar sem esconder
        // seria deixá-la clicar para levar um "sem permissão".
        .filter((it) => podeAbrir(it.href, permitidas, irrestrito))
        .map((it) => ({ ...it, label: rotulos.itens?.[it.href]?.trim() || it.label })),
    }))
    // Seção que ficou sem nenhum item não tem por que ocupar espaço.
    .filter((g) => g.itens.length > 0);
}

/** Lista achatada — usada pelo menu do celular, que mostra tudo em grade. */
export const NAV: NavItem[] = NAV_GROUPS.flatMap((g) => g.itens);
