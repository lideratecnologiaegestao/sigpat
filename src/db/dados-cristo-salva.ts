/**
 * Dados da rede "Comunidade Evangélica Cristo Salva".
 *
 * Separado do script de carga porque é conteúdo, não lógica: geografia,
 * catálogos e listas de bens. Quem quiser adaptar a carga para outra entidade
 * troca este arquivo e não mexe no resto.
 */

export type Congregacao = { nome: string; bairro: string };
export type Capital = { cidade: string; uf: string; congregacoes: Congregacao[] };
export type Regiao = { nome: string; sede: string; capitais: Capital[] };

/** As cinco regiões, com a capital de cada estado e algumas congregações. */
export const REGIOES: Regiao[] = [
  {
    nome: "Região Norte", sede: "Manaus",
    capitais: [
      { cidade: "Manaus", uf: "AM", congregacoes: [
        { nome: "Cidade Nova", bairro: "Cidade Nova" },
        { nome: "Compensa", bairro: "Compensa" },
        { nome: "Itacoatiara", bairro: "Interior — Itacoatiara" },
      ] },
      { cidade: "Belém", uf: "PA", congregacoes: [
        { nome: "Icoaraci", bairro: "Icoaraci" },
        { nome: "Marituba", bairro: "Interior — Marituba" },
      ] },
      { cidade: "Porto Velho", uf: "RO", congregacoes: [
        { nome: "Areal", bairro: "Areal" },
        { nome: "Ji-Paraná", bairro: "Interior — Ji-Paraná" },
      ] },
      { cidade: "Rio Branco", uf: "AC", congregacoes: [
        { nome: "Cidade Nova", bairro: "Cidade Nova" },
        { nome: "Cruzeiro do Sul", bairro: "Interior — Cruzeiro do Sul" },
      ] },
      { cidade: "Macapá", uf: "AP", congregacoes: [
        { nome: "Buritizal", bairro: "Buritizal" },
        { nome: "Santana", bairro: "Interior — Santana" },
      ] },
      { cidade: "Boa Vista", uf: "RR", congregacoes: [
        { nome: "Caimbé", bairro: "Caimbé" },
        { nome: "Rorainópolis", bairro: "Interior — Rorainópolis" },
      ] },
      { cidade: "Palmas", uf: "TO", congregacoes: [
        { nome: "Taquaralto", bairro: "Taquaralto" },
        { nome: "Araguaína", bairro: "Interior — Araguaína" },
      ] },
    ],
  },
  {
    nome: "Região Nordeste", sede: "Recife",
    capitais: [
      { cidade: "São Luís", uf: "MA", congregacoes: [
        { nome: "Cohab", bairro: "Cohab" },
        { nome: "Imperatriz", bairro: "Interior — Imperatriz" },
      ] },
      { cidade: "Teresina", uf: "PI", congregacoes: [
        { nome: "Dirceu", bairro: "Dirceu Arcoverde" },
        { nome: "Parnaíba", bairro: "Interior — Parnaíba" },
      ] },
      { cidade: "Fortaleza", uf: "CE", congregacoes: [
        { nome: "Messejana", bairro: "Messejana" },
        { nome: "Barra do Ceará", bairro: "Barra do Ceará" },
        { nome: "Sobral", bairro: "Interior — Sobral" },
      ] },
      { cidade: "Natal", uf: "RN", congregacoes: [
        { nome: "Ponta Negra", bairro: "Ponta Negra" },
        { nome: "Mossoró", bairro: "Interior — Mossoró" },
      ] },
      { cidade: "João Pessoa", uf: "PB", congregacoes: [
        { nome: "Mangabeira", bairro: "Mangabeira" },
        { nome: "Campina Grande", bairro: "Interior — Campina Grande" },
      ] },
      { cidade: "Recife", uf: "PE", congregacoes: [
        { nome: "Boa Viagem", bairro: "Boa Viagem" },
        { nome: "Jaboatão", bairro: "Jaboatão dos Guararapes" },
        { nome: "Caruaru", bairro: "Interior — Caruaru" },
      ] },
      { cidade: "Maceió", uf: "AL", congregacoes: [
        { nome: "Benedito Bentes", bairro: "Benedito Bentes" },
        { nome: "Arapiraca", bairro: "Interior — Arapiraca" },
      ] },
      { cidade: "Aracaju", uf: "SE", congregacoes: [
        { nome: "Farolândia", bairro: "Farolândia" },
        { nome: "Itabaiana", bairro: "Interior — Itabaiana" },
      ] },
      { cidade: "Salvador", uf: "BA", congregacoes: [
        { nome: "Cabula", bairro: "Cabula" },
        { nome: "Itapuã", bairro: "Itapuã" },
        { nome: "Feira de Santana", bairro: "Interior — Feira de Santana" },
      ] },
    ],
  },
  {
    nome: "Região Centro-Oeste", sede: "Goiânia",
    capitais: [
      { cidade: "Goiânia", uf: "GO", congregacoes: [
        { nome: "Campinas", bairro: "Setor Campinas" },
        { nome: "Aparecida", bairro: "Aparecida de Goiânia" },
        { nome: "Anápolis", bairro: "Interior — Anápolis" },
      ] },
      { cidade: "Cuiabá", uf: "MT", congregacoes: [
        { nome: "Coxipó", bairro: "Coxipó" },
        { nome: "Rondonópolis", bairro: "Interior — Rondonópolis" },
      ] },
      { cidade: "Campo Grande", uf: "MS", congregacoes: [
        { nome: "Tiradentes", bairro: "Tiradentes" },
        { nome: "Dourados", bairro: "Interior — Dourados" },
      ] },
      { cidade: "Brasília", uf: "DF", congregacoes: [
        { nome: "Ceilândia", bairro: "Ceilândia" },
        { nome: "Taguatinga", bairro: "Taguatinga" },
        { nome: "Planaltina", bairro: "Planaltina" },
      ] },
    ],
  },
  {
    nome: "Região Sudeste", sede: "São Paulo",
    capitais: [
      { cidade: "São Paulo", uf: "SP", congregacoes: [
        { nome: "Itaquera", bairro: "Itaquera" },
        { nome: "Santo Amaro", bairro: "Santo Amaro" },
        { nome: "Campinas", bairro: "Interior — Campinas" },
      ] },
      { cidade: "Rio de Janeiro", uf: "RJ", congregacoes: [
        { nome: "Madureira", bairro: "Madureira" },
        { nome: "Campo Grande", bairro: "Campo Grande" },
        { nome: "Nova Friburgo", bairro: "Interior — Nova Friburgo" },
      ] },
      { cidade: "Belo Horizonte", uf: "MG", congregacoes: [
        { nome: "Venda Nova", bairro: "Venda Nova" },
        { nome: "Contagem", bairro: "Contagem" },
        { nome: "Juiz de Fora", bairro: "Interior — Juiz de Fora" },
      ] },
      { cidade: "Vitória", uf: "ES", congregacoes: [
        { nome: "Jardim Camburi", bairro: "Jardim Camburi" },
        { nome: "Cachoeiro", bairro: "Interior — Cachoeiro de Itapemirim" },
      ] },
    ],
  },
  {
    nome: "Região Sul", sede: "Curitiba",
    capitais: [
      { cidade: "Curitiba", uf: "PR", congregacoes: [
        { nome: "Boqueirão", bairro: "Boqueirão" },
        { nome: "Londrina", bairro: "Interior — Londrina" },
      ] },
      { cidade: "Florianópolis", uf: "SC", congregacoes: [
        { nome: "Trindade", bairro: "Trindade" },
        { nome: "Joinville", bairro: "Interior — Joinville" },
      ] },
      { cidade: "Porto Alegre", uf: "RS", congregacoes: [
        { nome: "Restinga", bairro: "Restinga" },
        { nome: "Caxias do Sul", bairro: "Interior — Caxias do Sul" },
      ] },
    ],
  },
];

