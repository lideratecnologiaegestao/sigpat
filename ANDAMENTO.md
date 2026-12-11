# Andamento — o plano em tarefas

Este arquivo é **onde se marca o que já foi feito**. O plano (o quê e por quê) está em
[`docs/16-plano-rfid-ti-frota.md`](docs/16-plano-rfid-ti-frota.md); as regras (como) em
[`AGENTS.md`](AGENTS.md). Aqui fica cada tarefa, quem está nela e quando ficou pronta.

**Como marcar:**

| Situação | Como fica a linha |
| --- | --- |
| Livre | `- [ ] **F1-02 · …** — livre` |
| Alguém pegou | `- [ ] **F1-02 · …** — EM ANDAMENTO: Fulano, branch `feature/f1-02-…`` |
| Em revisão | `- [ ] **F1-02 · …** — EM REVISÃO: PR #12` |
| Pronta | `- [x] **F1-02 · …** — feito em 15/12/2026, PR #12` |

Quem pega a tarefa muda a linha para EM ANDAMENTO **no primeiro commit da branch**; quem termina
marca `[x]` **no próprio PR**. Assim o andamento entra junto com o código e nunca fica atrasado.

🟢 **boa para começar** = escopo pequeno, sem hardware e sem decisão pendente.

---

## Comece aqui (quem está chegando)

1. **Acesso:** peça a um administrador da organização `lideratecnologiaegestao` no GitHub o
   convite para o repositório `sigpat` e aceite pelo e-mail.
2. **Clone e instale** (precisa de Git, Node 22 ou 24 e Docker):
   ```bash
   git clone https://github.com/lideratecnologiaegestao/sigpat.git
   cd sigpat
   npm ci
   docker compose -f docker-compose.dev.yml up -d     # Postgres de desenvolvimento
   cp .env.example .env                               # já aponta para esse Postgres
   # edite o .env e troque AUTH_SECRET e CRON_SECRET por valores aleatórios
   npm run db:migrate && npm run db:auditoria:migrate && npm run db:triggers && npm run db:permissoes && npm run db:seed && npm run db:tipos
   npm run dev                                        # http://localhost:3000
   ```
   O `db:seed` mostra no final o e-mail e a senha do administrador. Para ter dados de
   exemplo com muitos bens e unidades: `npm run db:rede-exemplo`.
3. **Confira que está tudo verde:** `npm run lint`, `npm run typecheck`, `npm test`.
4. **Escolha uma tarefa livre** abaixo — de preferência 🟢 — e siga o
   [`CONTRIBUTING.md`](CONTRIBUTING.md).

### Pedindo a tarefa para uma IA (Claude Code, Codex, Cursor…)

Cole isto, trocando o código da tarefa:

> Leia `AGENTS.md`, a seção do plano em `docs/16-plano-rfid-ti-frota.md` que trata do assunto e a
> tarefa **F1-02** em `ANDAMENTO.md`. Crie a branch indicada, marque a tarefa como EM ANDAMENTO
> no `ANDAMENTO.md`, implemente até cumprir todos os itens de "Pronto quando", rode
> `npm run lint`, `npm run typecheck` e `npm test`, marque a tarefa como feita e abra o PR.
> Não faça merge. Se algo do "Pronto quando" não puder ser cumprido, pare e me pergunte.

---

## F0 · Preparação (Portão 0)

- [x] **F0-01 · SIGPAT religado em produção** — feito em 04/12/2026 (estava parado desde 01/11)
- [x] **F0-02 · Limpar arquivos gerados por engano pelo Firebase** — feito em 04/12/2026
- [x] **F0-03 · Plano aprovado** (`docs/16`) — feito em 04/12/2026
- [x] **F0-04 · Repositório pronto para equipe** (README, AGENTS, CLAUDE, CONTRIBUTING, modelo de PR, CI) — feito em 04/12/2026
- [x] **F0-05 · Banco de desenvolvimento em um comando** (`docker-compose.dev.yml`) e este arquivo de andamento — feito em 04/12/2026
- [x] **F0-06 · Primeira execução da CI verde no GitHub** — feito em 04/12/2026
- [x] **F0-07 · Proteger a `main`** (exigir PR, CI verde e 1 revisão) — feito em 04/12/2026
- [x] **F0-08 · Dar acesso aos colaboradores no GitHub** — feito em 04/12/2026 (Ale convidado)
- [ ] **F0-09 · Ligar o e-mail em produção** (SMTP com `MAIL_USERNAME`/`MAIL_PASSWORD`) — quem tem acesso ao servidor
- [x] **F0-10 · Agendar as rotinas** (`POST /api/cron/run` com `x-cron-secret`) — feito em 04/12/2026 (todo dia às 06:30, `deploy/rotinas/`)
- [x] **F0-11 · Criar homologação do SIGPAT** — feito em 04/12/2026: <https://sigpat-hml.lidera.app.br>, publicada com `bash deploy/publicar-hml.sh` (ver `deploy/LEIA-ME.md`)
- [ ] **F0-12 · Responder as 7 perguntas do plano** (§12 do `docs/16`) — direção

---

## FP · Frente paralela: Agente SIGPAT na estação (desde 07/12/2026)

*Corre ao lado da F1 e da F2, sem esperar portão. Plano em `docs/16`, seção 14. Agente = osquery
(licença Apache 2.0) + windows_exporter (MIT) / node_exporter (Apache 2.0), sem modificação; para o
usuário, "Agente SIGPAT". Testada nas máquinas da Lidera.*

- [ ] **FP-01 · Protótipo do agente** 🟢 — livre (precisa de uma máquina Windows e uma Linux de teste)
  - Branch: `feature/fp-01-prototipo-agente`
  - Onde: `agente/` (configuração do osquery e do exporter, nada de código deles) + `docs/17-agente-sigpat.md`.
  - Pronto quando:
    - [ ] o osquery lista cada pente de memória (slot, tamanho, fabricante, série), cada disco (modelo, série) e processador;
    - [ ] no Windows, com a auditoria de PnP ligada, conectar um pendrive gera o evento 6416 e o osquery o lê com o identificador do dispositivo;
    - [ ] o exporter entrega CPU, memória, disco por volume e tráfego por interface;
    - [ ] o osquery lista as conexões abertas com IP de destino, porta e processo;
    - [ ] o documento registra o que funcionou, o que não funcionou e os comandos para repetir.
- [ ] **FP-02 · Entrada do agente na API** — livre (depende de FP-01)
  - Onde: `src/app/api/v1/agent/` (inventário, eventos, métricas). Antecipa a F4-01.
  - Pronto quando: token por agente com escopo; limite de taxa; corpo validado antes de gravar; agente de uma organização não grava em outra (teste de integração).
- [ ] **FP-03 · Cadastro de agentes e casamento com o bem** — livre (depende de FP-02)
  - Antecipa a F4-03. Pronto quando: `it_agents` em `DOMAIN_TABLES`; casamento série → MAC → hostname → fila de revisão; nada vira bem sem decisão humana.
- [ ] **FP-04 · Componentes internos e alarme de memória a menos** — livre (depende de FP-03)
  - Pronto quando: `it_components` guarda cada peça; a leitura nova gera `it_component_events` (entrou, saiu, trocou); pente retirado ou série trocada abre problema; troca registrada em manutenção não alarma.
- [ ] **FP-05 · Removível não autorizado** — livre (depende de FP-03)
  - Pronto quando: pendrive e disco externo autorizados são bens com série; conexão fora da lista abre problema em menos de 1 minuto com máquina, usuário logado, sala e hora; `it_removable_events` somente inclusão.
