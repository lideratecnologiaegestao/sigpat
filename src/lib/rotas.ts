/**
 * Que permissão cada tela exige.
 *
 * Fonte única, usada por dois consumidores que **precisam concordar**:
 *
 *  - o **menu**, que só mostra o que a pessoa pode abrir;
 *  - a **guarda**, que recusa a tela quando alguém chega por endereço direto.
 *
 * Esconder sem guardar é enfeite: bastaria digitar o caminho. Guardar sem
 * esconder é grosseria: a pessoa clica e leva um "sem permissão". Por isso os
 * dois leem daqui.
 *
 * Não há `server-only`: o menu é componente de cliente e também precisa da
 * lista. São dados públicos — a permissão exigida não é segredo; o segredo é
 * quem a tem.
 */

/** Rota → permissão exigida. O prefixo mais específico ganha. */
/**
 * Permissão que não existe no catálogo: nenhum papel de organização a recebe
 * (nem o "todas" da Equipe de TI), então só o superadministrador passa.
 */
export const PERMISSAO_DE_PLATAFORMA = "plataforma:operar";

export const PERMISSAO_DA_ROTA: Record<string, string> = {
  "/ativos": "asset:view",
  // cadastrar é outra conversa: quem só consulta o acervo não abre o campo
  "/ativos/campo": "asset:create",
  "/frota": "vehicle:view",
  // viagem é recurso próprio desde a PERF-04; o Condutor (trip:own) também abre
  "/frota/saida": "trip:checkout",
  "/frota/retorno": "trip:checkin",
  "/frota/condutores": "trip:view",
  "/imoveis": "real_estate:view",
  "/licencas": "license:view",
  // FR-02: rede da TI. Ver os perfis e importar são permissões diferentes.
  "/rede": "network:view",
  "/rede/importar": "network:manage",
  // FR-07: computadores com o app SIGPAT Rede (cada um revoga os seus em Segurança da conta)
  "/rede/instalacoes": "network:manage",
  "/kits": "kit:view",

  "/almoxarifado": "asset:view",
  "/acessorios": "asset:view",
  "/componentes": "asset:view",

  "/agenda": "asset:view",
  "/emprestimos": "asset:checkout",
  "/inventario": "asset:audit",
  "/movimentacoes": "movement:view",
  "/manutencao": "asset:view",
  "/solicitacoes": "asset:view",
  "/terminal": "asset:checkout",
  "/scan": "asset:view",

  "/pessoas": "person:view",

  "/contabil": "contabil:view",

  "/relatorios": "report:view",
  "/auditoria": "audit:view",

  "/importar": "asset:create",
  "/lixeira": "asset:restore",
  "/rfid": "tag:view",

  // Administração: cada tela pede o recurso que ela administra.
  "/config": "org:manage",
  "/config/usuarios": "user:view",
  "/config/papeis": "role:view",
  // Da PLATAFORMA, não da organização (SEC-11): o backup é do banco inteiro,
  // a lista de organizações é de todos os clientes e a tela de entrada é uma
  // só. Nenhum papel recebe esta permissão — só o superadministrador abre.
  "/config/organizacoes": PERMISSAO_DE_PLATAFORMA,
  "/config/backups": PERMISSAO_DE_PLATAFORMA,
  "/config/identidade": PERMISSAO_DE_PLATAFORMA,
  "/config/locais": "location:view",
  "/config/numeracao": "location:view",
  "/config/departamentos": "department:view",
  "/config/categorias": "category:view",
  "/config/fabricantes": "manufacturer:view",
  "/config/fornecedores": "supplier:view",
  "/config/status": "status:view",
  "/config/modelos": "asset_model:view",
  "/config/depreciacoes": "asset_model:view",
  "/config/campos": "org:manage",
  // SEC-48: tokens da API v1 — alcançam a organização inteira
  "/config/api": "org:manage",
  "/config/webhooks": "webhook:view",
};

/**
 * Outras permissões que também abrem a tela, além da exigida. É o caso do
 * Condutor: sem `trip:checkout`, abre a saída com `trip:own` — e lá só sai
 * como ele mesmo.
 */
export const ALTERNATIVAS_DA_ROTA: Record<string, string[]> = {
  "/frota/saida": ["trip:own"],
  "/frota/retorno": ["trip:own"],
};

/**
 * Telas que qualquer pessoa autenticada abre. Painel e manual não pedem nada —
 * o painel já mostra só os cartões que o acesso alcança, e negar o manual a
 * quem está aprendendo o sistema seria absurdo. A segurança da própria conta
 * também é de cada um.
 */
export const ROTAS_LIVRES = [
  "/dashboard", "/manual", "/notificacoes", "/alertas", "/config/seguranca", "/perfil",
  // o que está com a própria pessoa, os termos dela e as solicitações (PERF-06)
  "/comigo",
  // só redirecionam ao painel, e o próprio aviso de "sem permissão"
  "/analytics", "/sem-permissao",
  // o termo de responsabilidade: a própria tela confere se é do dono ou de
  // quem enxerga o item (recusaDoTermo), e o middleware já o trata à parte
  "/termos",
];

/**
 * Exigência de quem pede uma rota que não está no mapa nem é livre.
 *
 * Negar por padrão (V2-RBAC-01, 17/12/2026): até aqui a rota fora do mapa
 * abria para qualquer pessoa autenticada — a tela nova que alguém esquecesse
 * de registrar nascia aberta. Agora ela pede a permissão da plataforma, que
 * nenhum papel recebe: só o superadministrador passa até a tela ganhar regra.
 */
export const PERMISSAO_DA_ROTA_DESCONHECIDA = PERMISSAO_DE_PLATAFORMA;

/** A permissão exigida por um caminho, ou `null` quando a tela é livre. */
export function permissaoDaRota(caminho: string): string | null {
  // a raiz só redireciona ao painel
  if (caminho === "/") return null;
  if (ROTAS_LIVRES.some((r) => caminho === r || caminho.startsWith(`${r}/`))) return null;

  // O mais específico ganha: /config/usuarios não deve herdar a regra de /config.
  let melhor: { prefixo: string; permissao: string } | null = null;
  for (const [prefixo, permissao] of Object.entries(PERMISSAO_DA_ROTA)) {
    if (caminho !== prefixo && !caminho.startsWith(`${prefixo}/`)) continue;
    if (!melhor || prefixo.length > melhor.prefixo.length) melhor = { prefixo, permissao };
  }
  return melhor?.permissao ?? PERMISSAO_DA_ROTA_DESCONHECIDA;
}

/**
 * A pessoa pode abrir esta rota?
 *
 * `permissoes` é o conjunto `recurso:ação` que ela tem. `recurso:manage` vale
 * por qualquer ação daquele recurso — é a mesma regra do `can()`, repetida aqui
 * porque o menu roda no cliente e não tem banco à mão.
 */
export function podeAbrir(caminho: string, permissoes: Set<string> | string[], irrestrito = false): boolean {
  if (irrestrito) return true;
  const exigida = permissaoDaRota(caminho);
  if (!exigida) return true;
  const tem = permissoes instanceof Set ? permissoes : new Set(permissoes);
  const atende = (p: string) => tem.has(p) || tem.has(`${p.split(":")[0]}:manage`);
  if (atende(exigida)) return true;
  // as alternativas valem para o mesmo prefixo que decidiu a exigência
  const prefixo = Object.keys(PERMISSAO_DA_ROTA)
    .filter((r) => caminho === r || caminho.startsWith(`${r}/`))
    .sort((a, b) => b.length - a.length)[0];
  return (ALTERNATIVAS_DA_ROTA[prefixo] ?? []).some(atende);
}
