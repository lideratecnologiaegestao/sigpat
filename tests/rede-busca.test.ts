import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import {
  IndiceDeBusca, normalizar, tokenizar, radical, distancia, tolerancia, explicarConsulta, type DocDeBusca,
} from "@/lib/rede/busca";
import { CONCEITOS, STOP_WORDS } from "@/lib/rede/busca-dicionario";

/**
 * Busca do guia de comandos (FR-04). Os casos de search.test.ts do
 * NetAdminDesk que fazem sentido aqui foram traduzidos (sinônimos, filtros,
 * formas da palavra, nome do programa, perguntas, erros de digitação,
 * parciais, velocidade); a troca de layout de teclado russo saiu.
 */

type Entrada = { titulo: string; comando: string; descricao: string; tags: string[]; plataforma: string };

const GUIA: Entrada[] = [
  { titulo: "Reiniciar um serviço", comando: "sudo systemctl restart nginx", descricao: "Para e inicia de novo; use depois de mudar a configuração.", tags: ["systemd"], plataforma: "linux" },
  { titulo: "Reiniciar o servidor", comando: "sudo reboot", descricao: "Reinicia a máquina inteira. Avise os usuários antes.", tags: ["energia"], plataforma: "linux" },
  { titulo: "Iniciar um serviço parado", comando: "sudo systemctl start nginx", descricao: "Põe no ar uma unidade que estava desligada.", tags: ["systemd"], plataforma: "linux" },
  { titulo: "Ver o status de um serviço", comando: "systemctl status nginx", descricao: "Mostra se está ativo, se falhou ou se está parado.", tags: ["systemd"], plataforma: "linux" },
  { titulo: "Eventos de uma unidade do systemd", comando: "journalctl -u nginx --since today", descricao: "Mostra o journal da unidade desde hoje.", tags: ["systemd"], plataforma: "linux" },
  { titulo: "Mensagens do núcleo", comando: "dmesg -T | tail -50", descricao: "Últimas mensagens do kernel com data legível.", tags: ["hardware"], plataforma: "linux" },
  { titulo: "Espaço livre nos discos", comando: "df -h", descricao: "Uso de cada sistema de arquivos, em GB.", tags: ["armazenamento"], plataforma: "linux" },
  { titulo: "O que ocupa a pasta", comando: "du -sh * | sort -h", descricao: "Tamanho de cada item da pasta atual, do menor ao maior.", tags: ["armazenamento"], plataforma: "linux" },
  { titulo: "Uso de memória", comando: "free -h", descricao: "RAM e swap em uso e livres.", tags: ["desempenho"], plataforma: "linux" },
  { titulo: "Processos que mais consomem", comando: "top", descricao: "Carga, CPU e memória por processo, em tempo real.", tags: ["desempenho"], plataforma: "linux" },
  { titulo: "Encerrar um processo pelo PID", comando: "kill -9 1234", descricao: "Força o fim de um processo travado.", tags: ["processos"], plataforma: "linux" },
  { titulo: "Encerrar processos pelo nome", comando: "pkill -f nome-do-programa", descricao: "Envia o sinal a todos os processos com aquele nome.", tags: ["processos"], plataforma: "linux" },
  { titulo: "Portas em escuta", comando: "ss -tlnp", descricao: "Portas TCP abertas e o programa de cada uma.", tags: ["rede"], plataforma: "linux" },
  { titulo: "Trocar a senha de um usuário", comando: "sudo passwd joao", descricao: "Define uma nova senha para a conta.", tags: ["contas"], plataforma: "linux" },
  { titulo: "Criar um usuário", comando: "sudo useradd -m -s /bin/bash joao", descricao: "Cria a conta com pasta pessoal.", tags: ["contas"], plataforma: "linux" },
  { titulo: "Agendar uma tarefa", comando: "crontab -e", descricao: "Abre a tabela do cron para rodar comandos em horários fixos.", tags: ["cron"], plataforma: "linux" },
  { titulo: "Dar direito de execução a um script", comando: "chmod +x script.sh", descricao: "Marca o arquivo como executável.", tags: ["arquivos"], plataforma: "linux" },
  { titulo: "Trocar o dono de um arquivo", comando: "sudo chown www-data:www-data arquivo", descricao: "Muda usuário e grupo donos do arquivo.", tags: ["arquivos"], plataforma: "linux" },
  { titulo: "Liberar uma porta no firewall", comando: "sudo ufw allow 443/tcp", descricao: "Abre a porta 443 para conexões de fora.", tags: ["seguranca"], plataforma: "linux" },
  { titulo: "Perguntar o IP de um nome", comando: "dig +short exemplo.gov.br", descricao: "Consulta o servidor de nomes.", tags: ["rede"], plataforma: "linux" },
  { titulo: "Ver o servidor de nomes configurado", comando: "resolvectl status", descricao: "Mostra a quem a máquina pergunta os nomes.", tags: ["rede"], plataforma: "linux" },
  { titulo: "Testar se outro host responde", comando: "ping -c 4 8.8.8.8", descricao: "Envia quatro pacotes ICMP.", tags: ["rede"], plataforma: "linux" },
  { titulo: "Levar uma pasta para outro servidor", comando: "rsync -avz /dados/ bkp@10.0.0.5:/copias/", descricao: "Sincroniza mantendo permissões; só envia o que mudou.", tags: ["arquivos"], plataforma: "linux" },
  { titulo: "Compactar uma pasta", comando: "tar -czf etc.tar.gz /etc", descricao: "Gera um .tar.gz da pasta.", tags: ["arquivos"], plataforma: "linux" },
  { titulo: "Fazer backup de um banco PostgreSQL", comando: "pg_dump -Fc -d sigpat -f sigpat.dump", descricao: "Formato próprio, restaura com pg_restore.", tags: ["postgresql"], plataforma: "sql" },
  { titulo: "Restaurar um banco PostgreSQL", comando: "pg_restore -d sigpat sigpat.dump", descricao: "Recria o banco a partir do arquivo do pg_dump.", tags: ["postgresql"], plataforma: "sql" },
  { titulo: "Conectar ao PostgreSQL", comando: "psql -h localhost -U postgres -d sigpat", descricao: "Abre o terminal interativo.", tags: ["postgresql"], plataforma: "sql" },
  { titulo: "Consultas em execução no PostgreSQL", comando: "SELECT pid, state, query FROM pg_stat_activity;", descricao: "Quem está conectado e o que está rodando.", tags: ["postgresql"], plataforma: "sql" },
  { titulo: "Travas esperando no PostgreSQL", comando: "SELECT * FROM pg_locks WHERE NOT granted;", descricao: "Lista as travas que ainda não foram concedidas.", tags: ["postgresql"], plataforma: "sql" },
  { titulo: "Fazer backup de um banco MySQL", comando: "mysqldump -u root -p banco > banco.sql", descricao: "Funciona também no MariaDB.", tags: ["mysql"], plataforma: "sql" },
  { titulo: "Listar bancos no MySQL", comando: "SHOW DATABASES;", descricao: "Todos os bancos que o usuário enxerga.", tags: ["mysql"], plataforma: "sql" },
  { titulo: "Conexões abertas no MySQL", comando: "SHOW FULL PROCESSLIST;", descricao: "Cada conexão e o que ela executa.", tags: ["mysql"], plataforma: "sql" },
  { titulo: "Tabelas travadas no MySQL", comando: "SHOW OPEN TABLES WHERE In_use > 0;", descricao: "Tabelas presas por outra sessão.", tags: ["mysql"], plataforma: "sql" },
  { titulo: "Atualizar os pacotes", comando: "sudo apt update && sudo apt upgrade", descricao: "Baixa a lista nova e instala as versões novas.", tags: ["pacotes"], plataforma: "linux" },
  { titulo: "Tabela de endereços MAC", comando: "show mac address-table", descricao: "Em que porta do switch cada MAC foi visto.", tags: ["switch"], plataforma: "cisco-ios" },
  { titulo: "Resumo das VLANs", comando: "show vlan brief", descricao: "VLANs do switch e as portas de cada uma.", tags: ["switch"], plataforma: "cisco-ios" },
  { titulo: "Gravar a configuração", comando: "copy running-config startup-config", descricao: "Grava o que está rodando para sobreviver ao religamento.", tags: ["switch"], plataforma: "cisco-ios" },
];

