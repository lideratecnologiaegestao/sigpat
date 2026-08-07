/**
 * Catálogo padrão do SIGPAT: categorias (com subcategorias) e fabricantes.
 * Serve de ponto de partida para igrejas, escolas e empresas — a organização
 * pode editar, desativar ou acrescentar o que quiser depois.
 */

export type CategoriaPadrao = {
  nome: string;
  tipo: "asset" | "license" | "accessory" | "consumable" | "component" | "vehicle" | "real_estate";
  subcategorias: string[];
};

export const CATEGORIAS_PADRAO: CategoriaPadrao[] = [
  // ---------- Bens móveis ----------
  {
    nome: "Informática", tipo: "asset",
    subcategorias: [
      "Notebook", "Computador de mesa", "Monitor", "Impressora", "Scanner",
      "Servidor", "Nobreak", "Roteador", "Switch", "Projetor", "Tablet",
    ],
  },
  {
    nome: "Mobiliário", tipo: "asset",
    subcategorias: [
      "Mesa", "Cadeira", "Armário", "Estante", "Arquivo", "Balcão",
      "Quadro branco", "Poltrona", "Banco", "Púlpito",
    ],
  },
  {
    nome: "Eletrodomésticos", tipo: "asset",
    subcategorias: ["Geladeira", "Freezer", "Fogão", "Micro-ondas", "Bebedouro", "Cafeteira", "Purificador"],
  },
  {
    nome: "Climatização", tipo: "asset",
    subcategorias: ["Ar-condicionado", "Ventilador", "Climatizador", "Exaustor", "Aquecedor"],
  },
  {
    nome: "Áudio e Vídeo", tipo: "asset",
    subcategorias: [
      "Mesa de som", "Caixa de som", "Microfone", "Amplificador", "Câmera de vídeo",
      "Filmadora", "Televisor", "Fone de monitoração", "Interface de áudio",
    ],
  },
  {
    nome: "Instrumentos musicais", tipo: "asset",
    subcategorias: ["Teclado", "Violão", "Guitarra", "Baixo", "Bateria", "Piano", "Percussão", "Sopro", "Cordas"],
  },
  {
    nome: "Equipamentos escolares", tipo: "asset",
    subcategorias: ["Carteira escolar", "Lousa", "Material didático", "Equipamento de laboratório", "Instrumento esportivo"],
  },
  {
    nome: "Segurança", tipo: "asset",
    subcategorias: ["Câmera de segurança", "Gravador (DVR/NVR)", "Alarme", "Extintor", "Controle de acesso", "Catraca"],
  },
  {
    nome: "Ferramentas e manutenção", tipo: "asset",
    subcategorias: ["Ferramenta elétrica", "Ferramenta manual", "Escada", "Equipamento de jardinagem", "Gerador"],
  },
  {
    nome: "Cozinha e refeitório", tipo: "asset",
    subcategorias: ["Utensílio industrial", "Fogão industrial", "Coifa", "Mesa de apoio", "Carrinho"],
  },

  // ---------- Veículos ----------
  {
    nome: "Veículos", tipo: "vehicle",
    subcategorias: ["Automóvel", "Van", "Micro-ônibus", "Ônibus", "Caminhão", "Motocicleta", "Utilitário"],
  },

  // ---------- Imóveis ----------
  {
    nome: "Imóveis", tipo: "real_estate",
    subcategorias: ["Templo", "Salão", "Sala de aula", "Secretaria", "Galpão", "Terreno", "Estacionamento", "Residência"],
  },

  // ---------- Consumíveis (almoxarifado) ----------
  {
    nome: "Material de expediente", tipo: "consumable",
    subcategorias: ["Papelaria", "Toner e cartucho", "Material de escritório"],
  },
  {
    nome: "Material de limpeza", tipo: "consumable",
    subcategorias: ["Produto de limpeza", "Descartável", "Higiene"],
  },
  {
    nome: "Manutenção predial", tipo: "consumable",
    subcategorias: ["Elétrica", "Hidráulica", "Pintura", "Ferragem"],
  },

  // ---------- Acessórios ----------
  {
    nome: "Periféricos", tipo: "accessory",
    subcategorias: ["Mouse", "Teclado", "Headset", "Webcam", "Cabo e adaptador", "Suporte"],
  },

  // ---------- Componentes ----------
  {
    nome: "Peças de informática", tipo: "component",
    subcategorias: ["Memória RAM", "HD / SSD", "Placa de vídeo", "Fonte", "Placa-mãe", "Processador"],
  },

  // ---------- Licenças ----------
  {
    nome: "Software", tipo: "license",
    subcategorias: ["Sistema operacional", "Pacote de escritório", "Antivírus", "Design", "Gestão", "Assinatura em nuvem"],
  },
];

/** Marcas mais comuns no parque de igrejas, escolas e empresas no Brasil. */
export const FABRICANTES_PADRAO: string[] = [
  // Informática
  "Dell", "HP", "Lenovo", "Acer", "Asus", "Apple", "Positivo", "Samsung", "LG",
  "Intelbras", "TP-Link", "D-Link", "Epson", "Brother", "Canon", "Multilaser",
  "APC", "SMS", "Logitech", "Microsoft",
  // Eletro / climatização
  "Electrolux", "Brastemp", "Consul", "Philco", "Midea", "Springer", "Gree",
  "Elgin", "Britânia", "Mondial", "Arno",
  // Áudio e vídeo / instrumentos
  "Yamaha", "Behringer", "Shure", "JBL", "Sony", "Philips", "Roland", "Casio",
  "Tagima", "Giannini", "Michael", "Sennheiser", "Soundcraft", "Staner", "Kadosh",
  // Móveis / ferramentas / diversos
  "Marelli", "Flexform", "Cavaletti", "Bosch", "Makita", "Vonder", "Tramontina",
  "Black+Decker", "Ferrari", "Notre Dame",
  // Veículos
  "Volkswagen", "Fiat", "Chevrolet", "Ford", "Renault", "Toyota", "Honda",
  "Hyundai", "Mercedes-Benz", "Iveco", "Peugeot", "Citroën",
];