- [ ] **FP-06 · Métricas e alertas de disco, memória, processador e rede** — livre (depende de FP-02)
  - Cria `monitor_samples`, `monitor_rollups_hourly` e a retenção (antecipa a F6-10).
  - Pronto quando: disco < 15% / < 5% e "enche em menos de 7 dias"; memória ou processador > 90% por 15 min, com o processo que mais consome; rede > 70% do enlace por 10 min ou 3× o habitual; todos os limites cadastráveis.
- [ ] **FP-07 · Comunicação exagerada entre máquinas** — livre (depende de FP-06)
  - Pronto quando: `it_connection_summaries` por máquina e janela; alerta de mais de 50 destinos internos em 5 min, mais de 20 portas no mesmo destino ou 3× o habitual; lista de papéis isentos (servidor de arquivos, controlador de domínio, backup, console de antivírus); teste com uma varredura simulada.
- [ ] **FP-08 · Problemas, reconhecimento e notificação** — livre (depende de FP-04)
  - Cria `monitor_problems` (somente inclusão), que a F6 reaproveita. Pronto quando: limiar com histerese; reconhecer e fechar com motivo; notificação no sistema, webhook e e-mail.
- [ ] **FP-09 · Painel "Estações"** — livre (depende de FP-08)
  - Pronto quando: máquinas e componentes, agentes sem reportar, problemas abertos, uso de disco/memória/processador/rede; respeita a abrangência.
- [ ] **FP-10 · Instalador do Agente SIGPAT** — livre (depende de FP-01)
  - Pronto quando: um pacote Windows e um script Linux instalam osquery e exporter configurados para o SIGPAT, com os avisos de licença (Apache 2.0, MIT); liga a auditoria de PnP; desinstala limpo.
- [ ] **FP-11 · Bloqueio de removível não autorizado (opcional)** — livre (depende de FP-05 estável)
  - Pronto quando: a organização escolhe "só alertar" ou "bloquear"; no bloqueio, o agente aplica a política de armazenamento removível do Windows a partir da lista do SIGPAT.
- [ ] **FP-12 · Política de uso e LGPD** — direção + DPO
  - Pronto quando: política de uso de estação e mídia removível aprovada; ciência dos usuários; registro no inventário de dados com finalidade e retenção dos eventos.

**Portão FP:** 10 máquinas da Lidera com o agente por 14 dias; pendrive não autorizado alarmado em
menos de 1 minuto; pente retirado alarmado no boot seguinte; menos de 5% de alertas falsos;
política aprovada pelo DPO.

---

## FD · Frente paralela: diretório — o AD Manager no SIGPAT (desde 09/12/2026)

*Corre ao lado da F1, da F2 e da FP. Plano em `docs/16`, seção 15. O AD Manager
(`lideratecnologiaegestao/ADManager`) é código da Lidera: pode ser reaproveitado. A coleta fica num
conector na rede do cliente (Python, a partir do `ldap_client.py`); a análise, as telas e os
relatórios são escritos no SIGPAT. Leitura primeiro; escrita no AD só na FD-09 em diante, desligada
por padrão.*

- [ ] **FD-01 · Laboratório de domínio e conector só de leitura** 🟢 — livre (não depende de ninguém)
  - Branch: `feature/fd-01-conector-diretorio`
  - Onde: `conector-diretorio/` (o `ldap_client.py` e o `config` do AD Manager, sem o Flask) + `docs/18-conector-diretorio.md`.
  - Pronto quando:
    - [ ] um controlador de domínio de laboratório (Samba AD em contêiner) sobe com um script e recebe uma carga sintética de mais de 1.000 contas, computadores, grupos e OUs — nenhum dado de cliente;
    - [ ] o conector lê tudo por LDAPS, iterando a paginação, e grava um JSON local (sem enviar a lugar nenhum);
    - [ ] um teste prova que os 1.000+ objetos vieram (a armadilha da paginação, seção 15.6);
    - [ ] datas convertidas certo (`whenCreated` em texto, `lastLogonTimestamp` e `pwdLastSet` em número do Windows);
    - [ ] só os atributos do catálogo são lidos; LAPS e BitLocker nunca.
- [ ] **FD-02 · Entrada do diretório na API** — livre (depende de FD-01)
  - Onde: `src/app/api/v1/directory/`. Mesmo modelo de token da FP-02: quem chegar primeiro cria o módulo comum de token de coletor, o outro reaproveita.
  - Pronto quando: token por conector com escopo; limite de taxa; corpo validado antes de gravar; conector de uma organização não grava em outra (teste de integração).
- [ ] **FD-03 · Espelho do diretório e sincronização** — livre (depende de FD-02)
  - Pronto quando: `dir_connectors`, `dir_ous`, `dir_computers`, `dir_accounts`, `dir_groups`, `dir_memberships` em `DOMAIN_TABLES`; `dir_changes` em `APPEND_ONLY_TABLES`; leitura completa diária e incremental por `uSNChanged` a cada 15 min; objeto que some do AD fica marcado como removido, nunca apagado; 14 dias sem diferença contra uma exportação direta do laboratório.
- [ ] **FD-04 · Conciliação bem × computador do domínio × agente** — livre (depende de FD-03; usa a FP-03 quando existir)
  - Pronto quando: casamento série → MAC → hostname → fila de revisão; as situações da tabela 15.3 aparecem como divergência na ficha do bem e num painel; nada vira bem sem decisão humana.
- [ ] **FD-05 · De-para OU ↔ unidade e setor** — livre (depende de FD-03)
  - Pronto quando: cada OU pode ser ligada a uma unidade ou setor; bem lotado num setor e com computador em OU de outro gera divergência de lotação.
- [ ] **FD-06 · Contas ↔ pessoas e devolução pendente** — livre (depende de FD-03)
  - Pronto quando: conta casada com a pessoa por matrícula (`employeeID`) → e-mail → nome único (homônimo só com uma conta ativa); caixa funcional não casa com pessoa; conta desativada com bens sob responsabilidade gera **alerta de devolução pendente** com o termo; `employeeID` nunca exibido como CPF.
- [ ] **FD-07 · Relatórios de inventário do diretório** — livre (depende de FD-03)
  - Pronto quando: computadores por SO (com SO sem suporte), inativos por 30/90/180/365 dias (nunca menos de 30), por OU, matriz grupos × membros, grupos e OUs vazios, pontuação de inventário; exporta CSV, XLSX e PDF com o código de verificação.
- [ ] **FD-08 · Saúde do diretório** — livre (depende de FD-03)
  - Antecipa a F5-04. Pronto quando: administradores (adminCount), grupos privilegiados, administrador com senha antiga, rotação da krbtgt, SPN sujeito a kerberoasting, delegações em OU e relações de confiança viram achados em `dir_findings` com pontuação e recomendação; os achados entram como evidência do painel CIS (F5-05).
- [ ] **FD-09 · Operações no diretório com aprovação (opcional)** — livre (depende de FD-03 e de decisão da direção)
  - Pronto quando: desligado por padrão; ativar, desativar, mover para OU, entrar e sair de grupo, "copiar grupos e OU de outro usuário"; outra pessoa aprova (duas, se a conta for privilegiada); o conector busca a fila, guarda o antes, executa e devolve; `dir_operations` somente inclusão; conta de escrita separada da de leitura.
- [ ] **FD-10 · Redefinição de senha (opcional)** — livre (depende de FD-09)
  - Pronto quando: senha cifrada no navegador com a chave pública do conector, nunca gravada nem lida pelo SIGPAT; troca obrigatória no próximo logon; teste prova que a senha não aparece em log, banco nem trilha.
- [ ] **FD-11 · Conciliação de cadastro: planilha, RH ou Google → AD (opcional)** — livre (depende de FD-09)
  - Pronto quando: assistente com as quatro fases (cópia de segurança, simulação, aplicação num setor-piloto e em lotes por risco, revisão humana); as sete regras de decisão do AD Manager viram configuração; `employeeID` preenchido é preservado.