function paraDoc(e: Entrada, i: number): DocDeBusca<Entrada> {
  return {
    id: String(i),
    campos: [
      { texto: e.titulo, peso: 3 },
      { texto: e.comando, peso: 3 },
      { texto: e.descricao, peso: 1.5 },
      { texto: e.tags.join(" "), peso: 2 },
    ],
    dado: e,
  };
}

const indice = new IndiceDeBusca(GUIA.map(paraDoc));
const titulos = (q: string, n = 3) => indice.buscar(q, { limite: n }).map((h) => h.doc.titulo);
const comandos = (q: string, n = 3) => indice.buscar(q, { limite: n }).filter((h) => !h.parcial).map((h) => h.doc.comando);
const primeiro = (q: string) => indice.buscar(q, { limite: 1 })[0]?.doc.comando ?? "";

describe("busca: texto, radical e distância", () => {
  it("normaliza sem acento e em minúscula", () => {
    expect(normalizar("Serviço")).toBe("servico");
    expect(normalizar("  AÇÃO   Já  ")).toBe("acao ja");
  });

  it("quebra palavras compostas e guarda a inteira", () => {
    const t = tokenizar("systemctl restart nginx.service; pg_dump -Fc");
    expect(t).toEqual(expect.arrayContaining(["systemctl", "restart", "nginx.service", "nginx", "service", "pg_dump", "pg", "dump", "fc"]));
  });

  it("formas da mesma palavra caem no mesmo radical", () => {
    const pares: [string, string][] = [
      ["reiniciando", "reiniciar"], ["reiniciado", "reinicia"], ["reiniciou", "reinício"],
      ["serviços", "serviço"], ["Serviço", "servico"], ["conexões", "conexão"], ["permissões", "permissão"],
      ["configuração", "configurar"], ["configurações", "configurado"], ["locais", "local"], ["papéis", "papel"],
      ["servidores", "servidor"], ["itens", "item"], ["portas", "porta"], ["aberta", "aberto"],
      ["rapidamente", "rápido"], ["agendamento", "agendar"], ["travou", "travado"], ["lentidão", "lento"],
      ["arquivinho", "arquivo"], ["servidorzão", "servidor"], ["copiando", "cópia"], ["instalam", "instalar"],
      ["processos", "processo"], ["tabelas", "tabela"], ["usuárias", "usuário"],
    ];
    for (const [a, b] of pares) expect(radical(a), `${a} / ${b}`).toBe(radical(b));
  });

  it("não mexe em comando curto nem em termo técnico com símbolo", () => {
    for (const p of ["ls", "df", "ip", "dns", "pg_dump", "utf8mb4", "/var/log", "status"]) expect(radical(p)).toBe(p);
    expect(radical("servidor")).not.toBe(radical("serviço"));
  });

  it("distância de Damerau-Levenshtein com limite", () => {
    expect(distancia("jornalctl", "journalctl", 2)).toBe(1);
    expect(distancia("reinicar", "reiniciar", 2)).toBe(1);
    expect(distancia("sytsemctl", "systemctl", 1)).toBe(1); // troca de vizinhas
    expect(distancia("abc", "xyz", 1)).toBe(2);
    expect([tolerancia(3), tolerancia(4), tolerancia(7), tolerancia(8)]).toEqual([0, 1, 1, 2]);
  });
});