/** Os doze grupos da rede: função, departamento e o que cada um pode fazer. */
export type GrupoDef = {
  chave: string;
  nome: string;
  departamento: string;
  /** Categoria pela qual o grupo é responsável, quando há uma. */
  categoria?: string;
  /**
   * Se o grupo enxerga só o próprio departamento.
   *
   * Vale para ministério — o louvor responde pelos instrumentos do louvor. Não
   * vale para quem serve a unidade inteira: o tesoureiro precisa somar todo o
   * patrimônio da igreja, e o almoxarife atende todos os ministérios. Para
   * esses, o recorte é a unidade do vínculo, e mais nada.
   */
  soDoDepartamento?: boolean;
  /** Tipo de pessoa predominante no grupo. */
  tipoPessoa: string;
  permissoes: string[];
};

const OPERA_BENS = ["asset:view", "asset:create", "asset:update", "asset:checkout", "asset:checkin", "movement:view", "movement:create"];
const SO_VE = ["asset:view", "person:view"];

export const GRUPOS: GrupoDef[] = [
  {
    chave: "pastores", nome: "Pastores", departamento: "Pastoral", tipoPessoa: "pastor",
    permissoes: [...OPERA_BENS, "asset:delete", "person:view", "person:create", "person:update",
      "vehicle:view", "trip:view", "trip:checkout", "trip:checkin", "real_estate:view", "report:view", "kit:view"],
  },
  {
    chave: "diaconos", nome: "Diáconos", departamento: "Diaconia", tipoPessoa: "diacono",
    permissoes: [...OPERA_BENS, "person:view", "kit:view", "real_estate:view"],
  },
  {
    chave: "louvor", soDoDepartamento: true, nome: "Ministério de Louvor", departamento: "Ministério de Louvor",
    categoria: "Instrumentos musicais", tipoPessoa: "lider_de_louvor",
    permissoes: [...OPERA_BENS, "kit:view", "kit:checkout", "kit:checkin"],
  },
  {
    chave: "midia", soDoDepartamento: true, nome: "Ministério de Mídia", departamento: "Ministério de Mídia",
    categoria: "Áudio e vídeo", tipoPessoa: "lider_de_midia",
    permissoes: [...OPERA_BENS, "kit:view", "kit:checkout", "kit:checkin"],
  },
  {
    chave: "artisticas", soDoDepartamento: true, nome: "Ministério de Expressões Artísticas", departamento: "Expressões Artísticas",
    categoria: "Cenografia e figurino", tipoPessoa: "lider_ministerial",
    permissoes: [...OPERA_BENS],
  },
  {
    chave: "contabilidade", nome: "Contabilidade", departamento: "Contabilidade", tipoPessoa: "colaborador",
    permissoes: ["asset:view", "real_estate:view", "vehicle:view", "report:view", "report:export",
      "contabil:view", "contabil:manage"],
  },
  {
    chave: "almoxarifado", nome: "Almoxarifado", departamento: "Almoxarifado", tipoPessoa: "colaborador",
    permissoes: [...OPERA_BENS, "asset:audit", "report:view"],
  },
  {
    chave: "escola-lideres", soDoDepartamento: true, nome: "Escola de Líderes", departamento: "Escola de Líderes", tipoPessoa: "lider_ministerial",
    permissoes: [...SO_VE, "asset:checkout", "asset:checkin"],
  },
  {
    chave: "rede-jovens", soDoDepartamento: true, nome: "Rede de Jovens", departamento: "Rede de Jovens", tipoPessoa: "lider_de_celula",
    permissoes: [...SO_VE, "asset:checkout", "asset:checkin"],
  },
  {
    chave: "rede-adultos", soDoDepartamento: true, nome: "Rede de Adultos", departamento: "Rede de Adultos", tipoPessoa: "lider_de_celula",
    permissoes: [...SO_VE, "asset:checkout", "asset:checkin"],
  },
  {
    chave: "rede-casais", soDoDepartamento: true, nome: "Rede de Casais", departamento: "Rede de Casais", tipoPessoa: "lider_de_celula",
    permissoes: [...SO_VE, "asset:checkout", "asset:checkin"],
  },
  {
    chave: "colaboradores", nome: "Colaboradores", departamento: "Secretaria e Colaboradores", tipoPessoa: "colaborador",
    permissoes: [...SO_VE],
  },
];