- [ ] **FD-12 · Instalador do conector** — livre (depende de FD-01)
  - Pronto quando: serviço Windows com conta gMSA (ou conta só de leitura com senha no cofre do Windows); `ldap3` (LGPLv3) sem modificação, como pacote separado, com o aviso de licença; desinstala limpo; só conexão de saída.
- [ ] **FD-13 · Migração de quem usa o AD Manager** — direção (depende de FD-07 e FD-08)
  - Pronto quando: lista de paridade recurso a recurso conferida; clientes do AD Manager passam ao SIGPAT; o repositório do AD Manager é arquivado.
- [ ] **FD-14 · LGPD das contas do diretório** — direção + DPO
  - Pronto quando: registro no inventário de dados (finalidade: gestão de ativos e segurança da informação), atributos mínimos e retenção aprovados.

**Portão FD:** laboratório com mais de 1.000 objetos sincronizado por 14 dias sem diferença; todos
os computadores do domínio de teste casados ou na fila; devolução pendente provada; nenhuma escrita
no AD sem aprovação registrada; DPO aprovou o registro.

---

## FR · Frente paralela: rede — o NetAdminDesk no SIGPAT (desde 10/12/2026)

*Plano em `docs/16`, seção 17. O NetAdminDesk (`uproxe/NetAdminDesk`, v1.6.0) é **MIT**: o código
entra, com o aviso de copyright. Decisões do usuário (10/12/2026):*

1. *o terminal fica num app de desktop "SIGPAT Rede", e a nuvem nunca guarda acesso à rede do cliente;*
2. *o cofre de senhas fica no computador do técnico, e o SIGPAT guarda só o ponteiro;*
3. *o guia de consulta é adaptado ao Brasil (Cisco, HPE Aruba, Huawei, Intelbras, TP-Link, MikroTik,
   Fortinet, pfSense, Linux e SQL), com tudo "Requer conferência" até alguém testar.*

