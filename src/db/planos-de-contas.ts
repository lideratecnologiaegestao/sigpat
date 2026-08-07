/**
 * Planos de contas do imobilizado por natureza jurídica.
 *
 * Cobre só a parte que o SIGPAT controla — o Ativo Imobilizado, a depreciação
 * acumulada e as contrapartidas de resultado. Não é o plano de contas completo
 * da entidade: esse vive na contabilidade, e os códigos aqui devem ser
 * conferidos com o contador antes do uso.
 *
 * Taxas anuais seguem as usuais da IN RFB 1.700/2017 (Anexo III) como ponto de
 * partida; a vida útil contábil (CPC 27) pode ser diferente.
 */

export type ContaPadrao = {
  codigo: string;
  nome: string;
  grupo: "imobilizado" | "depreciacao_acumulada" | "despesa_depreciacao" | "receita_doacao" | "patrimonio" | "outro";
  natureza: "devedora" | "credora";
  analitica: boolean;
  taxa?: number;
  /** Código da conta de depreciação acumulada correspondente. */
  depreciacao?: string;
  /** Índice sugerido para corrigir os bens desta conta. */
  indice?: string;
};

/** Empresas: Ltda, S.A., EIRELI, empresário individual, MEI, cooperativa. */
const EMPRESA: ContaPadrao[] = [
  { codigo: "1", nome: "ATIVO", grupo: "outro", natureza: "devedora", analitica: false },
  { codigo: "1.2", nome: "Ativo Não Circulante", grupo: "outro", natureza: "devedora", analitica: false },
  { codigo: "1.2.3", nome: "Imobilizado", grupo: "imobilizado", natureza: "devedora", analitica: false },

  { codigo: "1.2.3.01", nome: "Terrenos", grupo: "imobilizado", natureza: "devedora", analitica: true, indice: "INCC" },
  { codigo: "1.2.3.02", nome: "Edificações", grupo: "imobilizado", natureza: "devedora", analitica: true, taxa: 4, depreciacao: "1.2.3.90.02", indice: "INCC" },
  { codigo: "1.2.3.03", nome: "Instalações", grupo: "imobilizado", natureza: "devedora", analitica: true, taxa: 10, depreciacao: "1.2.3.90.03", indice: "INCC" },
  { codigo: "1.2.3.04", nome: "Máquinas e Equipamentos", grupo: "imobilizado", natureza: "devedora", analitica: true, taxa: 10, depreciacao: "1.2.3.90.04", indice: "IPCA" },
  { codigo: "1.2.3.05", nome: "Móveis e Utensílios", grupo: "imobilizado", natureza: "devedora", analitica: true, taxa: 10, depreciacao: "1.2.3.90.05", indice: "IPCA" },
  { codigo: "1.2.3.06", nome: "Computadores e Periféricos", grupo: "imobilizado", natureza: "devedora", analitica: true, taxa: 20, depreciacao: "1.2.3.90.06", indice: "IPCA" },
  { codigo: "1.2.3.07", nome: "Veículos", grupo: "imobilizado", natureza: "devedora", analitica: true, taxa: 20, depreciacao: "1.2.3.90.07", indice: "FIPE" },
  { codigo: "1.2.3.08", nome: "Ferramentas", grupo: "imobilizado", natureza: "devedora", analitica: true, taxa: 15, depreciacao: "1.2.3.90.08", indice: "IPCA" },
  { codigo: "1.2.3.09", nome: "Benfeitorias em Imóveis de Terceiros", grupo: "imobilizado", natureza: "devedora", analitica: true, taxa: 10, depreciacao: "1.2.3.90.09", indice: "INCC" },

  { codigo: "1.2.3.90", nome: "(-) Depreciação Acumulada", grupo: "depreciacao_acumulada", natureza: "credora", analitica: false },
  { codigo: "1.2.3.90.02", nome: "(-) Depreciação — Edificações", grupo: "depreciacao_acumulada", natureza: "credora", analitica: true },
  { codigo: "1.2.3.90.03", nome: "(-) Depreciação — Instalações", grupo: "depreciacao_acumulada", natureza: "credora", analitica: true },
  { codigo: "1.2.3.90.04", nome: "(-) Depreciação — Máquinas e Equipamentos", grupo: "depreciacao_acumulada", natureza: "credora", analitica: true },
  { codigo: "1.2.3.90.05", nome: "(-) Depreciação — Móveis e Utensílios", grupo: "depreciacao_acumulada", natureza: "credora", analitica: true },
  { codigo: "1.2.3.90.06", nome: "(-) Depreciação — Computadores", grupo: "depreciacao_acumulada", natureza: "credora", analitica: true },
  { codigo: "1.2.3.90.07", nome: "(-) Depreciação — Veículos", grupo: "depreciacao_acumulada", natureza: "credora", analitica: true },
  { codigo: "1.2.3.90.08", nome: "(-) Depreciação — Ferramentas", grupo: "depreciacao_acumulada", natureza: "credora", analitica: true },
  { codigo: "1.2.3.90.09", nome: "(-) Depreciação — Benfeitorias", grupo: "depreciacao_acumulada", natureza: "credora", analitica: true },

  { codigo: "3", nome: "DESPESAS", grupo: "outro", natureza: "devedora", analitica: false },
  { codigo: "3.1.5", nome: "Despesas de Depreciação", grupo: "despesa_depreciacao", natureza: "devedora", analitica: true },
];