export const CATEGORIAS = [
  "Instrumentos musicais", "Áudio e vídeo", "Informática", "Mobiliário",
  "Climatização", "Eletrodomésticos", "Cenografia e figurino", "Iluminação",
  "Material de escritório", "Livros e material didático", "Veículos", "Imóveis",
];

/** Modelo de bem: nome, categoria, se exige série, faixa de valor e onde entra. */
export type BemDef = {
  nome: string; categoria: string; valor: number;
  /** Em que porte de unidade este bem aparece. */
  porte: ("nacional" | "regional" | "capital" | "congregacao")[];
  /** Quantas unidades do mesmo bem. */
  qtd?: number;
  serie?: boolean;
};

const TODOS: BemDef["porte"] = ["nacional", "regional", "capital", "congregacao"];
const GRANDES: BemDef["porte"] = ["nacional", "regional", "capital"];

export const BENS: BemDef[] = [
  // ------------------------------------------------------------ louvor
  { nome: "Violão eletroacústico", categoria: "Instrumentos musicais", valor: 2200, porte: TODOS, serie: true },
  { nome: "Guitarra elétrica", categoria: "Instrumentos musicais", valor: 3400, porte: GRANDES, serie: true },
  { nome: "Contrabaixo elétrico", categoria: "Instrumentos musicais", valor: 3900, porte: GRANDES, serie: true },
  { nome: "Teclado sintetizador 61 teclas", categoria: "Instrumentos musicais", valor: 5600, porte: TODOS, serie: true },
  { nome: "Bateria acústica completa", categoria: "Instrumentos musicais", valor: 8900, porte: GRANDES, serie: true },
  { nome: "Cajón", categoria: "Instrumentos musicais", valor: 650, porte: TODOS },
  { nome: "Amplificador de guitarra", categoria: "Instrumentos musicais", valor: 2800, porte: GRANDES, serie: true },
  { nome: "Microfone dinâmico", categoria: "Áudio e vídeo", valor: 620, porte: TODOS, qtd: 4, serie: true },
  { nome: "Microfone sem fio duplo", categoria: "Áudio e vídeo", valor: 2400, porte: GRANDES, serie: true },

  // -------------------------------------------------------------- mídia
  { nome: "Mesa de som digital 32 canais", categoria: "Áudio e vídeo", valor: 14500, porte: GRANDES, serie: true },
  { nome: "Mesa de som analógica 16 canais", categoria: "Áudio e vídeo", valor: 3200, porte: ["congregacao"], serie: true },
  { nome: "Caixa acústica ativa", categoria: "Áudio e vídeo", valor: 3600, porte: TODOS, qtd: 2, serie: true },
  { nome: "Monitor de retorno", categoria: "Áudio e vídeo", valor: 1900, porte: GRANDES, qtd: 2, serie: true },
  { nome: "Projetor multimídia", categoria: "Áudio e vídeo", valor: 4700, porte: TODOS, serie: true },
  { nome: "Tela de projeção retrátil", categoria: "Áudio e vídeo", valor: 1400, porte: TODOS },
  { nome: "Câmera de vídeo", categoria: "Áudio e vídeo", valor: 9800, porte: GRANDES, serie: true },
  { nome: "Tripé profissional", categoria: "Áudio e vídeo", valor: 1200, porte: GRANDES },
  { nome: "Switcher de vídeo", categoria: "Áudio e vídeo", valor: 5400, porte: ["nacional", "regional"], serie: true },
  { nome: "Notebook de transmissão", categoria: "Informática", valor: 6800, porte: GRANDES, serie: true },

  // -------------------------------------------------------- secretaria
  { nome: "Computador da secretaria", categoria: "Informática", valor: 4300, porte: TODOS, serie: true },
  { nome: "Impressora multifuncional", categoria: "Informática", valor: 2100, porte: TODOS, serie: true },
  { nome: "Roteador Wi-Fi", categoria: "Informática", valor: 700, porte: TODOS, serie: true },
  { nome: "Nobreak 1500 VA", categoria: "Informática", valor: 1300, porte: GRANDES, serie: true },

  // --------------------------------------------------------- mobiliário
  { nome: "Cadeira estofada do templo", categoria: "Mobiliário", valor: 190, porte: TODOS, qtd: 6 },
  { nome: "Púlpito em acrílico", categoria: "Mobiliário", valor: 1600, porte: TODOS },
  { nome: "Mesa de reunião", categoria: "Mobiliário", valor: 1800, porte: GRANDES },
  { nome: "Armário de aço", categoria: "Mobiliário", valor: 1200, porte: TODOS, qtd: 2 },
  { nome: "Estante para livros", categoria: "Mobiliário", valor: 900, porte: GRANDES },

  // ---------------------------------------------------------- conforto
  { nome: "Ar-condicionado split 24.000 BTUs", categoria: "Climatização", valor: 4200, porte: TODOS, qtd: 2, serie: true },
  { nome: "Ventilador de coluna", categoria: "Climatização", valor: 480, porte: TODOS, qtd: 3 },
  { nome: "Refrigerador duplex", categoria: "Eletrodomésticos", valor: 3800, porte: TODOS, serie: true },
  { nome: "Freezer horizontal", categoria: "Eletrodomésticos", valor: 3100, porte: GRANDES, serie: true },
  { nome: "Cafeteira industrial", categoria: "Eletrodomésticos", valor: 1500, porte: TODOS },
  { nome: "Forno micro-ondas", categoria: "Eletrodomésticos", valor: 900, porte: TODOS, serie: true },

  // ------------------------------------------------- artes e iluminação
  { nome: "Refletor LED de palco", categoria: "Iluminação", valor: 1100, porte: GRANDES, qtd: 4 },
  { nome: "Mesa controladora de luz (DMX)", categoria: "Iluminação", valor: 2600, porte: ["nacional", "regional"], serie: true },
  { nome: "Painel cenográfico modular", categoria: "Cenografia e figurino", valor: 2300, porte: GRANDES },
  { nome: "Baú de figurinos", categoria: "Cenografia e figurino", valor: 700, porte: TODOS },
  { nome: "Máquina de fumaça", categoria: "Cenografia e figurino", valor: 1400, porte: ["nacional", "regional"] },
];