- [x] **FR-01 · Estudo e plano** — feito em 10/12/2026 (`docs/16` §17)
- [x] **FR-02 · Perfil de rede do bem e importação** — feito em 10/12/2026 (#28)
  - Entregue: tabela `net_profiles` (migração 0037, auditada), permissões `network:view|create|update|
    delete|manage|execute` (TI e Administrador recebem tudo pelo `db:permissoes`), quadro **Rede** na
    ficha do bem, `/ativos/[id]/rede`, `/rede` (lista com aviso de credencial sem troca há 180 dias) e
    `/rede/importar` (prévia, depois grava; a gravação refaz a prévia no servidor e passa cada bem pelo
    guarda de área). Bem fora da vista conta como "não achado" na prévia. Endereço único por organização
    (menos serial); intermediário só SSH e sem ciclo. Plataformas em `src/lib/rede/plataformas.ts`.
    Aviso MIT em `THIRD_PARTY_NOTICES.md`.
  - Pronto quando:
    - `net_profiles` (plataforma, IP de gerência, protocolo e porta, host intermediário, impressão
      digital, ponteiro da credencial, última troca) aparece na ficha do bem, com `network:view` e
      `network:manage` e a área da PERF;
    - importa CSV, TXT, JSON, `~/.ssh/config` e `.nadevices` com prévia, sem duplicar (IP de gerência
      e patrimônio);
    - nenhum campo aceita senha (teste).
- [x] **FR-03 · Calculadora de sub-rede e conversor de MAC** — feito em 10/12/2026 (#29)
  - Entregue: `src/lib/rede/netcalc.ts` e `mac.ts` (porte com os testes do NetAdminDesk traduzidos; MAC
    ganhou o formato Huawei e a leitura dos bits de grupo/local), tela `/rede/ferramentas` calculada no
    servidor por GET. Conformidade MIT: `Manual › Licenças de terceiros` (`/manual/licencas`) mostra o
    `THIRD_PARTY_NOTICES.md`; código adaptado não vai ao navegador (`tests/terceiros.test.ts`).
  - Pronto quando: porte de `netcalc.ts` e `mac.ts` com os testes deles traduzidos; tela em
    Ferramentas de TI; aviso MIT em `THIRD_PARTY_NOTICES.md`.
- [x] **FR-04 · Guia de consulta: modelo, busca e Linux + SQL** — feito em 11/12/2026 (branch `feature/fr-04-guia`)
  - Entregue: `kb_commands` (entradas do sistema com `organization_id` nulo, iguais para todas; as da
    organização com o dela) e `kb_reviews` (só acréscimo: quem conferiu, quando, para qual hash do comando);
    `npm run db:guia` sincroniza o conteúdo a cada publicação; telas `/rede/guia` e `/rede/guia/[id]`;
    `src/lib/rede/risco.ts` (porte do `risk.ts`, sem UserGate) e `src/lib/rede/busca.ts` (radical,
    apelidos e erro de digitação em português). As 616 entradas (418 de Linux, 198 de SQL; o plano dizia
    406 + 210 pela contagem por arquivo) foram traduzidas e adaptadas (fuso, locale, `ya.ru`, `ivanov`,
    CP1251, RED OS). Conferir é `network:execute`; mudou o comando, volta a "requer conferência".
  - Pronto quando:
    - `kb_commands` com plataforma, risco (porte de `risk.ts`), origem e situação;
    - a busca em português acha por radical, apelido e erro de digitação;
    - as 406 entradas de Linux e as 210 de SQL traduzidas, todas "requer conferência";
    - a pessoa marca "conferido" (fica quem e quando).
- [x] **FR-05 · Guia de consulta: redes por plataforma brasileira** — feito em 11/12/2026 (branch `feature/fr-05-guia-redes`)
  - Entregue: `src/conteudo/guia/nucleo.ts` (28 tópicos: modos, ajuda, versão, configuração, portas,
    descrição, desligar/religar, VLAN, acesso, tronco, acrescentar ao tronco, PoE, MAC, LLDP, IP de
    gerência, hostname, usuário, SSH, salvar, backup, log, reiniciar, NTP) e `redes.ts` com 473
    entradas em 10 plataformas (Cisco IOS 93, Cisco SB 44, ArubaOS-Switch 43, AOS-CX 39, Huawei VRP 45,
    Intelbras 50, TP-Link 35, MikroTik 47, Fortinet 44, pfSense 33). Cisco IOS, Cisco SB, ArubaOS-Switch
    e TP-Link partem do NetAdminDesk; o resto foi escrito pela documentação dos fabricantes. Cada
    entrada diz a base em `detalhes.premissa`; o que não existe na linha de comando (12 tópicos do
    pfSense, a ajuda da Intelbras) está em `NAO_SE_APLICA` com o motivo e o caminho na web. Tela
    `/rede/guia/redes` com o núcleo × plataformas. Intelbras = CLI do SG 2404 PoE L2+; a linha S23/S33
    (Comware) e a MR L2+ ficam para depois de testadas em equipamento.
  - Pronto quando: Cisco, HPE Aruba, Huawei, Intelbras, TP-Link, MikroTik, Fortinet e pfSense, cada
    uma com o mesmo núcleo (VLAN, porta, trunk, PoE, MAC, salvar, backup); UserGate e OSNOVO fora.
- [x] **FR-06 · Guias de aprendizado e roteiros** — feito em 11/12/2026 (branch `feature/fr-06-guias-roteiros`)
  - Entregue: o **Manual de TI** (`/rede/guia`) com busca de comandos, Redes por plataforma, **Guias**
    (`/rede/guia/aprender`) e **Roteiros** (`/rede/guia/roteiros`). Tabelas `kb_guides` e `kb_scenarios`
    (sistema = org nula, `npm run db:guia`); `kb_reviews` passa a conferir comando, guia OU roteiro
    (CHECK de um alvo só). 57 guias (dos 67: fora os 6 de UserGate e 4 de recursos do programa de
    origem que o SIGPAT ainda não tem — divisão de tela, mapa de monitoramento, alertas por e-mail,
    cofre de senhas; voltam com FR-08/FR-09). 188 roteiros: 139 de rede (15 tarefas montadas do núcleo
    da FR-05, em cada plataforma que tem todos os passos; o pfSense só nas 4 que se aplicam) e 49 de
    Linux (dos 52: `zabbix-agent` virou `monitoring-agent` genérico; 3 duplicados fora). Roteiro de
    mudança = algum passo com risco acima de Consulta (102). Marcação dos guias lida em blocos
    (`src/lib/rede/marcacao.ts`) e montada com elementos React, sem HTML cru.
  - Pronto quando: os 67 guias e os 162 roteiros adaptados às plataformas do FR-05, no Manual de TI;
    roteiro de mudança marcado como tal.
- [x] **FR-07 · API do app** — feito em 11/12/2026 (branch `feature/fr-07-api-do-app`)
  - Entregue: `/api/v1/rede/*` (contrato no `docs/08`). Entrada em duas etapas — senha pela mesma
    conferência da tela de acesso (`src/modules/entrada.ts`: bloqueio por conta e o mesmo balde por
    IP) e depois o código do **aplicativo autenticador** (sem ele o app não entra; a conta de cabeça
    não vale como 2º fator). Token `sigpat_rede_…` por computador em `net_installations` (só o hash),
    conferido a cada chamada com a conta, as permissões e a área do momento; revoga em *Segurança da
    conta* (os seus) ou em *Rede › Computadores* (`network:manage`, todos). Lista de equipamentos com
    `podeAlterar`/`somenteLeitura`. Registros só de acréscimo: `net_commands` (risco = maior entre o do
    app e o do servidor; senha mascarada; sem a saída), `net_config_backups` (mascara de novo; cópia
    igual à última não repete) e `net_diagnostics`. Bem fora da área ou de outra organização → 404.
    A máscara do que fica guardado (`src/lib/rede/mascarar.ts`) cobre o formato de cada plataforma, com
    teste. O token cai quando a senha é redefinida ou o autenticador é recadastrado/desligado.
  - Pronto quando:
    - o login no app pede o 2º fator e cria um token por instalação (`net_installations`), revogável;
    - a lista de equipamentos respeita a área;
    - o app envia comandos, backups e diagnósticos;
    - um token revogado ou de outra organização é recusado (teste de integração).
- [ ] **FR-08 · App "SIGPAT Rede": base** — livre (depende de FR-07)
  - Onde: repositório próprio (`sigpat-rede`), fork do NetAdminDesk com o `LICENSE` original.
  - Pronto quando:
    - em português, com a marca;
    - SSH, Telnet e COM, com abas, tela dividida e "enviar para todas" com aviso;
    - chave do host conferida, host intermediário, somente leitura;
    - ping, traceroute e teste de porta;
    - a troca de impressão digital vira alerta no SIGPAT.
- [ ] **FR-09 · Cofre local e ponteiro no SIGPAT** — livre (depende de FR-08)
  - Pronto quando: o cofre do NetAdminDesk mantido (AES-256-GCM, scrypt, bloqueio, área de
    transferência limpa em 20 s); importa KeePass, KeePassXC, Bitwarden, Chrome, Edge, Firefox e
    LastPass; para o SIGPAT só vai o ponteiro e a data da troca (teste: nenhuma senha no tráfego).
- [ ] **FR-10 · Executar do guia, com risco e registro** — livre (depende de FR-04 e FR-08)
  - Pronto quando: modelos `{{VLAN}}`…, compatibilidade, risco e confirmação; `net_commands`
    registra sem a saída; lote de mudança só com liberação no SIGPAT.
- [ ] **FR-11 · Backup de configuração e diff** — livre (depende de FR-08)
  - Pronto quando: segredos mascarados antes de enviar (teste com configuração de cada plataforma);
    histórico e diff na ficha do bem.
- [ ] **FR-12 · Diagnósticos com histórico** — livre (depende de FR-08)
  - Pronto quando: os perfis de switch, Linux e banco de dados, só leitura; resultado e comparação na
    ficha do bem.
- [ ] **FR-13 · Achar e rastrear MAC** — livre (depende de FR-08)
  - Pronto quando: a tabela MAC, o ARP e o CDP/LLDP levam o MAC ao bem, à porta e à sala.
- [ ] **FR-14 · SFTP, túneis e chave ed25519** — livre (depende de FR-08)
- [ ] **FR-15 · Monitoramento: o código do NetAdminDesk na F6** — livre (soma com F6-02, F6-03, F6-05 e F6-07)
  - Pronto quando: `snmp.ts`, o receptor de traps e as regras de falha no coletor do gateway; o app
    coleta onde não há gateway; o mapa vira a planta da F6-07.
- [ ] **FR-16 · Instaladores assinados** — livre (depende de FR-08)
  - Pronto quando: Windows, macOS e Linux assinados, com soma SHA-256 e atualização; sem
    certificado de assinatura de código, só uso interno.
- [ ] **FR-17 · Terminal no celular (Android)** — por último

**Portão FR:**
- um técnico entra no app com o login do SIGPAT e vê só os equipamentos da área dele;
- abre SSH num switch de laboratório e executa um comando do guia com risco e confirmação;
- o comando aparece no registro do SIGPAT;
- o backup chega sem nenhum segredo legível;
- nenhuma senha passa pelo SIGPAT (captura do tráfego);
- revogar a instalação corta o app na hora.

---

## AUD · Auditoria em banco separado (desde 09/12/2026)

*Decisão da direção: tudo fica guardado para sempre e tudo vai para a auditoria, num **banco de
auditoria separado** do principal (`sigpat_auditoria`, no mesmo servidor), alimentado por uma **fila
local + envio**. Desenho em `docs/20`. Vem **antes** da F7-04 e mexe em auditoria em todo o
SIGPAT: cada PR passa pelo `seguranca-auditoria`. Implantação: HML primeiro, 7 dias, depois
produção.*

- [x] **AUD-01 · Desenho** — feito em 09/12/2026, PR #11
  - Onde: `docs/20-auditoria-banco-separado.md`.
  - Pronto quando: o desenho foi revisado pela equipe. A pergunta da seção 6 (bruto do RFID e das medições) segue com a direção e não trava a AUD-02 a AUD-06; precisa de resposta antes da F2-03 e da FP-06.
- [x] **AUD-02 · Banco de auditoria e papéis** — feito em 09/12/2026, PR #12
  - Pronto quando:
    - `sigpat_auditoria_hml` e `sigpat_auditoria` criados pelo superusuário, com o papel dono e o `sigpat_auditoria_app` (só `INSERT` e `SELECT`) — o do HML foi criado em 09/12/2026 (`sigpat_auditoria_hml` + `sigpat_auditoria_hml_app`, URLs em `/opt/lidera/sigpat-hml/env/auditoria.env`); o de produção espera a AUD-05;
    - `audit_log` com `recebido_em`, `hash` e `hash_anterior`, e gatilhos que recusam `UPDATE`, `DELETE` e `TRUNCATE`;
    - migrações próprias do banco de auditoria (pasta separada) e `AUDIT_DATABASE_URL` (a aplicação passa a **exigi-la na AUD-04**, quando as leituras mudam de banco; exigir antes travaria a publicação em produção);
    - CI e `docker-compose.dev.yml` criam o segundo banco;
    - teste prova que o papel da aplicação não altera nem apaga a trilha.
- [x] **AUD-03 · Fila e envio** — feito em 09/12/2026, PR #13
  - Pronto quando:
    - `audit_outbox` no banco principal. **Transição:** até a AUD-04, a `audit_log` local continua recebendo tudo, e um gatilho `AFTER INSERT` nela copia cada linha para a fila, com o mesmo id e na mesma transação. Assim as telas e o bloqueio de login seguem funcionando, e cada PR pode ser publicado sozinho;
    - tabelas somente inclusão auditadas no `INSERT`;
    - `npm run auditoria:envio` com lote em ordem, `FOR UPDATE SKIP LOCKED`, `ON CONFLICT (id) DO NOTHING` e retirada da fila só depois da confirmação; `--uma-vez` para esvaziar a fila e sair;
    - testes: toda linha da trilha entra na fila com o mesmo id; transação desfeita não deixa nada na fila; o envio esvazia a fila; uma queda entre gravar na auditoria e tirar da fila não perde nem duplica registro.
- [x] **AUD-04 · Leitura pelo banco de auditoria** — feito em 10/12/2026, PR #14. **Não publicar sozinha:** sem `AUDIT_DATABASE_URL` a aplicação não sobe; vai junto com a AUD-05
  - Pronto quando:
    - `fn_audit_log_change()` e `registrarEvento()` (no lugar das cinco gravações diretas) gravam direto na fila, e a `audit_log` local deixa de receber;
    - a aplicação não sobe sem `AUDIT_DATABASE_URL` — por isso o banco de produção (parte da AUD-05) precisa existir **antes** de publicar a AUD-04 em produção;
    - as telas de auditoria, o relatório, o histórico do bem e as consultas recentes leem do banco de auditoria;
    - a abrangência em dois passos devolve o mesmo que a consulta de hoje (teste na rede de exemplo);
    - os nomes dos atores vêm por segunda consulta;
    - aviso "N alterações a caminho";
    - o bloqueio de login passa a usar `login_failures`, com teste.
- [ ] **AUD-05 · Migração e implantação** — em andamento desde 10/12/2026 (autorizada para o HML; **a produção pede nova autorização** depois dos 7 dias)
  - Código (PR da AUD-05): transporte sem perda (`transporte.ts`), `db:auditoria:copiar-antiga`,
    serviços `auditoria-envio` e `auditoria-migracao` nos dois compose, publicação aplicando as
    migrações dos dois bancos, vigia a cada 5 min (`/api/cron/auditoria` + timer), painel em
    `/auditoria`, ordem de restauração no `deploy/LEIA-ME.md`.
  - Produção, quando autorizada: criar `sigpat_auditoria` + papéis, `env/auditoria.env` e
    `env/auditoria-migracao.env`, instalar o vigia (`@sigpat`), dump antes, publicar.
  - **11/12/2026: produção preparada** a pedido do usuário (antes do portão de 17/12):
    `deploy/preparar-auditoria.sh` (banco, papéis e os dois env, no servidor, uma vez),
    `publicar.sh` com `pg_dump` conferido antes das migrações (ensaio em produção: 376 KB) e o
    vigia `@sigpat` instalado no fim; compose com o cloudflared 2026.10.3 que já roda (o do
    repositório rebaixaria para 2025.8.0).
  - **HML publicado em 10/12/2026** (branch do PR #15, `352f60e`): trilha antiga com 851 linhas
    (ids 1 a 851) copiada e conferida, `md5` 5c8551a79f62c54cd0fbeee2171ca147, renomeada para
    `audit_log_ate_20261210`; envio saudável; vigia `sigpat-auditoria-vigia@sigpat-hml.timer` ativo.
    A credencial do dono saiu para `env/auditoria-migracao.env` (cópia anterior em
    `env/auditoria.env.antes-aud05`). **Portão:** 7 dias sem fila parada, até 17/12/2026.
  - Pronto quando:
    - os registros de hoje foram copiados com os mesmos ids, com quantidade e `md5` conferidos;
    - a tabela antiga foi renomeada para `audit_log_ate_AAAAMMDD` e não foi apagada;
    - o serviço de envio está no `docker-compose.yml`, e o `publicar.sh` aplica as migrações dos dois bancos;
    - o backup diário cobre os dois bancos, e a ordem de restauração está no `deploy/LEIA-ME.md`;
    - painel e alarme da fila (5 min) funcionando;
    - 7 dias em HML sem fila parada, depois produção.
- [ ] **AUD-06 · Cadeia de hash** — livre (depende de AUD-05)
  - Pronto quando: rotina recalcula a cadeia e acusa registro alterado ou removido, com teste.

**Portão AUD:** em HML, 7 dias com a fila nunca acima de 5 min; derrubar o banco de auditoria por
30 min não impede nenhuma gravação no SIGPAT, e a fila esvazia sozinha quando ele volta; contagem e
`md5` da trilha antiga conferem; o papel da aplicação não consegue alterar a trilha.

---

## PERF · Perfis de acesso por setor e painéis ao vivo (desde 10/12/2026)

*Decisão (10/12/2026): perfis prontos para Patrimônio, Frotas, Contabilidade e controle e Equipe de
TI; **a Equipe de TI administra tudo**; **cada setor vê tudo e altera só o seu**; painéis ao vivo
com o que o sistema já tem (agente, RFID e rastreador entram com as frentes deles). Desenho em
`docs/21`. Mexe em controle de acesso em todo o SIGPAT: cada PR passa pelo `seguranca-auditoria`.*

- [x] **PERF-01 · Desenho** — feito em 10/12/2026
  - Onde: `docs/21-perfis-por-setor-e-paineis.md`.
  - Pronto quando: o desenho foi revisado. As perguntas da seção 10 (assinatura da comissão,
    condutor sem login, cartões da TV) não travam a PERF-02 a PERF-06.
- [x] **PERF-02 · Leitura × escrita por recorte** — feito em 10/12/2026 (#17)
  - Pronto quando:
    - `alcancaParaAlterar()` usa só os recortes sem `somenteLeitura`, e `autorizar`/`autorizarCriacao`
      passam a usá-la; `exigirEscrita` sai;
    - o recorte sem dimensão e só leitura ("vê tudo") é aceito na tela e no cálculo;
    - `user_roles.department_id`: o setor no vínculo, como já é a unidade;
    - testes: lê fora do setor, não altera fora do setor; altera dentro; `docs/11` corrigido.
  - Feito: migração 0036; ficha do usuário (`/config/usuarios/[id]`) com papéis, unidade, setor e a
    área efetiva (vê / vê e altera); ninguém edita os próprios vínculos, exceto o super-admin.
- [x] **PERF-03 · Toda alteração confere a área** — feito em 10/12/2026 (#18)
  - Pronto quando: as ações da seção 4.3 do `docs/21` passam por `autorizar`/`autorizarCriacao` (ou
    têm a exceção comentada), e um teste percorre os `actions.ts` e falha se aparecer escrita sem guarda.
- [x] **PERF-04 · Frota em três recursos** — feito em 10/12/2026 (#19)
  - Pronto quando: `trip` e `fine` no catálogo, concessões espelhadas de `vehicle` sem revogar nada,
    `trip:own` (só as próprias viagens, condutor preenchido com o próprio usuário), com testes.
- [x] **PERF-05 · Perfis como modelos** — feito em 10/12/2026 (#20)
  - Pronto quando: `src/modules/perfis.ts` com os nove perfis; organização nova já nasce com eles;
    `npm run db:perfis` cria o que falta e completa só papel vazio; "Restaurar o modelo" na tela de
    papéis mostra a diferença e pede confirmação.
- [x] **PERF-06 · Colaborador** — feito em 10/12/2026 (#21)
  - Pronto quando: o colaborador vê o que está com ele, os termos e abre solicitação sem `asset:view`.
- [x] **PERF-07 · Cartões e painel por perfil** — feito em 10/12/2026 (#22)
  - Pronto quando: os cartões da seção 7.1 do `docs/21` existem, com permissão e recorte, e cada
    perfil tem o seu conjunto pronto ("Usar o painel do meu perfil").
- [x] **PERF-08 · Ao vivo** — feito em 10/12/2026 (#23)
  - Pronto quando: `pg_notify` no `audit_outbox`, uma conexão `LISTEN` por processo, SSE em
    `/api/painel/eventos` com avisos agrupados, recarga só dos cartões afetados, recuo para 60 s;
    teste de que o aviso não carrega dado.
- [x] **PERF-09 · Modo TV** — feito em 10/12/2026 (#24)
  - Pronto quando: `/dashboard/tv` em tela cheia, com rodízio de cartões e conta própria de só leitura.

**Portão PERF:** no HML, um usuário de cada perfil abre só o que o `docs/21` diz; um agente setorial
consulta um bem de outro setor e não consegue alterá-lo; o relatório de "quem perderia o quê" foi
visto antes de publicar; o painel atualiza sozinho em até 5 s depois de uma alteração.

**Portão PERF no HML — 10/12/2026 (`a3d5828`), detalhes no `docs/21` §8.1:**
- [x] um usuário de teste por perfil (10), 47 telas cada, pelo endereço público: tudo como o `docs/21` diz
  (a única diferença, `/contabil`, é o módulo contábil desligado na organização do HML);
- [x] o agente do Setor A abre o bem do Setor B e não consegue gravá-lo ("pode consultar, mas não
  alterar"); o do próprio setor grava;
- [x] "quem perderia o quê": `npm run relatorio:acessos-perf` numa cópia da produção (dump de 10/12)
  em Postgres descartável — ninguém perde; 2 papéis de sistema vazios seriam completados, sem membros;
- [x] o painel atualiza em ~3,1 s (aviso em 2,7 s pelo túnel + recarga ≤ 0,4 s);
- [ ] a TV num aparelho de verdade (com o usuário);
- [ ] produção: depende da AUD-05 em produção (o `main` não sobe sem o banco de auditoria), que tem
  portão em 17/12/2026 e pede nova autorização.

---

## F7 · Frente paralela: embarcações e fiscalização em campo (desde 09/12/2026)

*Corre ao lado da F1, da F2, da FP e da FD. Plano em `docs/16`, seção 16. Começa pelo estudo
(F7-01, sem código); o código só entra depois do estudo revisado e das perguntas da seção 12 do
`docs/16` respondidas. O barco é registro de `vehicles`, não tabela nova. A posição do fiscal só
existe com missão aberta.*

- [ ] **F7-01 · Estudo e modelo de dados** 🟢 — PARCIAL: estudo mesclado em 09/12/2026 (PR #10); falta só o teste em aparelho real, que precisa de uma pessoa (roteiro no `docs/19`, seção 3.2)
  - Branch: `docs/f7-01-estudo-campo`
  - Onde: `docs/19-campo-embarcacoes-fiscalizacao.md`.
  - Pronto quando:
    - [x] as normas da Marinha (NORMAM) conferidas: inscrição da embarcação, documentos obrigatórios, categorias de habilitação náutica e qual vale para conduzir embarcação de órgão público — com a fonte (`docs/19` seção 1; o site da Marinha recusou acesso, então o texto veio de cópias de 2024 e há pontos para confirmar com a Capitania, listados na seção 9);
    - [x] o auto de infração ambiental conferido (Lei 9.605/98, Decreto 6.514/08): campos obrigatórios e o que é configuração de cada organização — com a fonte (`docs/19` seção 2);
    - [ ] geolocalização em segundo plano testada num Android e num iPhone: PWA × app nativo (Capacitor), com tela apagada, e o consumo de bateria em 4 horas — **pesquisa feita** (`docs/19` seção 3.1: PWA não serve, pela norma do W3C); **o teste em aparelho real falta** e precisa de uma pessoa (roteiro na seção 3.2);
    - [x] dois ou três rastreadores e comunicadores por satélite comparados pela forma de integração (API, webhook, protocolo) e pelo custo mensal, sem escolher fornecedor (`docs/19` seção 4);
    - [x] provedores de base cartográfica comparados (custo, licença, mapa sem sinal) (`docs/19` seção 5);
    - [x] o esquema da seção 16.5 revisado com o `dba-postgres`, com as colunas e os índices de cada tabela (`docs/19` seção 6; a 6.0 traz quatro limites do código que a F7-04 precisa respeitar: SRID ignorado pelo Drizzle, partição invisível ao drizzle-kit, `search_path` dos testes e migrações numa transação só).
  - Falta só o teste em aparelho real; as decisões da seção 7 do `docs/19` (bloqueio de UPDATE e numeração do auto) vão à equipe antes da F7-04. **Decidido em 09/12/2026:** tudo guardado para sempre e auditado, em banco de auditoria separado (AUD-01, que vem antes da F7-04).
- [ ] **F7-02 · Embarcação na frota** — livre (depende de F7-01)
  - Branch: `feature/f7-02-embarcacao`
  - Pronto quando: `vehicles` ganha o tipo de medidor (km ou horas) e o horímetro; formulário e ficha mostram "inscrição" e "horímetro" quando é embarcação; `vehicle_trips` guarda horímetro de saída e de retorno com a mesma regra do hodômetro (não volta para trás); próxima revisão por horas de motor ou data; tipos de documento da embarcação em `vehicle_doc_type` (via `db:tipos`); teste de integração.
- [ ] **F7-03 · Habilitação náutica** — livre (depende de F7-02)
  - Pronto quando: `people` guarda número, categoria e validade da habilitação náutica; a categoria exigida pela embarcação é conferida na saída; vencida ou incompatível **barra a saída** e o motivo aparece; copiada na viagem como a CNH.
- [ ] **F7-04 · Missões** — livre (depende de F7-01 e da AUD-01)
  - Pronto quando: `field_missions` e `field_mission_members` em `DOMAIN_TABLES`; tipo de missão cadastrável; área de patrulha desenhada no mapa (polígono); equipe com chefe; intervalo de contato e tolerância; viagens de embarcação e veículo ligadas à missão; abrir, encerrar e cancelar com a trilha; respeita a abrangência.
- [ ] **F7-05 · Entrada de posições na API** — livre (depende de F7-04 e do módulo de token de coletor da FP-02/FD-02)
  - Onde: `src/app/api/v1/field/positions`.
  - Pronto quando: token por aparelho ou fornecedor; limite de taxa; corpo validado; `field_devices` em `DOMAIN_TABLES`; `field_positions` e `field_checkins` em `APPEND_ONLY_TABLES`; **posição sem missão aberta, ou de quem não está na equipe, é recusada** (teste de integração); aparelho de uma organização não grava em outra.
- [ ] **F7-06 · App de campo nativo com a missão** — livre (depende de F7-05 e da decisão da F7-01)
  - Pronto quando: o fiscal vê a missão, liga e desliga a posição; contato manual com um toque; botão de pânico; sem sinal, posições e contatos ficam guardados e sobem depois; envia posição com a tela apagada (o Portão F7 mede); missão encerrada desliga a posição sozinha.
- [ ] **F7-07 · Contato combinado e alertas de segurança** — livre (depende de F7-05)
  - Pronto quando: contato não feito, pânico, fora da área, missão vencida e saída sem missão viram alarme (seção 16.2), com a última posição conhecida; limites cadastráveis; notificação no sistema e por e-mail; reconhecer e fechar com motivo; usa `alarms` (cria se a F2 ainda não criou).
- [ ] **F7-08 · Auto de infração no app** — livre (depende de F7-04)
  - Pronto quando: `environmental_infractions` e `environmental_infraction_photos` em `APPEND_ONLY_TABLES`; tipo de infração cadastrável com o enquadramento da organização; posição e hora do aparelho e do servidor; hash do auto e de cada foto, conferível por um código no documento impresso; retificação aponta para o original, nunca edita; funciona sem sinal.
- [ ] **F7-09 · Painel "Embarcações e fiscalização"** — livre (depende de F7-07; a biblioteca de mapa é dependência nova de produção — pergunte antes)
  - Pronto quando: mapa com a área da missão, embarcações, equipes, rota do dia e autos; segurança das equipes; embarcações com horas de motor e saída barrada; modo TV; respeita a abrangência; **nenhum indicador de produtividade por pessoa**.
- [ ] **F7-10 · Portal RFID no píer** — livre (depende de F2 e F3)
  - Pronto quando: a passagem da embarcação no píer ou na rampa abre e fecha a viagem como o portão da garagem; saída sem missão vira alarme.
- [ ] **F7-11 · Integração com rastreador e comunicador por satélite** — livre (depende de F7-05 e do fornecedor escolhido pela direção)
  - Pronto quando: um fornecedor integrado de ponta a ponta (posição e SOS), com o token do fornecedor; SOS do comunicador vira alarme de pânico.
- [ ] **F7-12 · Relatórios da fiscalização** — livre (depende de F7-08)
  - Pronto quando: missões por período e área, autos por tipo e por local, horas de motor e custo por hora por embarcação; exporta CSV, XLSX e PDF com o código de verificação.
- [ ] **F7-13 · LGPD da posição em campo** — direção + DPO
  - Pronto quando: relatório de impacto (RIPD) e política de uso aprovados; ciência dos servidores; registro no inventário de dados com finalidade (segurança da equipe e prova da fiscalização), com a base legal da guarda permanente das rotas.

**Portão F7:** na homologação, 2 embarcações e 2 equipes simuladas por 14 dias; contato não feito
alarmado em até 2 min depois da tolerância; pânico em até 30 s com sinal; posição fora de missão
recusada (teste); auto com hash conferível e retificação sem perder o original; app nativo enviando
com a tela apagada; RIPD aprovado pelo DPO.

---

## F1 · Fundação pública (semanas 1–6)

- [ ] **F1-01 · Naturezas jurídicas do setor público** 🟢 — livre
  - Branch: `feature/f1-01-natureza-publica`
  - Onde: `src/db/schema/enums.ts` (`naturezaJuridicaEnum`), migração nova, telas de organização.
  - Pronto quando:
    - [ ] o enum ganha `municipio`, `camara_municipal`, `estado`, `assembleia_legislativa`, `autarquia`, `fundacao_publica`, `consorcio_publico`;
    - [ ] a tela de organização mostra esses valores com rótulo em português;
    - [ ] existe uma função `ehSetorPublico(natureza)` com teste de unidade, para as próximas tarefas usarem;
    - [ ] lint, typecheck e testes verdes.

- [ ] **F1-02 · Prédio, andar e sala, com planta** 🟢 — livre
  - Branch: `feature/f1-02-predios-salas`
  - Decisão já tomada: **estender `locations`** (que já é árvore e tem `type`), sem tabelas novas.
  - Onde: `src/db/schema/org.ts` (`locations`), telas de locais, `src/lib/uploads.ts`.
  - Pronto quando:
    - [ ] `type` aceita `predio`, `andar` e `sala` (os valores existentes continuam valendo);
    - [ ] um prédio aceita uma imagem de planta por andar (upload), guardada como os outros arquivos;
    - [ ] a sala guarda o desenho dela na planta (polígono em coordenadas relativas à imagem, `jsonb`);
    - [ ] tela para desenhar a sala clicando na planta;
    - [ ] teste de integração: sala de uma organização não aparece para outra, e a abrangência por filial desce até a sala;
    - [ ] lint, typecheck e testes verdes.

- [ ] **F1-03 · Plano de contas PCASP** — livre (precisa de revisão do contador)
  - Onde: `src/db/planos-de-contas.ts`, `seed-contabil.ts`.
  - Pronto quando: organização do setor público (F1-01) recebe o plano do PCASP para o imobilizado; a privada não vê; o contador aprovou a lista de contas.

- [ ] **F1-04 · Reavaliação e redução ao valor recuperável (NBC TSP)** — livre (depende de F1-01 e F1-03; precisa do contador)
  - Pronto quando: só organização pública consegue lançar reavaliação; o lançamento aparece no fechamento com trilha; a regra privada (sem reavaliação espontânea) continua valendo.

- [ ] **F1-05 · Comissão de inventário** — livre
  - Pronto quando: cadastro da comissão (membros, portaria, vigência), papel com permissões próprias, relatório anual por unidade que a comissão assina.

- [ ] **F1-06 · Transferência entre órgãos e secretarias, com aceite** — livre
  - Pronto quando: a transferência fica pendente até o agente patrimonial do destino aceitar; recusada, o bem não sai; trilha completa.

- [ ] **F1-07 · Cessão e comodato** — livre
  - Pronto quando: saída temporária com prazo, termo e alerta de vencimento; o bem continua no patrimônio de origem.

- [ ] **F1-08 · Baixa pública: leilão, doação e termo de sanitização** — livre
  - Pronto quando: baixa de bem público exige o rito escolhido; bem de TI exige termo de sanitização do disco anexado (CIS 3.5).

- [ ] **F1-09 · Conferência dos bens do gabinete na troca de mandato** — livre
  - Pronto quando: lista dos bens do gabinete, conferência item a item e termo de devolução.

- [ ] **F1-10 · Papéis do setor público** 🟢 — livre (depende de F1-05 e F1-06)
  - Onde: `src/db/seed-permissoes.ts`.
  - Pronto quando: existem os papéis "Comissão de inventário" e "Agente patrimonial setorial" com as permissões das telas acima.

- [ ] **F1-11 · Levantar o leiaute de remessa ao Tribunal de Contas** — livre (pesquisa, sem código)
  - Pronto quando: documento em `docs/` com o que o tribunal do primeiro cliente pede sobre patrimônio, formato e prazo.

- [ ] **F1-12 · Organização de demonstração "Prefeitura Exemplo"** 🟢 — livre (depende de F1-01 e F1-02)
  - Onde: novo script `npm run db:prefeitura-exemplo`, no padrão de `seed-cristo-salva.ts`.
  - Pronto quando: cria uma prefeitura com 3 secretarias, 2 prédios com plantas e salas, bens e servidores; roda duas vezes sem duplicar.

**Portão 1:** um órgão público cadastrado de ponta a ponta na homologação.

---

## F2 · RFID em tempo real (semanas 7–14)

- [ ] **F2-01 · Simulador de leitor RFID** 🟢 — livre (não precisa de hardware)
  - Branch: `feature/f2-01-simulador-rfid`
  - Onde: `scripts/simulador-rfid.ts` + `npm run rfid:simular`.
  - Pronto quando:
    - [ ] o simulador lê um arquivo de cenário (ex.: "bem 123 sai da sala 204 às 10h, passa no portal às 10h02") e gera as leituras como um leitor real geraria (etiqueta, antena, hora, intensidade, leituras repetidas);
    - [ ] envia para a API de eventos (F2-03) ou grava em arquivo, à escolha;
    - [ ] vem com 3 cenários prontos: movimento autorizado, saída sem autorização pelo portal, bem em outra sala;
    - [ ] é o que os testes de F2-03 e F2-05 usam.

- [ ] **F2-02 · Cadastro de gateways, leitores e antenas** — livre (depende de F1-02)
  - Pronto quando: cada antena sabe se é de porta (com sala de dentro e de fora), de teto ou de portal; gateway tem token próprio e sinal de vida.

- [ ] **F2-03 · API de entrada de eventos do gateway** — livre (depende de F2-02)
  - Pronto quando: `POST` autenticado pelo token do gateway, em lote, idempotente (o mesmo lote duas vezes não duplica), com limite de taxa; leituras brutas em tabela particionada por dia.

- [ ] **F2-04 · Gateway de borda** — livre (depende de F2-03; testar com o simulador antes do hardware)
  - Pronto quando: serviço que fala LLRP com o leitor, filtra leituras repetidas, envia só mudança de estado, guarda fila sem internet e aciona a sirene localmente.

- [ ] **F2-05 · Motor de regras e alarmes** — livre (depende de F2-03)
  - Pronto quando: cada evento é comparado com transferência, empréstimo, autorização de saída e crachá; gera os 7 tipos de alarme da tabela do plano (§3); testes com os cenários do simulador.

- [ ] **F2-06 · Autorização de saída** — livre
- [ ] **F2-07 · Crachás e associação pessoa–bem** (sem rastreio de pessoas) — livre
- [ ] **F2-08 · Central de alarmes em tempo real** — livre (depende de F2-05)
- [ ] **F2-09 · Planta ao vivo** — livre (depende de F1-02 e F2-05)
- [ ] **F2-10 · Inventário contínuo e relatório anual** — livre
- [ ] **F2-11 · Cotar e comprar o hardware do piloto** (leitor com LLRP e homologação Anatel) — direção, **durante a F1**
- [ ] **F2-12 · Piloto num prédio** — medir a taxa de leitura e testar o alarme sem internet

**Portão 2:** piloto com taxa de leitura medida e alarme local testado sem internet.

---

## F3 · Frota com RFID (semanas 15–20)

*Tarefas a detalhar ao fim da F2.*

- [ ] **F3-01 · Portão da garagem fecha a viagem sozinho**
- [ ] **F3-02 · Crachá do condutor no portão** (CNH, categoria, autorização)
- [ ] **F3-03 · Armário de chaves**
- [ ] **F3-04 · Abastecimento por etiqueta**
- [ ] **F3-05 · Pneus com etiqueta**
- [ ] **F3-06 · Pátios e unidades**
- [ ] **F3-07 · Integração com o rastreador (GPS)**
- [ ] **F3-08 · Painel de frota**

**Portão 3:** uma garagem real com saída e retorno pelo portão por 30 dias.

---

## F4 · Ativos de TI (semanas 21–26)

*Tarefas a detalhar ao fim da F3.*

- [ ] **F4-01 · Entrada de inventário na API** — antecipada na FP-02
- [ ] **F4-02 · Ficha técnica do ativo** (`it_asset_profiles`, interfaces de rede)
- [ ] **F4-03 · Casamento série → MAC → hostname → fila de revisão** — antecipada na FP-03
- [ ] **F4-04 · Software instalado e catálogo de autorizados**
- [ ] **F4-05 · Descoberta de rede e dispositivos sem bem**
- [ ] **F4-06 · Antivírus e atualizações pendentes**
- [ ] **F4-07 · Impressoras e contador de páginas**
- [ ] **F4-08 · Telefonia, chips e linhas**
- [ ] **F4-09 · Contratos de bens e serviços**
- [ ] **F4-10 · Certificados digitais e domínios**
- [ ] **F4-11 · Regras automáticas e dicionários**
- [ ] **F4-12 · LDAP/Active Directory e SAML/OIDC** — a leitura do AD foi antecipada na FD (FD-01 a FD-08); aqui fica o login pelo AD e por SAML/OIDC

**Portão 4:** rede da Lidera toda casada ou decidida, agentes reportando por 7 dias.

---

## F5 · Governança e CIS (semanas 27–32)

*Tarefas a detalhar ao fim da F4.*

- [ ] **F5-01 · Chamado aberto pelo QR da etiqueta**
- [ ] **F5-02 · Catálogo de serviços e SLA**
- [ ] **F5-03 · Base de conhecimento por modelo de ativo**
- [ ] **F5-04 · Inventário de contas e MFA** — contas do AD antecipadas na FD-06 e FD-08; aqui ficam as contas fora do AD e o MFA
- [ ] **F5-05 · Painel CIS IG1 com evidências**
- [ ] **F5-06 · Políticas e registro de treinamentos**
- [ ] **F5-07 · Incidentes de segurança**
- [ ] **F5-08 · Painel executivo**
- [ ] **F5-09 · Gestão de sessões e reautenticação em ação sensível**
- [ ] **F5-10 · Auditoria automática de acessibilidade**
- [ ] **F5-11 · Painel de transparência (opcional)**

**Portão 5:** gateway do prédio piloto estável há 30 dias e painel CIS em uso.

---

## F6 · Monitoramento de ativos (semanas 33–40)

*O que o Zabbix faz, construído do nosso jeito — ver `docs/16`, seção 13. Nenhum código nem
modelo do Zabbix (AGPLv3); o nome dele não aparece em tela. Tarefas a detalhar ao fim da F5.*

- [ ] **F6-01 · Modelos de monitoramento por categoria de bem** — livre
  - Pronto quando: modelo cadastrável (o que medir, como, intervalo, limiares) ligado à categoria; bem novo da categoria herda o modelo; tabelas em `DOMAIN_TABLES`.
- [ ] **F6-02 · Coleta de disponibilidade no gateway do prédio** — livre (depende de F2)
  - Pronto quando: ping, porta TCP e página web por bem; o gateway guarda sem internet e envia o resumo; bem fora do ar abre problema.
- [ ] **F6-03 · Coleta SNMP v2c e v3** — livre
  - Pronto quando: toner e contador de impressora, bateria e carga de nobreak, portas de switch; credencial cifrada; v3 é o padrão sugerido na tela.
- [ ] **F6-04 · Métricas dos servidores pelo gateway** — livre (as estações enviam direto desde a FP-06)
  - Pronto quando: o gateway lê node_exporter (Linux) e windows_exporter (Windows) sem modificá-los; CPU, memória, disco e serviços na ficha do bem.
- [ ] **F6-05 · Problemas: limiar com histerese e dependências** — livre
  - Pronto quando: limiar de entrada e de saída com tempo mínimo; switch fora do ar não gera um alerta por máquina atrás dele; `monitor_problems` somente inclusão.
- [ ] **F6-06 · Notificação, escalonamento e manutenção programada** — livre
  - Pronto quando: notificação no sistema, webhook e e-mail; sem reconhecimento no prazo, sobe de nível; janela de manutenção silencia bem ou sala; problema pode abrir a manutenção sozinho.
- [ ] **F6-07 · Painel "Saúde da TI" e a planta ao vivo** — livre (depende de F1-02)
  - Pronto quando: salas coloridas pela situação dos equipamentos; gráfico na ficha do bem; respeita a abrangência.
- [ ] **F6-08 · Relatório de disponibilidade (SLA)** — livre
  - Pronto quando: disponibilidade no mês por bem, sala, secretaria e contrato de fornecedor; exporta PDF e planilha.
- [ ] **F6-09 · Certificados, domínios e páginas** — livre
  - Pronto quando: alerta de certificado e domínio vencendo e de página fora do ar, ligados ao bem ou ao contrato.
- [ ] **F6-10 · Retenção das medições** — antecipada na FP-06 (aqui: provar o volume de um prédio inteiro)
  - Pronto quando: bruto particionado por dia e apagado aos 7 dias pela rotina (partição inteira, não `DELETE`); agregados por hora por 13 meses; teste prova o volume de um prédio de 500 bens.
- [ ] **F6-11 · Cruzamento com o RFID** — livre (depende de F2)
  - Pronto quando: sumiu da rede e passou no portal do prédio gera alarme forte; sumiu da rede mas segue na sala gera só problema técnico.

**Portão 6:** um prédio monitorado por 30 dias, com menos de 5% de alertas falsos e ao menos um
problema real resolvido pela manutenção aberta sozinha.