/**
 * Entidades sem finalidade de lucros (ITG 2002): associação, fundação, igreja.
 * Trocam "Capital Social" por "Patrimônio Social" e reconhecem doação de bens
 * como receita, não como compra.
 */
const SEM_FINS_LUCRATIVOS: ContaPadrao[] = [
  { codigo: "1", nome: "ATIVO", grupo: "outro", natureza: "devedora", analitica: false },
  { codigo: "1.2", nome: "Ativo Não Circulante", grupo: "outro", natureza: "devedora", analitica: false },
  { codigo: "1.2.3", nome: "Imobilizado", grupo: "imobilizado", natureza: "devedora", analitica: false },

  { codigo: "1.2.3.01", nome: "Terrenos", grupo: "imobilizado", natureza: "devedora", analitica: true, indice: "INCC" },
  { codigo: "1.2.3.02", nome: "Templos e Edificações", grupo: "imobilizado", natureza: "devedora", analitica: true, taxa: 4, depreciacao: "1.2.3.90.02", indice: "INCC" },
  { codigo: "1.2.3.03", nome: "Instalações", grupo: "imobilizado", natureza: "devedora", analitica: true, taxa: 10, depreciacao: "1.2.3.90.03", indice: "INCC" },
  { codigo: "1.2.3.04", nome: "Equipamentos de Som e Imagem", grupo: "imobilizado", natureza: "devedora", analitica: true, taxa: 10, depreciacao: "1.2.3.90.04", indice: "IPCA" },
  { codigo: "1.2.3.05", nome: "Móveis e Utensílios", grupo: "imobilizado", natureza: "devedora", analitica: true, taxa: 10, depreciacao: "1.2.3.90.05", indice: "IPCA" },
  { codigo: "1.2.3.06", nome: "Computadores e Periféricos", grupo: "imobilizado", natureza: "devedora", analitica: true, taxa: 20, depreciacao: "1.2.3.90.06", indice: "IPCA" },
  { codigo: "1.2.3.07", nome: "Veículos", grupo: "imobilizado", natureza: "devedora", analitica: true, taxa: 20, depreciacao: "1.2.3.90.07", indice: "FIPE" },
  { codigo: "1.2.3.08", nome: "Instrumentos Musicais", grupo: "imobilizado", natureza: "devedora", analitica: true, taxa: 10, depreciacao: "1.2.3.90.08", indice: "IPCA" },
  { codigo: "1.2.3.09", nome: "Biblioteca e Acervo", grupo: "imobilizado", natureza: "devedora", analitica: true, taxa: 10, depreciacao: "1.2.3.90.09", indice: "IPCA" },
  // Cozinha, gerador, ar-condicionado e ferramentas também existem numa igreja
  // ou numa ONG — sem estas contas esses bens ficariam sem classificação.
  { codigo: "1.2.3.10", nome: "Máquinas e Equipamentos", grupo: "imobilizado", natureza: "devedora", analitica: true, taxa: 10, depreciacao: "1.2.3.90.10", indice: "IPCA" },
  { codigo: "1.2.3.11", nome: "Ferramentas", grupo: "imobilizado", natureza: "devedora", analitica: true, taxa: 15, depreciacao: "1.2.3.90.11", indice: "IPCA" },

  { codigo: "1.2.3.90", nome: "(-) Depreciação Acumulada", grupo: "depreciacao_acumulada", natureza: "credora", analitica: false },
  { codigo: "1.2.3.90.02", nome: "(-) Depreciação — Templos e Edificações", grupo: "depreciacao_acumulada", natureza: "credora", analitica: true },
  { codigo: "1.2.3.90.03", nome: "(-) Depreciação — Instalações", grupo: "depreciacao_acumulada", natureza: "credora", analitica: true },
  { codigo: "1.2.3.90.04", nome: "(-) Depreciação — Som e Imagem", grupo: "depreciacao_acumulada", natureza: "credora", analitica: true },
  { codigo: "1.2.3.90.05", nome: "(-) Depreciação — Móveis e Utensílios", grupo: "depreciacao_acumulada", natureza: "credora", analitica: true },
  { codigo: "1.2.3.90.06", nome: "(-) Depreciação — Computadores", grupo: "depreciacao_acumulada", natureza: "credora", analitica: true },
  { codigo: "1.2.3.90.07", nome: "(-) Depreciação — Veículos", grupo: "depreciacao_acumulada", natureza: "credora", analitica: true },
  { codigo: "1.2.3.90.08", nome: "(-) Depreciação — Instrumentos Musicais", grupo: "depreciacao_acumulada", natureza: "credora", analitica: true },
  { codigo: "1.2.3.90.09", nome: "(-) Depreciação — Biblioteca e Acervo", grupo: "depreciacao_acumulada", natureza: "credora", analitica: true },
  { codigo: "1.2.3.90.10", nome: "(-) Depreciação — Máquinas e Equipamentos", grupo: "depreciacao_acumulada", natureza: "credora", analitica: true },
  { codigo: "1.2.3.90.11", nome: "(-) Depreciação — Ferramentas", grupo: "depreciacao_acumulada", natureza: "credora", analitica: true },

  { codigo: "2.3", nome: "PATRIMÔNIO LÍQUIDO", grupo: "patrimonio", natureza: "credora", analitica: false },
  { codigo: "2.3.1", nome: "Patrimônio Social", grupo: "patrimonio", natureza: "credora", analitica: true },

  { codigo: "3", nome: "DESPESAS", grupo: "outro", natureza: "devedora", analitica: false },
  { codigo: "3.1.5", nome: "Despesas de Depreciação", grupo: "despesa_depreciacao", natureza: "devedora", analitica: true },

  { codigo: "4", nome: "RECEITAS", grupo: "outro", natureza: "credora", analitica: false },
  { codigo: "4.2.1", nome: "Doações de Bens (valor justo)", grupo: "receita_doacao", natureza: "credora", analitica: true },
];