export const CONSUMIVEIS = [
  { nome: "Papel A4 (resma)", unidade: "resma", min: 5, saldo: 18 },
  { nome: "Café torrado e moído 500 g", unidade: "pct", min: 10, saldo: 24 },
  { nome: "Açúcar refinado 1 kg", unidade: "kg", min: 5, saldo: 12 },
  { nome: "Copo descartável 200 ml (cento)", unidade: "cento", min: 10, saldo: 8 },
  { nome: "Material de limpeza (kit)", unidade: "kit", min: 4, saldo: 9 },
  { nome: "Pilha alcalina AA (cartela)", unidade: "cartela", min: 12, saldo: 10 },
  { nome: "Lâmpada LED 12 W", unidade: "un", min: 10, saldo: 26 },
  { nome: "Água mineral 20 L (galão)", unidade: "galão", min: 4, saldo: 6 },
];

export const ACESSORIOS = [
  { nome: "Cabo XLR 10 m", qtd: 12, min: 4 },
  { nome: "Cabo P10 5 m", qtd: 10, min: 3 },
  { nome: "Pedestal de microfone", qtd: 8, min: 2 },
  { nome: "Fone de ouvido de retorno", qtd: 6, min: 2 },
  { nome: "Extensão elétrica 10 m", qtd: 6, min: 2 },
  { nome: "Bateria recarregável 9 V", qtd: 16, min: 6 },
];

