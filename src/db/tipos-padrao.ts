/**
 * Domínios de classificação e seus valores iniciais.
 *
 * Duas naturezas convivem aqui:
 *
 *  - `editavel: true`  — lista de classificação pura. A entidade acrescenta,
 *    renomeia, reordena e desativa à vontade. É o caso dos tipos de pessoa:
 *    uma igreja tem pastor e diácono, uma escola tem professor e responsável.
 *
 *  - `editavel: false` — o programa decide o que fazer com base no código
 *    (uma reserva "em uso" não pode ser retirada de novo; uma sessão de
 *    inventário "encerrada" não aceita contagem). Aqui o código é fixo e só o
 *    rótulo pode ser reescrito, para a tela falar a língua da casa sem que a
 *    regra mude por baixo.
 *
 * `sugestoes` são valores extras oferecidos na instalação conforme o tipo da
 * organização — ponto de partida, não obrigação.
 */

export type ValorPadrao = { codigo: string; rotulo: string; cor?: string; padrao?: boolean };

export type DominioDef = {
  dominio: string;
  titulo: string;
  descricao: string;
  editavel: boolean;
  /** Onde a lista aparece, para a tela de administração situar quem edita. */
  onde: string;
  valores: ValorPadrao[];
  sugestoes?: Partial<Record<"church" | "school" | "company", ValorPadrao[]>>;
};