describe("busca do guia de comandos (FR-04)", () => {
  it("radical: 'reiniciando o serviço' acha 'Reiniciar um serviço'", () => {
    expect(titulos("reiniciando o serviço", 1)).toEqual(["Reiniciar um serviço"]);
    const ids = (q: string) => indice.buscar(q).map((h) => h.id);
    expect(ids("SERVIÇO")).toEqual(ids("servico"));
  });

  it("apelidos: o que o técnico digita vira o termo técnico", () => {
    const casos: [string, RegExp][] = [
      ["matar processo", /kill/], ["derrubar", /kill/], ["espaço em disco", /df -h/], ["disco cheio", /df|du/],
      ["porta aberta", /ss -tlnp/], ["escutando", /ss -tlnp/], ["senha", /passwd/], ["agendar", /crontab/],
      ["agendamento", /crontab/], ["registro", /journalctl/], ["log", /journalctl/], ["backup do banco", /pg_dump|mysqldump/],
      ["cópia", /rsync|tar/], ["permissão", /chmod|chown/], ["firewall", /ufw/], ["memória", /free/],
      ["travado", /top|kill/], ["lento", /top/], ["dns", /dig|resolvectl/], ["nome não resolve", /dig|resolvectl/],
      ["bloqueio", /pg_locks|OPEN TABLES/], ["travamento de tabela", /pg_locks|OPEN TABLES/], ["reboot", /reboot/],
      ["postgres", /psql|pg_/], ["pg", /psql|pg_/], ["mysql", /mysqldump|SHOW/], ["maria", /mysqldump/],
      ["subir o serviço", /systemctl start/], ["ram", /free/],
    ];
    for (const [q, esperado] of casos) expect(comandos(q).some((c) => esperado.test(c)), `${q} → ${comandos(q).join(" | ")}`).toBe(true);
  });

  it("o termo técnico em inglês acha a entrada escrita em português", () => {
    expect(comandos("memory")).toContain("free -h");
    expect(comandos("password")).toContain("sudo passwd joao");
  });

  it("erro de digitação: 'jornalctl' acha journalctl e 'reinicar' acha reiniciar", () => {
    expect(primeiro("jornalctl")).toMatch(/journalctl/);
    expect(titulos("reinicar", 2)).toContain("Reiniciar um serviço");
    expect(primeiro("sytsemctl status")).toBe("systemctl status nginx");
    const pontos = (q: string) => indice.buscar(q).find((h) => /journalctl/.test(h.doc.comando))?.pontos ?? 0;
    expect(pontos("journalctl")).toBeGreaterThan(pontos("jornalctl"));
  });

  it("nome do programa em português leva ao comando", () => {
    expect(primeiro("como reiniciar o servidor")).toBe("sudo reboot");
    expect(primeiro("trocar a senha")).toBe("sudo passwd joao");
    expect(comandos("como ver o log")).toEqual(expect.arrayContaining([expect.stringMatching(/journalctl/)]));
  });

  it("formas e plurais: 'tabelas' acha 'tabela' e vice-versa", () => {
    expect(comandos("tabelas", 5)).toEqual(expect.arrayContaining(["crontab -e", "show mac address-table"]));
    expect(comandos("tabela mac", 1)).toEqual(["show mac address-table"]);
  });

  it("palavra fraca ajuda mas não é obrigatória; sozinha volta a valer", () => {
    expect(primeiro("mostrar memória")).toBe("free -h");
    expect(indice.buscar("listar").length).toBeGreaterThan(0);
    expect(primeiro("servidor lento")).toBe("top");
  });

  it("consulta vazia não devolve nada", () => {
    expect(indice.buscar("")).toEqual([]);
    expect(indice.buscar("   ")).toEqual([]);
  });

  it("stop words sozinhas não devolvem tudo", () => {
    expect(indice.buscar("como o de para")).toEqual([]);
    expect(indice.buscar("the of and")).toEqual([]);
  });

  it("parciais vêm marcadas e depois dos completos", () => {
    const hits = indice.buscar("postgres abracadabra", { limite: 20 });
    expect(hits.length).toBeGreaterThan(0);
    expect(hits.every((h) => h.parcial)).toBe(true);
    expect(indice.buscar("postgres abracadabra", { parciais: false })).toEqual([]);
    const misto = indice.buscar("reiniciar serviço", { limite: 50 });
    const primeiroParcial = misto.findIndex((h) => h.parcial);
    expect(primeiroParcial).toBeGreaterThan(0);
    expect(misto.slice(primeiroParcial).every((h) => h.parcial)).toBe(true);
  });

  it("filtro por plataforma e limite", () => {
    const sql = indice.buscar("banco", { filtro: (e) => e.plataforma === "sql", limite: 50 });
    expect(sql.length).toBeGreaterThan(2);
    expect(sql.every((h) => h.doc.plataforma === "sql")).toBe(true);
    expect(indice.buscar("log", { filtro: (e) => e.plataforma === "cisco-ios" }).every((h) => h.doc.plataforma === "cisco-ios")).toBe(true);
    expect(indice.buscar("banco", { limite: 2 })).toHaveLength(2);
  });

  it("título e comando pesam mais que a descrição; bônus desempata", () => {
    const mini = new IndiceDeBusca<string>([
      { id: "desc", dado: "desc", campos: [{ texto: "Regras de entrada", peso: 3 }, { texto: "Ajusta o firewall da máquina.", peso: 1.5 }] },
      { id: "titulo", dado: "titulo", campos: [{ texto: "Firewall da máquina", peso: 3 }, { texto: "Regras de entrada.", peso: 1.5 }] },
      { id: "cmd", dado: "cmd", campos: [{ texto: "Resumo", peso: 3 }, { texto: "ss -s", peso: 3 }] },
      { id: "cmd-bonus", dado: "cmd-bonus", campos: [{ texto: "Resumo", peso: 3 }, { texto: "ss -s", peso: 3 }], bonus: 0.2 },
    ]);
    expect(mini.buscar("firewall").map((h) => h.id)).toEqual(["titulo", "desc"]);
    expect(mini.buscar("ss").map((h) => h.id)).toEqual(["cmd-bonus", "cmd"]);
    expect(mini.tamanho).toBe(4);
  });

  it("explica como entendeu a consulta", () => {
    expect(explicarConsulta("como matar processo").join(" ")).toMatch(/matar processo → .*kill/);
    expect(explicarConsulta("")).toEqual([]);
  });
});