export const VEICULOS = [
  { modelo: "Sprinter 416", marca: "Mercedes-Benz", categoria: "van", lugares: 20, valor: 320000 },
  { modelo: "Ducato Minibus", marca: "Fiat", categoria: "van", lugares: 16, valor: 285000 },
  { modelo: "Master 16 lugares", marca: "Renault", categoria: "van", lugares: 16, valor: 265000 },
  { modelo: "Spin 1.8", marca: "Chevrolet", categoria: "car", lugares: 7, valor: 118000 },
  { modelo: "Strada Freedom", marca: "Fiat", categoria: "truck", lugares: 2, valor: 132000 },
  { modelo: "Kombi Furgão", marca: "Volkswagen", categoria: "van", lugares: 9, valor: 68000 },
];

/** Nomes para as pessoas — combinados de forma determinística. */
export const NOMES = [
  "Ana", "Antônio", "Beatriz", "Bruno", "Carla", "Carlos", "Cláudia", "Daniel", "Débora", "Eduardo",
  "Elaine", "Fábio", "Fernanda", "Gabriel", "Gisele", "Gustavo", "Helena", "Hugo", "Isabel", "Ivan",
  "Joana", "João", "Juliana", "Lucas", "Luciana", "Marcos", "Maria", "Mateus", "Natália", "Nilton",
  "Patrícia", "Paulo", "Rafael", "Raquel", "Renato", "Rita", "Rodrigo", "Sandra", "Sérgio", "Simone",
  "Tiago", "Vanessa", "Vitor", "Yara", "Zilda",
];