export const PLANOS: Record<string, { rotulo: string; contas: ContaPadrao[] }> = {
  ltda: { rotulo: "Sociedade Limitada", contas: EMPRESA },
  sa: { rotulo: "Sociedade Anônima", contas: EMPRESA },
  eireli: { rotulo: "EIRELI", contas: EMPRESA },
  empresario_individual: { rotulo: "Empresário individual", contas: EMPRESA },
  mei: { rotulo: "MEI", contas: EMPRESA },
  cooperativa: { rotulo: "Cooperativa", contas: EMPRESA },
  associacao: { rotulo: "Associação", contas: SEM_FINS_LUCRATIVOS },
  fundacao: { rotulo: "Fundação", contas: SEM_FINS_LUCRATIVOS },
  igreja: { rotulo: "Igreja / organização religiosa", contas: SEM_FINS_LUCRATIVOS },
  outra: { rotulo: "Outra", contas: EMPRESA },
};

export const NATUREZAS = Object.entries(PLANOS).map(([valor, p]) => ({ valor, rotulo: p.rotulo }));

export const REGIMES = [
  { valor: "simples", rotulo: "Simples Nacional" },
  { valor: "presumido", rotulo: "Lucro Presumido" },
  { valor: "real", rotulo: "Lucro Real" },
  { valor: "imune", rotulo: "Imune (art. 150, VI, CF)" },
  { valor: "isenta", rotulo: "Isenta" },
];

/** Índices comuns; os valores mensais são lançados pela entidade. */
export const INDICES_PADRAO = [
  { codigo: "IPCA", nome: "IPCA — IBGE", descricao: "Índice oficial de inflação ao consumidor." },
  { codigo: "IGPM", nome: "IGP-M — FGV", descricao: "Usado em contratos e imóveis." },
  { codigo: "INCC", nome: "INCC — FGV", descricao: "Custo da construção civil; adequado a edificações." },
  { codigo: "INPC", nome: "INPC — IBGE", descricao: "Inflação para faixas de renda mais baixas." },
  { codigo: "FIPE", nome: "Tabela FIPE", descricao: "Variação de preço de veículos." },
];