/** Letra do alfabeto cirílico (U+0400 a U+04FF). */
const cirilico = (c: string) => (c.codePointAt(0) ?? 0) >= 0x400 && (c.codePointAt(0) ?? 0) <= 0x4ff;

describe("dicionário e arquivos da busca", () => {
  it("tem ao menos 120 conceitos, chaves únicas e termos de uma palavra", () => {
    expect(CONCEITOS.length).toBeGreaterThanOrEqual(120);
    const chaves = CONCEITOS.map(([k]) => normalizar(k));
    expect(new Set(chaves).size).toBe(chaves.length);
    for (const [k, termos] of CONCEITOS) {
      expect(termos.length, k).toBeGreaterThan(0);
      for (const t of termos) expect(t, `${k} → ${t}`).toMatch(/^[^\sA-Z]+$/);
    }
    for (const s of STOP_WORDS) expect(normalizar(s)).toBe(s);
  });

  it("dá o crédito no cabeçalho, diz que roda no servidor e não sobra cirílico", () => {
    const raiz = join(__dirname, "..");
    for (const f of ["src/lib/rede/busca.ts", "src/lib/rede/busca-dicionario.ts"]) {
      const fonte = readFileSync(join(raiz, f), "utf-8");
      const inicio = fonte.slice(0, 600);
      expect(inicio, f).toContain("Adaptado de NetAdminDesk (MIT, © 2026 uproxe) — ver THIRD_PARTY_NOTICES.md.");
      expect(inicio, f).toMatch(/[Rr]oda só no servidor/);
    }
    for (const f of ["src/lib/rede/busca.ts", "src/lib/rede/busca-dicionario.ts", "tests/rede-busca.test.ts"]) {
      expect([...readFileSync(join(raiz, f), "utf-8")].some(cirilico), f).toBe(false);
    }
  });
});