export const DOMINIOS: DominioDef[] = [
  {
    dominio: "person_type",
    titulo: "Tipos de pessoa",
    descricao: "Como as pessoas do cadastro são classificadas.",
    editavel: true,
    onde: "Cadastro de pessoas",
    valores: [
      { codigo: "member", rotulo: "Membro", padrao: true },
      { codigo: "student", rotulo: "Aluno" },
      { codigo: "employee", rotulo: "Funcionário" },
      { codigo: "third_party", rotulo: "Terceiro" },
      { codigo: "other", rotulo: "Outro" },
    ],
    sugestoes: {
      church: [
        { codigo: "pastor", rotulo: "Pastor" },
        { codigo: "pastora", rotulo: "Pastora" },
        { codigo: "presbitero", rotulo: "Presbítero" },
        { codigo: "diacono", rotulo: "Diácono" },
        { codigo: "diaconisa", rotulo: "Diaconisa" },
        { codigo: "lider_celula", rotulo: "Líder de célula" },
        { codigo: "lider_louvor", rotulo: "Líder de louvor" },
        { codigo: "lider_midia", rotulo: "Líder de mídia" },
        { codigo: "lider_infantil", rotulo: "Líder do ministério infantil" },
        { codigo: "lider_jovens", rotulo: "Líder de jovens" },
        { codigo: "musico", rotulo: "Músico" },
        { codigo: "operador_som", rotulo: "Operador de som" },
        { codigo: "recepcionista", rotulo: "Recepcionista" },
        { codigo: "voluntario", rotulo: "Voluntário" },
        { codigo: "colaborador", rotulo: "Colaborador" },
        { codigo: "congregado", rotulo: "Congregado" },
        { codigo: "visitante", rotulo: "Visitante" },
      ],
      school: [
        { codigo: "professor", rotulo: "Professor" },
        { codigo: "coordenador", rotulo: "Coordenador" },
        { codigo: "diretor", rotulo: "Diretor" },
        { codigo: "responsavel", rotulo: "Responsável / pai" },
        { codigo: "secretaria", rotulo: "Secretaria" },
        { codigo: "auxiliar", rotulo: "Auxiliar" },
        { codigo: "estagiario", rotulo: "Estagiário" },
      ],
      company: [
        { codigo: "colaborador", rotulo: "Colaborador" },
        { codigo: "gestor", rotulo: "Gestor" },
        { codigo: "diretor", rotulo: "Diretor" },
        { codigo: "socio", rotulo: "Sócio" },
        { codigo: "estagiario", rotulo: "Estagiário" },
        { codigo: "prestador", rotulo: "Prestador de serviço" },
      ],
    },
  },
  {
    dominio: "location_type",
    titulo: "Tipos de local",
    descricao: "Classificação dos locais físicos na hierarquia.",
    editavel: true,
    onde: "Cadastro de locais",
    valores: [
      { codigo: "branch", rotulo: "Filial" },
      { codigo: "building", rotulo: "Prédio" },
      { codigo: "floor", rotulo: "Andar" },
      { codigo: "room", rotulo: "Sala", padrao: true },
      { codigo: "shelf", rotulo: "Prateleira" },
      { codigo: "warehouse", rotulo: "Depósito" },
      { codigo: "vehicle", rotulo: "Veículo" },
      { codigo: "external", rotulo: "Externo" },
    ],
    sugestoes: {
      church: [
        { codigo: "templo", rotulo: "Templo" },
        { codigo: "santuario", rotulo: "Santuário" },
        { codigo: "salao", rotulo: "Salão" },
        { codigo: "sala_celula", rotulo: "Sala de célula" },
        { codigo: "secretaria", rotulo: "Secretaria" },
        { codigo: "cozinha", rotulo: "Cozinha" },
      ],
      school: [
        { codigo: "sala_aula", rotulo: "Sala de aula" },
        { codigo: "laboratorio", rotulo: "Laboratório" },
        { codigo: "biblioteca", rotulo: "Biblioteca" },
        { codigo: "quadra", rotulo: "Quadra" },
        { codigo: "refeitorio", rotulo: "Refeitório" },
      ],
    },
  },
  {
    dominio: "vehicle_category",
    titulo: "Tipos de veículo",
    descricao: "Carroceria ou porte do veículo.",
    editavel: true,
    onde: "Cadastro de veículos",
    valores: [
      { codigo: "car", rotulo: "Carro", padrao: true },
      { codigo: "van", rotulo: "Van" },
      { codigo: "bus", rotulo: "Ônibus" },
      { codigo: "truck", rotulo: "Caminhão" },
      { codigo: "motorcycle", rotulo: "Moto" },
      { codigo: "other", rotulo: "Outro" },
    ],
    sugestoes: {
      church: [
        { codigo: "microonibus", rotulo: "Micro-ônibus" },
        { codigo: "kombi", rotulo: "Kombi / furgão" },
      ],
      school: [
        { codigo: "microonibus", rotulo: "Micro-ônibus" },
        { codigo: "escolar", rotulo: "Transporte escolar" },
      ],
      company: [
        { codigo: "utilitario", rotulo: "Utilitário" },
        { codigo: "empilhadeira", rotulo: "Empilhadeira" },
      ],
    },
  },
  {
    dominio: "fuel_type",
    titulo: "Combustíveis",
    descricao: "Combustível que o veículo utiliza.",
    editavel: true,
    onde: "Cadastro de veículos",
    valores: [
      { codigo: "flex", rotulo: "Flex", padrao: true },
      { codigo: "gasoline", rotulo: "Gasolina" },
      { codigo: "ethanol", rotulo: "Etanol" },
      { codigo: "diesel", rotulo: "Diesel" },
      { codigo: "electric", rotulo: "Elétrico" },
      { codigo: "gnv", rotulo: "GNV" },
    ],
  },
  {
    dominio: "real_estate_kind",
    titulo: "Tipos de imóvel",
    descricao: "Natureza do bem imóvel.",
    editavel: true,
    onde: "Cadastro de bens imóveis",
    valores: [
      { codigo: "land", rotulo: "Terreno" },
      { codigo: "building", rotulo: "Edificação", padrao: true },
      { codigo: "room", rotulo: "Sala" },
      { codigo: "other", rotulo: "Outro" },
    ],
    sugestoes: {
      church: [
        { codigo: "templo", rotulo: "Templo" },
        { codigo: "casa_pastoral", rotulo: "Casa pastoral" },
        { codigo: "acampamento", rotulo: "Acampamento / chácara" },
        { codigo: "cemiterio", rotulo: "Cemitério" },
      ],
    },
  },
  {
    dominio: "occupancy_type",
    titulo: "Formas de ocupação",
    descricao: "A que título o imóvel é ocupado.",
    editavel: true,
    onde: "Cadastro de bens imóveis",
    valores: [
      { codigo: "own", rotulo: "Próprio", padrao: true },
      { codigo: "rented", rotulo: "Alugado" },
      { codigo: "lent", rotulo: "Cedido" },
    ],
    sugestoes: {
      church: [
        { codigo: "comodato", rotulo: "Comodato" },
        { codigo: "usufruto", rotulo: "Usufruto" },
      ],
    },
  },
  {
    dominio: "maintenance_type",
    titulo: "Tipos de manutenção",
    descricao: "Natureza da ordem de manutenção.",
    editavel: true,
    onde: "Ordens de manutenção",
    valores: [
      { codigo: "repair", rotulo: "Corretiva", padrao: true },
      { codigo: "preventive", rotulo: "Preventiva" },
      { codigo: "inspection", rotulo: "Inspeção" },
      { codigo: "calibration", rotulo: "Calibração" },
      { codigo: "upgrade", rotulo: "Melhoria" },
    ],
  },
  {
    dominio: "inv_condition",
    titulo: "Estados de conservação",
    descricao: "Como o bem é avaliado no inventário e na devolução.",
    editavel: true,
    onde: "Inventário e devolução de empréstimos",
    valores: [
      { codigo: "good", rotulo: "Bom", cor: "#16a34a", padrao: true },
      { codigo: "fair", rotulo: "Regular", cor: "#d97706" },
      { codigo: "damaged", rotulo: "Danificado", cor: "#dc2626" },
      { codigo: "repair", rotulo: "Precisa de reparo", cor: "#d97706" },
      { codigo: "discard", rotulo: "Para descarte", cor: "#6b7280" },
    ],
  },
  {
    dominio: "vehicle_part_type",
    titulo: "Tipos de peça e insumo",
    descricao: "Classificação do que é trocado no veículo.",
    editavel: true,
    onde: "Frota — peças e óleo",
    valores: [
      { codigo: "peca", rotulo: "Peça", padrao: true },
      { codigo: "oleo", rotulo: "Óleo / lubrificante" },
      { codigo: "filtro", rotulo: "Filtro" },
      { codigo: "fluido", rotulo: "Fluido" },
      { codigo: "servico", rotulo: "Serviço" },
      { codigo: "outro", rotulo: "Outro" },
    ],
  },
  {
    dominio: "vehicle_doc_type",
    titulo: "Documentos de veículo",
    descricao: "Documentos com validade acompanhados pela frota.",
    editavel: true,
    onde: "Frota — documentos",
    valores: [
      { codigo: "crlv", rotulo: "CRLV", padrao: true },
      { codigo: "ipva", rotulo: "IPVA" },
      { codigo: "licenciamento", rotulo: "Licenciamento" },
      { codigo: "tacografo", rotulo: "Tacógrafo" },
      { codigo: "antt", rotulo: "ANTT" },
      { codigo: "vistoria", rotulo: "Vistoria" },
      { codigo: "dpvat", rotulo: "DPVAT" },
    ],
  },
  {
    dominio: "tag_type",
    titulo: "Tipos de etiqueta",
    descricao: "Tecnologia da etiqueta física do bem.",
    editavel: true,
    onde: "Etiquetas e leitura",
    valores: [
      { codigo: "qr", rotulo: "QR Code" },
      { codigo: "barcode", rotulo: "Código de barras" },
      { codigo: "rfid_uhf", rotulo: "RFID UHF", padrao: true },
      { codigo: "rfid_hf", rotulo: "RFID HF" },
      { codigo: "nfc", rotulo: "NFC" },
    ],
  },
  {
    dominio: "nivel_tanque",
    titulo: "Níveis de tanque",
    descricao: "Marcação do tanque na saída e no retorno do veículo.",
    editavel: true,
    onde: "Frota — saída e retorno",
    valores: [
      { codigo: "vazio", rotulo: "Vazio" },
      { codigo: "1_4", rotulo: "1/4" },
      { codigo: "1_2", rotulo: "1/2" },
      { codigo: "3_4", rotulo: "3/4" },
      { codigo: "cheio", rotulo: "Cheio" },
    ],
  },

  // ------------------------------------------------------------------
  // Daqui para baixo o programa depende do código: só o rótulo é editável.
  // ------------------------------------------------------------------
  {
    dominio: "veiculo_situacao",
    titulo: "Situações do veículo",
    descricao: "Decide se o veículo pode sair. Os códigos são fixos.",
    editavel: false,
    onde: "Frota",
    valores: [
      { codigo: "disponivel", rotulo: "Disponível", cor: "#16a34a", padrao: true },
      { codigo: "em_uso", rotulo: "Em uso", cor: "#2563eb" },
      { codigo: "manutencao", rotulo: "Manutenção", cor: "#d97706" },
      { codigo: "indisponivel", rotulo: "Indisponível", cor: "#6b7280" },
      { codigo: "baixado", rotulo: "Baixado", cor: "#dc2626" },
    ],
  },
  {
    dominio: "viagem_status",
    titulo: "Situações da viagem",
    descricao: "Controla o fluxo de saída e retorno. Códigos fixos.",
    editavel: false,
    onde: "Frota — viagens",
    valores: [
      { codigo: "em_andamento", rotulo: "Em andamento", cor: "#2563eb" },
      { codigo: "concluida", rotulo: "Concluída", cor: "#16a34a" },
      { codigo: "cancelada", rotulo: "Cancelada", cor: "#6b7280" },
    ],
  },
  {
    dominio: "maintenance_status",
    titulo: "Situações da manutenção",
    descricao: "Controla o fluxo da ordem de serviço. Códigos fixos.",
    editavel: false,
    onde: "Manutenção",
    valores: [
      { codigo: "scheduled", rotulo: "Agendada", cor: "#6b7280" },
      { codigo: "in_progress", rotulo: "Em andamento", cor: "#2563eb" },
      { codigo: "done", rotulo: "Concluída", cor: "#16a34a" },
      { codigo: "canceled", rotulo: "Cancelada", cor: "#dc2626" },
    ],
  },
  {
    dominio: "request_status",
    titulo: "Situações da solicitação",
    descricao: "Controla a aprovação de solicitações. Códigos fixos.",
    editavel: false,
    onde: "Solicitações",
    valores: [
      { codigo: "pending", rotulo: "Pendente", cor: "#d97706" },
      { codigo: "approved", rotulo: "Aprovada", cor: "#16a34a" },
      { codigo: "denied", rotulo: "Recusada", cor: "#dc2626" },
      { codigo: "fulfilled", rotulo: "Atendida", cor: "#2563eb" },
      { codigo: "canceled", rotulo: "Cancelada", cor: "#6b7280" },
    ],
  },
  {
    dominio: "pneu_status",
    titulo: "Situações do pneu",
    descricao: "Decide qual pneu é aposentado ao instalar outro. Códigos fixos.",
    editavel: false,
    onde: "Frota — pneus",
    valores: [
      { codigo: "novo", rotulo: "Novo", cor: "#16a34a" },
      { codigo: "em_uso", rotulo: "Em uso", cor: "#16a34a" },
      { codigo: "estepe", rotulo: "Estepe", cor: "#2563eb" },
      { codigo: "recapado", rotulo: "Recapado", cor: "#d97706" },
      { codigo: "descartado", rotulo: "Descartado", cor: "#6b7280" },
    ],
  },
  {
    dominio: "origem_bem",
    titulo: "Origens do bem",
    descricao: "Muda o reconhecimento contábil na entrada. Códigos fixos.",
    editavel: false,
    onde: "Cadastro de bens e veículos",
    valores: [
      { codigo: "compra", rotulo: "Compra", padrao: true },
      { codigo: "doacao", rotulo: "Doação" },
      { codigo: "comodato", rotulo: "Comodato" },
      { codigo: "permuta", rotulo: "Permuta" },
      { codigo: "producao_propria", rotulo: "Produção própria" },
      { codigo: "outra", rotulo: "Outra" },
    ],
  },
];

export const DOMINIO_POR_NOME = new Map(DOMINIOS.map((d) => [d.dominio, d]));