export const SOBRENOMES = [
  "Almeida", "Alves", "Araújo", "Barbosa", "Barros", "Batista", "Cardoso", "Carvalho", "Castro",
  "Costa", "Dias", "Duarte", "Farias", "Fernandes", "Ferreira", "Freitas", "Gomes", "Gonçalves",
  "Lima", "Lopes", "Machado", "Martins", "Melo", "Mendes", "Moraes", "Moreira", "Nascimento",
  "Nunes", "Oliveira", "Pereira", "Pinto", "Ramos", "Ribeiro", "Rocha", "Rodrigues", "Santos",
  "Silva", "Souza", "Teixeira", "Vieira",
];

/** Tipos de pessoa da rede — viram itens da lista `person_type`. */
export const TIPOS_PESSOA: { codigo: string; rotulo: string }[] = [
  { codigo: "pastor", rotulo: "Pastor(a)" },
  { codigo: "presbitero", rotulo: "Presbítero(a)" },
  { codigo: "diacono", rotulo: "Diácono(isa)" },
  { codigo: "lider_de_louvor", rotulo: "Líder de louvor" },
  { codigo: "lider_de_midia", rotulo: "Líder de mídia" },
  { codigo: "lider_de_celula", rotulo: "Líder de célula" },
  { codigo: "lider_ministerial", rotulo: "Líder ministerial" },
  { codigo: "obreiro", rotulo: "Obreiro(a)" },
  { codigo: "colaborador", rotulo: "Colaborador(a)" },
  { codigo: "membro", rotulo: "Membro" },
];

/** Locadores fictícios para os contratos de aluguel. */
export const LOCADORES = [
  { nome: "Imobiliária Boa Terra Ltda.", contato: "(61) 3333-1010" },
  { nome: "Condomínio Central Empreendimentos", contato: "(11) 4004-2020" },
  { nome: "Espólio de Manuel Torres", contato: "(81) 3232-3030" },
  { nome: "Administradora Novo Lar", contato: "(85) 3131-4040" },
  { nome: "Patrimonial São Jorge S/A", contato: "(51) 3030-5050" },
  { nome: "Irmãos Vasconcelos Imóveis", contato: "(92) 3222-6060" },
];