describe("busca: velocidade", () => {
  it("monta 1.500 documentos e responde 50 buscas em menos de 1 s", () => {
    let semente = 42;
    const sorteio = (n: number) => {
      semente = (semente * 1103515245 + 12345) % 2147483648;
      return semente % n;
    };
    const base = GUIA.flatMap((e) => tokenizar(`${e.titulo} ${e.descricao}`)).filter((t) => t.length > 3);
    const palavras = (n: number) => Array.from({ length: n }, () => base[sorteio(base.length)]).join(" ");
    const docs: DocDeBusca<number>[] = Array.from({ length: 1500 }, (_, i) => ({
      id: String(i),
      dado: i,
      campos: [
        { texto: `${palavras(3)} ${["switch", "vlan", "porta", "linux", "banco"][i % 5]} item${i}`, peso: 3 },
        { texto: `ferramenta${i % 200} --opcao${i % 50} alvo-${i} show interface gi1/0/${i % 48}`, peso: 3 },
        { texto: `${palavras(14)} versao${i % 97}`, peso: 1.5 },
        { texto: `${palavras(3)} plataforma${i % 9}`, peso: 2 },
      ],
    }));
    const consultas = [
      "reiniciando o serviço", "jornalctl", "reinicar servidor", "espaço em disco", "matar processo", "porta aberta",
      "postgres backup", "travamento de tabela", "mostrar vlan", "senha do usuário",
    ];
    for (let i = 0; consultas.length < 50; i++) consultas.push(i % 3 === 0 ? `${palavras(1)}x` : palavras(2));

    const t0 = performance.now();
    const grande = new IndiceDeBusca(docs);
    let achados = 0;
    for (const q of consultas) achados += grande.buscar(q, { limite: 20 }).length;
    const ms = performance.now() - t0;
    expect(achados).toBeGreaterThan(0);
    expect(ms, `${ms.toFixed(0)} ms`).toBeLessThan(1000);
  });
});
