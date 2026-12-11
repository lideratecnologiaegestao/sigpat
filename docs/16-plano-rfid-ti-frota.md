# 16 — Plano: inventário em tempo real por RFID, ativos de TI e frota

> Versão em documento colaborativo (com diagramas interativos e coluna de decisão editável):
> **[SIGPAT — Inventário em tempo real por RFID, ativos de TI e frota](https://claude.ai/artifact/8s4ymc1TKuLbKeRuy21j33)**.
> Este arquivo é a cópia versionada. Ao mudar o plano, atualize os dois.
>
> Situação: **planejamento aprovado.** O andamento tarefa por tarefa está em
> [`ANDAMENTO.md`](../ANDAMENTO.md). Data do plano: 04/12/2026.

**Direção: estudar tudo o que o GLPI oferece, construir do nosso jeito dentro do SIGPAT e ir
além, com o RFID como eixo do projeto.** Não há fusão nem código do GLPI: o estudo é feito pela
documentação e pelo uso de uma instalação de teste, e cada recurso é escrito do zero (o código
dele é GPLv3 e não entra no nosso).

O produto passa a entregar inventário geral e em tempo real: um leitor por sala, alarme quando um
bem sai sem autorização, aparece em outra sala ou deixa o prédio, e a frota controlada por RFID
nos portões, nas bombas e nas chaves. O público cresce: além de empresas, igrejas, escolas,
institutos e associações, entram **prefeituras, câmaras, secretarias de estado e assembleias
legislativas**.

> **Regra de produto:** o nome do GLPI não aparece em tela, manual ou material para cliente.
> Para o usuário, o coletor é o "Agente de Inventário SIGPAT".

**Monitoramento (F6, acrescentado em 07/12/2026):** do mesmo jeito, estudamos o que o Zabbix faz —
disponibilidade, SNMP, alertas, painéis de saúde — e construímos dentro do SIGPAT, ligado ao bem e
à planta do prédio. Nem o Zabbix nem o código dele entram (AGPLv3). Ver a [seção 13](#13-monitoramento-de-ativos--o-que-o-zabbix-faz-do-nosso-jeito-f6).

**Frente paralela (FP, desde 07/12/2026):** o inventário em tempo real dos computadores e dos
componentes internos — memória que some, pendrive não autorizado, disco enchendo, uso alto,
comunicação exagerada entre máquinas — começa já, ao lado da F1 e da F2, com o osquery como base
do Agente SIGPAT. Ver a [seção 14](#14-frente-paralela--o-agente-sigpat-na-estação-fp-desde-07122026).

**Diretório (FD, desde 09/12/2026):** os recursos do AD Manager (código da própria Lidera) entram
no SIGPAT. Um conector na rede do cliente lê o Active Directory e o SIGPAT cruza computadores,
contas e OUs com os bens — computador sem patrimônio, máquina fantasma, servidor desligado que não
devolveu o equipamento. Ver a [seção 15](#15-diretório-active-directory--o-ad-manager-dentro-do-sigpat-fd-desde-09122026).

**Embarcações e fiscalização em campo (F7, desde 09/12/2026):** o barco entra na frota como bem
patrimonial (horas de motor, habilitação náutica, portal no píer), e a fiscalização ambiental ganha
missões com a segurança do fiscal (contato combinado, pânico, satélite onde não há celular) e o auto
de infração lavrado no app. A posição do fiscal só existe durante a missão. Começa pelo estudo
(F7-01). Ver a [seção 16](#16-embarcações-e-fiscalização-em-campo-f7-frente-paralela-desde-09122026).

**Rede (FR, desde 10/12/2026):** tudo o que o NetAdminDesk (MIT) tem, em duas partes. O app de
desktop "SIGPAT Rede" traz o terminal SSH, Telnet e COM e o cofre de senhas, que fica no computador
do técnico. O SIGPAT guarda o perfil de rede do bem, o guia de comandos adaptado ao Brasil, os
backups de configuração, os diagnósticos e o registro de comandos. A nuvem nunca guarda acesso à rede
do cliente. Ver a [seção 17](#17-rede-o-netadmindesk-no-sigpat-fr-frente-paralela-desde-10122026).

---

## 1. Catálogo do GLPI → SIGPAT

Dos 39 módulos do GLPI, **17 vamos implantar, 11 já temos mas vamos melhorar, 7 já temos à altura
ou melhor e 4 ficam fora**. O que o GLPI não tem e o SIGPAT tem — RFID em tempo real,
contabilidade, cadastro em campo sem sinal, frota e imóveis — é o que diferencia o produto.

| Área | Módulo do GLPI | SIGPAT hoje | Decisão | Como fica no nosso |
| --- | --- | --- | --- | --- |
| Ativos | Computadores (SO, série, usuários) | Bem genérico | Implantar | Ficha técnica preenchida pelo agente + sala atual pelo RFID |
| Ativos | Monitores e periféricos | Bem e acessório | Melhorar | Ligados ao computador; saem juntos ou disparam alarme |
| Ativos | Software e versões | Licença cadastrada à mão | Implantar | Software descoberto na máquina, catálogo de autorizados |
| Ativos | Equipamentos de rede (switch, roteador, firewall, AP) | Bem genérico | Implantar | Descoberta na rede, firmware e porta onde está ligado |
| Ativos | Impressoras e contador de páginas | Bem genérico | Implantar | Contador lido pela rede, custo por página por setor |
| Ativos | Cartuchos e consumíveis | Almoxarifado por quantidade | Melhorar | Cartucho ligado ao modelo da impressora, alerta de estoque mínimo |
| Ativos | Telefones, chips e linhas | Não existe | Implantar | Linha, operadora, plano, responsável e custo mensal |
| Ativos | Racks, datacenter, PDUs, cabos, passivos | Não existe | Implantar | Sala de servidores na planta, posição no rack, cabeamento |
| Ativos | Ativos personalizados | Listas cadastráveis + campo livre | Melhorar | Tipo de ativo com campos próprios por organização, sem programar |
| Ativos | Unicidade de campos | Tombo único, etiqueta única | Já temos | — |
| Atendimento | Chamados, problemas, mudanças, recorrentes | Solicitações e manutenção | Melhorar | Chamado aberto pelo QR da etiqueta, já com o bem e a sala |
| Atendimento | Formulários e catálogo de serviços | Não existe | Implantar | Pedido de bem, transferência, saída autorizada, acesso |
| Atendimento | SLA e OLA | Não existe | Implantar | Prazo por tipo de pedido, com relógio e aviso ao responsável |
| Atendimento | Planejamento dos técnicos | Manutenção preventiva | Melhorar | Agenda do técnico com rota por prédio e andar |
| Atendimento | Estatísticas e pesquisa de satisfação | Relatórios | Implantar | Satisfação ao fechar o chamado |
| Gestão | Contratos e fornecedores | Fornecedor no bem; contrato só de imóvel | Implantar | Contrato de qualquer bem ou serviço, vigência, aditivos (Lei 14.133) |
| Gestão | Orçamentos | Contabilidade do patrimônio | Melhorar | Dotação, empenho e liquidação ligados ao tombo, no setor público |
| Gestão | Documentos anexos | Fotos, termos, arquivos | Já temos | — |
| Gestão | Licenças | Licenças com assentos e vencimento | Já temos | Conciliação com o software instalado (linha de Software) |
| Gestão | Certificados digitais e domínios | Não existe | Implantar | Vencimento com alerta 30 dias antes |
| Gestão | Clusters, appliances, bancos de dados | Não existe | Implantar | Mapa dos sistemas da entidade e do que cada um depende |
| Ferramentas | Projetos (Gantt, Kanban) | Não existe | Fora | Fora do escopo de patrimônio |
| Ferramentas | Base de conhecimento e FAQ | Manual do sistema | Implantar | Artigos por modelo de ativo, abertos pelo QR |
| Ferramentas | Reservas | Agenda com fila de espera | Já temos | — (a nossa já avisa quem estava na fila) |
| Ferramentas | Lembretes e RSS | Não existe | Fora | Coberto pelas notificações |
| Ferramentas | Relatórios e buscas salvas | Catálogo + construtor de relatórios | Melhorar | Buscas salvas e compartilhadas |
| Administração | Entidades hierárquicas | Organizações + filiais em árvore + abrangência | Já temos | — (o nosso recorta também por departamento e categoria) |
| Administração | Perfis e grupos | Permissão × abrangência × contexto | Já temos | — |
| Administração | Regras automáticas e dicionários | Não existe | Implantar | Atribuição automática e nomes de software e fabricante normalizados |
| Administração | Registro de ações | Trilha imutável por gatilho no banco | Já temos | — (o GLPI guarda histórico; o nosso não pode ser apagado) |
| Administração | Notificações (e-mail, navegador, webhook) | Webhooks; e-mail desligado | Melhorar | + WhatsApp, sirene no prédio e central de alarmes |
| Administração | Inventário nativo por agente | Não existe | Implantar | Agente oficial do GLPI, sem modificação, enviando ao SIGPAT |
| Administração | Coletor de e-mail → chamado | Não existe | Fora | O atendimento do Lidera One já faz |
| Configuração | Autenticação (LDAP, CAS, x509) | Tela de SSO sem integração | Implantar | LDAP/Active Directory e SAML/OIDC |
| Configuração | Ações automáticas agendadas | Rotinas, sem agendamento | Melhorar | Agendador interno com painel de execução |
| Configuração | Plugins e marketplace | API v1 e webhooks | Fora | A API cobre integrações; sem loja de plugins |
| Configuração | Painéis | Cartões personalizáveis por usuário | Melhorar | Planta ao vivo, central de alarmes, frota — ver §6 |
| GLPI 12 | Gestão de sessões e reautenticação em ação sensível | 2FA por aplicativo | Implantar | Revogar sessões; pedir o código de novo na baixa e na transferência |
| GLPI 12 | Acessibilidade (RGAA) | Desenho em WCAG 2.2 AA | Melhorar | Auditoria automática de acessibilidade |

---

## 2. Mercado: setor público e privado

O SIGPAT já atende o privado e o terceiro setor; para o setor público falta a contabilidade
pública e o rito do patrimônio público (comissão, transferência entre órgãos, cessão, leilão,
remessa ao Tribunal de Contas). O RFID pesa mais no público: o inventário anual que leva meses
passa a ser contínuo.

| Perfil | O que a lei e o controle exigem | SIGPAT hoje | O que falta |
| --- | --- | --- | --- |
| Empresas privadas | Imobilizado e depreciação (Lei 11.638/07, CPC 27); controle contra perda e furto | Completo, sem reavaliação espontânea | RFID antifurto, ativos de TI |
| Igrejas, escolas, institutos, associações | Prestação de contas, plano de contas sem fins lucrativos | Completo | RFID, ativos de TI |
| Prefeituras | Registro analítico de cada bem e do responsável pela guarda e levantamento geral pelo inventário de cada unidade (Lei 4.320/64, arts. 94 a 96); depreciação e reavaliação pelas NBC TSP e pelo MCASP; contas do PCASP; comissão de inventário; alienação por leilão (Lei 14.133/21) | Termo de responsabilidade, movimentação, sessões de inventário, depreciação linear | PCASP, reavaliação e redução ao valor recuperável, comissão de inventário, transferência entre secretarias, cessão e comodato, leilão, remessa ao Tribunal de Contas |
| Câmaras municipais | As mesmas da prefeitura, em escala menor; bens por gabinete de vereador | Idem | O mesmo da prefeitura + conferência dos bens do gabinete ao fim do mandato |
| Secretarias de estado | As do setor público, com centenas de prédios no estado inteiro (escolas, unidades de saúde, delegacias) e frota grande | Multi-organização e filiais em árvore | Volume (centenas de milhares de bens), integração com o sistema estadual de patrimônio e contabilidade, transferência entre órgãos do estado |
| Assembleias legislativas | As do setor público; gabinetes de deputados, frota institucional, controle de saída de bens na portaria | Idem | Conferência dos bens do gabinete na troca de legislatura, portaria com portal RFID, frota com RFID |

O perfil escolhido na criação da organização liga as regras: plano de contas, rito de baixa,
termos e relatórios obrigatórios. Uma organização privada nunca vê PCASP, e uma pública nunca vê a
regra privada que proíbe reavaliação.

---

## 3. RFID: inventário geral e em tempo real

Cada bem ganha uma etiqueta RFID passiva, cada porta de sala um par de antenas que sabe se o bem
entrou ou saiu, e cada saída do prédio um portal. O sistema compara cada movimento com o que está
autorizado e alarma em segundos; a sala de cada bem fica sempre atualizada, sem ninguém precisar
contar.

```mermaid
flowchart LR
    L["Etiqueta lida<br/><small>porta, teto ou portal do prédio</small>"] --> D{Autorizado?}
    D -- sim --> R["Movimento registrado<br/><small>sala atualizada na hora,<br/>gravada na trilha imutável</small>"]
    D -- não --> P["Lido na porta da sala<br/><b>Atenção</b>: aviso ao responsável,<br/>aguarda 10 min pelo destino"]
    D -- não --> O["Lido em outra sala<br/><b>Divergência</b>: pendência para<br/>transferir ou devolver"]
    D -- não --> X["Lido no portal do prédio<br/><b>Crítico</b>: sirene e luz,<br/>segurança e gestor avisados"]
    classDef ok fill:#e5f4e4,stroke:#2e7d32;
    classDef warn fill:#f9eeda,stroke:#b26a00;
    classDef crit fill:#fbebeb,stroke:#c62828;
    class R ok; class P,O warn; class X crit;
```

*Autorizado* = transferência aprovada, empréstimo aberto, autorização de saída ou crachá do
responsável lido junto.

O alarme é decidido no **gateway do prédio**, não na nuvem: se a internet cair, a sirene da
portaria continua funcionando e os eventos sobem quando a conexão voltar.

**Três camadas de leitura:**

1. **Porta da sala** — duas antenas (dentro e fora) dão o sentido da passagem: "saiu da sala 204",
   "entrou na sala 310". É a fonte principal da verdade.
2. **Antena de teto** (salas com bens críticos) — lê a sala de tempos em tempos e confirma o que
   está lá; acha o bem que mudou de sala sem passar pela porta lida e o que sumiu.
3. **Portal do prédio** (portaria, garagem, doca) — o último ponto; saída sem autorização é sempre
   crítica.

O leitor de mão, que o SIGPAT já prevê ([05](05-identificacao.md)), cobre as salas sem antena e o
inventário anual da comissão.

| Evento | Quando acontece | Nível | O que o sistema faz |
| --- | --- | --- | --- |
| Saída do prédio | Bem passa no portal sem autorização de saída | Crítico | Sirene e luz no portal, aviso à segurança e ao gestor, registro com hora e portal |
| Movimento fora do horário | Qualquer passagem fora do expediente da organização | Alto | Aviso à segurança, mesmo se autorizado |
| Saída da sala | Bem sai pela porta sem transferência, empréstimo ou crachá do responsável | Atenção | Aviso ao responsável da sala; espera 10 min para ver onde o bem chega |
| Bem em outra sala | Lido numa sala diferente da registrada | Atenção | Pendência com prazo: transferir ou devolver |
| Bem sumido | Sala com antena de teto não lê o bem há N dias | Atenção | Entra na lista de busca do patrimônio |
| Etiqueta desconhecida | Etiqueta lida que não pertence a nenhum bem | Informativo | Fila de cadastro (equivale à salvaguarda 1.2 do CIS, no mundo físico) |
| Leitor fora do ar | Leitor ou gateway sem sinal há 2 min | Crítico técnico | Aviso à TI; a sala aparece "cega" na planta |

**Crachá e LGPD:** o crachá RFID do servidor só serve para associar pessoa e bem na mesma
passagem. Não existe tela que mostre onde uma pessoa está, e a leitura do crachá sem bem junto não
é guardada.

**Limite honesto:** etiqueta passiva não é lida 100% das vezes (metal, líquido, posição). Por isso
a porta é a fonte principal, o teto confirma e o piloto mede a taxa real de leitura antes de
qualquer promessa em contrato.

### 3.1 Hardware RFID

O kit tem quatro peças fixas — etiqueta, antena, leitor e um gateway por prédio — mais crachás e
leitores de mão. Preço e quantidade por sala saem da cotação e do piloto; este plano não fixa
valores.

| Peça | Onde fica | Para que serve | Cuidado |
| --- | --- | --- | --- |
| Etiqueta UHF adesiva | Móveis, equipamentos de madeira ou plástico | Identifica o bem a alguns metros | Antiviolação: rasga se arrancada |
| Etiqueta UHF para metal | Computadores, armários, eletrodomésticos | Idem, sobre metal | A comum não é lida sobre metal |
| Etiqueta de para-brisa | Veículos | Portões, bombas e pátios | Película metálica no vidro bloqueia |
| Crachá RFID do servidor | Pessoas | Associação pessoa e bem na porta | Dado pessoal: só associação, sem rastreio |
| Par de antenas de porta | Cada porta de sala controlada | Sentido da passagem | Duas antenas por porta |
| Antena de teto | Salas com bens críticos (TI, almoxarifado, gabinetes) | Confirma o que está na sala | Opcional, conforme o risco |
| Leitor fixo de 4 a 8 portas de antena | Um por grupo de salas, no corredor ou no forro | Liga as antenas e entrega as leituras | Padrão de comunicação LLRP, para não ficar preso a um fabricante |
| Portal de portaria com sirene e luz | Saídas do prédio, garagem, doca | Alarme local e imediato | Sirene acionada pelo gateway, sem depender da internet |
| Gateway de borda | Um por prédio (computador pequeno) | Recebe, filtra, decide o alarme, guarda fila sem internet, envia ao SIGPAT | Alimentado por nobreak |
| Leitor de mão | Comissão de inventário, salas sem antena | Inventário em massa, busca de bem sumido | Já previsto no SIGPAT |

Frequência: RFID UHF na faixa de 902 a 928 MHz; os canais exatos permitidos no Brasil **não foram
conferidos** neste plano, e todo leitor comprado precisa de homologação da Anatel. Um leitor de 4
portas atende duas portas de sala (duas antenas cada).

---

## 4. Frota com RFID

O SIGPAT já controla viagem, abastecimento, pneus, peças, seguro, multas e custo por km — tudo
digitado ([13](13-frota.md)). Com RFID, a saída, o retorno, o abastecimento e a retirada da chave
passam a ser registrados sozinhos, e o que foge da regra vira alarme.

| Ponto | Como funciona | O que alarma | Alimenta (tabela atual) |
| --- | --- | --- | --- |
| Portão da garagem | Etiqueta no para-brisa lida na saída e no retorno; o horário fecha a viagem sozinho | Veículo saindo sem viagem aberta, fora do horário ou sem condutor lido junto | `vehicleTrips` |
| Condutor | Crachá lido no portão junto com o veículo | CNH vencida, categoria incompatível, condutor não autorizado para aquele veículo | `vehicleTrips` + habilitação de condutores |
| Armário de chaves | Chave com etiqueta; o armário só libera para quem tem viagem agendada | Chave retirada sem reserva, não devolvida no prazo | Reservas (agenda) |
| Abastecimento | Leitor na bomba do posto próprio ou credenciado: só abastece veículo cadastrado | Litros acima da capacidade do tanque, hodômetro incoerente, mais de um abastecimento no mesmo dia | `vehicleFuelings` |
| Pneus | Etiqueta no pneu; rodízio e troca lidos na oficina | Pneu trocado sem registro, pneu de outro veículo | `vehicleTires` |
| Pátios e unidades | Leitores nas garagens das secretarias e regionais | Veículo fora da unidade de lotação por mais de N dias | Localização do bem |
| Rastreador (GPS) | O RFID marca os pontos; a rota vem do rastreador já contratado, por integração | Rota fora do destino declarado | `vehicleTrips` (destino real) |

Para o setor público isso responde à pergunta que o controle interno e o Tribunal de Contas
sempre fazem: **quem saiu com qual veículo, para onde, quanto rodou e quanto abasteceu**, com
prova automática em vez de planilha preenchida depois.

---

## 5. Arquitetura

```mermaid
flowchart LR
    subgraph P["Prédio do cliente"]
        direction TB
        E["Etiquetas e crachás"] --> A["Antenas e leitores<br/><small>porta, teto, portaria · LLRP</small>"]
        A --> G["Gateway do prédio<br/><small>sirene e alarme local,<br/>fila sem internet</small>"]
        W["Estações e servidores<br/><small>agente de inventário</small>"]
        V["Agente de varredura<br/><small>SNMP e ping</small>"]
    end
    subgraph S["SIGPAT (nuvem)"]
        direction TB
        I["Entrada de eventos<br/><small>token por gateway e agente</small>"] --> M["Motor de regras<br/><small>autorização, alarme, casamento</small>"]
        M --> B["Bem: sala e ficha<br/><small>trilha imutável</small>"]
        M --> F["Fila de revisão<br/><small>etiqueta ou ativo desconhecido</small>"]
        F --> B
    end
    subgraph D["Painéis"]
        direction TB
        D1[Planta ao vivo]
        D2[Central de alarmes]
        D3[Frota]
        D4[Painel CIS IG1]
        D5[Executivo]
    end
    G --> I
    W --> I
    V --> I
    B --> D
```

O prédio decide o alarme sozinho (o gateway aciona a sirene mesmo sem internet); o SIGPAT recebe
os eventos, aplica as regras de autorização e guarda a sala de cada bem. Tudo o que não casa com
um bem — etiqueta desconhecida, computador não cadastrado — cai na fila de revisão, e nada vira
cadastro sem decisão humana.

---

## 6. Painéis

Os painéis do GLPI são cartões de contagem sobre chamados e ativos; os nossos mostram o prédio ao
vivo. Todo painel atualiza sozinho (sem recarregar a página), respeita a abrangência de quem olha —
o gestor de uma secretaria só vê a dele — e tem modo tela cheia para TV na portaria.

| Painel | Para quem | O que mostra |
| --- | --- | --- |
| Planta ao vivo | Patrimônio, segurança | Prédio por andar, salas coloridas pela situação, alarme piscando onde acontece; clicar na sala lista o que está nela agora |
| Central de alarmes | Portaria, segurança | Fila de alarmes por nível, quem reconheceu, como foi tratado, tempo de resposta |
| Inventário contínuo | Comissão de inventário | Porcentagem de bens lidos no período, divergências por sala, bens sumidos, relatório anual pronto para assinar |
| Frota | Gestor de frota | Veículos dentro e fora, viagens abertas, chaves fora do armário, consumo, custo por km, condutores com pendência |
| TI e CIS IG1 | Gestor de TI, segurança | Salvaguardas cumpridas, agentes sem reportar, software não autorizado, contas sem MFA |
| Saúde da TI (F6) | Gestor de TI, suporte | Equipamentos fora do ar, problemas abertos por gravidade, toner e nobreak, disponibilidade do mês; salas coloridas na planta |
| Executivo | Prefeito, secretário, presidente da Casa, diretoria | Valor do patrimônio, depreciação, perdas e alarmes do mês, ranking por secretaria ou gabinete |
| Transparência (opcional) | Cidadão | Patrimônio e frota por órgão, para o portal da transparência |

O painel personalizável que o SIGPAT já tem continua: cada um desses painéis vira um conjunto de
cartões pronto, que o usuário ajusta.

---

## 7. Modelo de dados

Tabelas novas, todas com `organization_id`, gatilho de auditoria e guarda contra `DELETE` — os
quatro princípios do SIGPAT continuam valendo. A tabela `assets` não muda: a ficha técnica é uma
tabela ao lado, um para um. Prédio, andar e sala **não** viram tabelas novas: estendem a árvore
`locations`, que já tem `type` e já é usada por toda a abrangência.

| Tabela | O que guarda | Alimentada por |
| --- | --- | --- |
| `locations` (já existe — **estender**) | Prédio, andar e sala como `type` da árvore de locais que já existe, com a planta por andar e o polígono de cada sala | Cadastro (planta enviada em imagem) |
| `rfid_gateways` / `rfid_readers` / `rfid_antennas` | Gateway por prédio, leitores e cada antena: porta, sala de dentro e de fora, teto ou portal | Cadastro + sinal de vida do gateway |
| `rfid_reads` | Leitura bruta (etiqueta, antena, hora, intensidade), particionada por dia, guardada 90 dias | Gateway |
| `asset_location_events` | Entrou, saiu, visto na sala, saiu do prédio — somente inclusão | Motor de regras |
| `asset_current_location` | Sala atual de cada bem e quando foi vista | Motor de regras |
| `exit_authorizations` | Autorização de saída: bem, quem leva, para onde, até quando, quem aprovou | Pedido + aprovação |
| `alarms` | Alarme, nível, quem reconheceu, como foi tratado, tempo de resposta | Motor de regras |
| `person_badges` | Crachá de cada pessoa (só para associar pessoa e bem) | Cadastro |
| `vehicle_gate_events` / `key_cabinet_events` | Passagens nos portões, retirada e devolução de chaves | Gateway |
| `inventory_commissions` / `asset_transfers` / `asset_cessions` / `asset_disposals` | Comissão de inventário, transferência entre órgãos, cessão e comodato, alienação e leilão | Telas do setor público |
| `it_asset_profiles` / `it_network_interfaces` | Hostname, SO, criptografia, firewall, MAC e IP | Agente de inventário |
| `it_installed_software` / `it_software_catalog` | Software por máquina e catálogo de autorizados | Agente + revisão |
| `it_antivirus_status` / `it_patch_status` | Antivírus e atualizações pendentes | Agente |
| `it_discovered_devices` | Dispositivo de rede sem bem correspondente | Agente de varredura |
| `it_accounts` / `it_service_providers` / `it_data_inventory` | Contas por sistema, provedores, conjuntos de dados | Cadastro e importação |
| `cis_safeguards` / `cis_evidence` / `security_incidents` | Salvaguardas, evidências, incidentes | Painel CIS |

As tabelas do monitoramento (F6) estão na [seção 13](#13-monitoramento-de-ativos--o-que-o-zabbix-faz-do-nosso-jeito-f6).

As etiquetas continuam em `asset_tags` e as leituras de celular em `tag_scans`, que já existem.
O volume que pesa é `rfid_reads`: o gateway só envia mudança de estado (entrou, saiu), nunca a
leitura repetida da mesma etiqueta parada.

A entrada do agente de inventário é uma rota nova, `POST /api/v1/inventory`, autenticada por token
do agente e limitada por taxa. O JSON é validado contra o esquema do formato de inventário antes
de gravar, e o casamento com o bem segue a ordem: número de série → MAC → hostname → fila de
revisão.

---

## 8. CIS Controls v8.1 — as 56 salvaguardas do IG1

Das 56 salvaguardas, **21 o sistema prova sozinho** (pelo agente, pela descoberta ou pelo RFID),
**16 ficam registradas nele** e **19 são processo** — o sistema guarda a política, a evidência
anexada e a data da próxima revisão. Nenhuma ferramenta cumpre o IG1 sozinha; o objetivo é que toda
salvaguarda tenha dono, situação e evidência numa tela só.

**Tipo:** Automática = o agente, a varredura ou o RFID mede · Registro = o dado mora no sistema ·
Processo = política + evidência anexada. Títulos traduzidos livremente do original em inglês.

| # | Salvaguarda | Como o sistema apoia | Tipo | Fase |
| --- | --- | --- | --- | --- |
| 1.1 | Inventário detalhado de ativos | Sala atual de cada bem pelo RFID + ficha técnica pelo agente | Automática | F2 + F4 |
| 1.2 | Tratar ativos não autorizados | Etiqueta desconhecida no portal + dispositivo de rede sem bem, com decisão e prazo | Automática | F2 + F4 |
| 2.1 | Inventário de software | Software instalado por máquina, normalizado no catálogo | Automática | F4 |
| 2.2 | Software autorizado ainda com suporte | Catálogo marca fim de suporte; alerta por máquina | Automática | F4 |
| 2.3 | Tratar software não autorizado | Lista de autorizados; alerta quando aparece o que não está nela | Automática | F4 |
| 3.1 | Processo de gestão de dados | Política anexada, dono, revisão anual | Processo | F5 |
| 3.2 | Inventário de dados | Conjuntos de dados sensíveis, onde moram, dono (liga ao mapa LGPD) | Registro | F5 |
| 3.3 | Listas de controle de acesso a dados | Quem acessa cada conjunto, revisado com o inventário de contas | Registro | F5 |
| 3.4 | Retenção de dados | Prazo por conjunto de dados, alerta de vencimento | Registro | F5 |
| 3.5 | Descarte seguro de dados | Baixa do bem exige termo de sanitização do disco anexado | Registro | F1 |
| 3.6 | Criptografia em dispositivos de usuário | Agente lê BitLocker / FileVault / LUKS por máquina | Automática | F4 |
| 4.1 | Processo de configuração segura | Padrão por tipo de ativo anexado, revisão anual | Processo | F5 |
| 4.2 | Configuração segura da infraestrutura de rede | Padrão para switch/roteador/firewall; descoberta lê firmware | Processo | F5 |
| 4.3 | Bloqueio automático de sessão | Agente lê o tempo de bloqueio de tela | Automática | F4 |
| 4.4 | Firewall nos servidores | Agente lê o firewall ligado | Automática | F4 |
| 4.5 | Firewall nas estações | Agente lê o firewall ligado | Automática | F4 |
| 4.6 | Gerenciar ativos e software de forma segura | Registro de como cada ativo é administrado (SSH, RDP, console) | Registro | F5 |
| 4.7 | Gerenciar contas padrão | Inventário de contas marca as contas de fábrica e se foram trocadas | Registro | F5 |
| 5.1 | Inventário de contas | Contas por sistema, titular e tipo | Registro | F5 |
| 5.2 | Senhas únicas | Política anexada; MFA e cofre de senhas registrados por conta | Processo | F5 |
| 5.3 | Desativar contas inativas | Alerta para conta sem acesso há 45 dias | Automática | F5 |
| 5.4 | Administração só em contas dedicadas | Inventário aponta administrador usado como conta comum | Automática | F5 |
| 6.1 | Processo de concessão de acesso | Pedido de acesso pelo catálogo de serviços, com aprovação registrada | Processo | F5 |
| 6.2 | Processo de revogação de acesso | Desligamento da pessoa dispara lista das contas a fechar e dos bens a devolver | Automática | F5 |
| 6.3 | MFA nas aplicações expostas à internet | Inventário de contas marca MFA por sistema exposto | Registro | F5 |
| 6.4 | MFA no acesso remoto à rede | Idem, para VPN e acesso remoto | Registro | F5 |
| 6.5 | MFA no acesso administrativo | Idem, para contas de administrador | Registro | F5 |
| 7.1 | Processo de gestão de vulnerabilidades | Política anexada, revisão anual | Processo | F5 |
| 7.2 | Processo de correção | Prazo por gravidade; fila de máquinas atrasadas | Processo | F5 |
| 7.3 | Atualização automática do sistema operacional | Agente lê atualizações pendentes e dias de atraso | Automática | F4 |
| 7.4 | Atualização automática de aplicativos | Versão instalada × versão corrente do catálogo | Automática | F4 |
| 8.1 | Processo de gestão de logs | Política anexada | Processo | F5 |
| 8.2 | Coletar logs de auditoria | Agente lê se o log está ligado; a trilha do próprio SIGPAT já é imutável | Automática | F4 |
| 8.3 | Armazenamento suficiente de logs | Agente lê o tamanho máximo do log | Automática | F4 |
| 9.1 | Só navegadores e clientes de e-mail com suporte | Catálogo de software marca versões sem suporte | Automática | F4 |
| 9.2 | Filtro de DNS | Registro do serviço usado e evidência | Processo | F5 |
| 10.1 | Antimalware instalado | Agente lê o antivírus por máquina | Automática | F4 |
| 10.2 | Assinaturas atualizadas automaticamente | Agente lê a data da assinatura | Automática | F4 |
| 10.3 | Desligar a execução automática de mídia removível | Agente lê a configuração de autorun | Automática | F4 |
| 11.1 | Processo de recuperação de dados | Plano anexado, por sistema | Processo | F5 |
| 11.2 | Backups automatizados | Registro dos backups por sistema; a rotina pode informar o último dump | Registro | F5 |
| 11.3 | Proteger os dados de recuperação | Onde fica, se é cifrado, quem acessa | Registro | F5 |
| 11.4 | Cópia de recuperação isolada | Registro da cópia fora do servidor, com teste de restauração datado | Registro | F5 |
| 12.1 | Infraestrutura de rede atualizada | Descoberta lê firmware de switch, roteador e AP | Automática | F4 |
| 14.1 | Programa de conscientização | Plano anual anexado | Processo | F5 |
| 14.2 | Treinar para engenharia social | Presença por pessoa, data | Processo | F5 |
| 14.3 | Treinar boas práticas de autenticação | Presença por pessoa, data | Processo | F5 |
| 14.4 | Treinar manuseio de dados | Presença por pessoa, data | Processo | F5 |
| 14.5 | Treinar causas de exposição acidental | Presença por pessoa, data | Processo | F5 |
| 14.6 | Treinar reconhecer e relatar incidentes | Presença por pessoa, data | Processo | F5 |
| 14.7 | Treinar relatar falta de atualização | Botão "minha máquina está desatualizada" abre chamado | Processo | F5 |
| 14.8 | Treinar riscos de redes inseguras | Presença por pessoa, data | Processo | F5 |
| 15.1 | Inventário de provedores de serviço | Provedores, contrato, dado tratado, contato | Registro | F5 |
| 17.1 | Responsável por incidentes | Papel designado por organização | Registro | F5 |
| 17.2 | Contatos para relatar incidentes | Lista de contatos (internos, ANPD, polícia, provedores) | Registro | F5 |
| 17.3 | Processo de relato de incidentes | Formulário de incidente ligado ao ativo e à conta | Processo | F5 |

---

## 9. Governança de ativos

Governança aqui é ter dono, regra e prova para cada ativo do nascimento à baixa. O CIS v8.1
acrescentou a função **Governar** (a mesma do NIST CSF 2.0).

**Ciclo de vida** — cada passagem fica na trilha imutável:

1. **Planejamento e compra** — pedido, aprovação, fornecedor, contrato; no público, empenho e liquidação.
2. **Recebimento e tombamento** — etiqueta RFID colada no recebimento, conta contábil, garantia, sala inicial.
3. **Preparação** — padrão de configuração, agente instalado, criptografia ligada (ativos de TI).
4. **Uso** — responsável e termo assinado; o RFID confirma a sala o tempo todo.
5. **Manutenção** — preventiva e corretiva; saída para oficina externa com autorização de saída.
6. **Movimentação** — transferência entre salas, setores ou órgãos, cessão e comodato, sempre com autorização prévia que o portal confere.
7. **Baixa** — sanitização do disco com termo, contas fechadas, licenças liberadas, etiqueta inativada, baixa contábil; no público, leilão ou doação.

**Papéis** (novos perfis no controle de acesso):

| Papel | Responde por |
| --- | --- |
| Gestor de patrimônio | Cadastro, movimentação, autorização de saída, divergências de sala |
| Comissão de inventário (público) | Inventário anual assinado, com base no inventário contínuo do RFID |
| Agente patrimonial setorial (público) | Bens da secretaria, do gabinete ou do setor; aceita as transferências |
| Segurança e portaria | Central de alarmes, resposta a saída não autorizada |
| Gestor de frota | Viagens, condutores, chaves, abastecimento |
| Gestor de ativos de TI | Ativos e software não autorizados, agentes |
| Responsável de segurança da informação | Painel CIS, políticas, incidentes (17.1) |
| Contador | Depreciação, reavaliação (no público), baixa contábil |
| Encarregado de dados (DPO) | Inventário de dados, retenção, uso do crachá RFID dentro da LGPD |

**Indicadores:**

| Indicador | Meta sugerida |
| --- | --- |
| Bens com etiqueta RFID ativa | 100% dos bens móveis acima do valor de corte definido pela organização |
| Bens vistos na sala certa nos últimos 30 dias | ≥ 98% |
| Alarmes críticos reconhecidos em até 5 min | 100% |
| Divergências de sala abertas há mais de 7 dias | 0 |
| Leitores e gateways fora do ar há mais de 1 h | 0 |
| Viagens com saída e retorno registrados pelo portão | 100% |
| Ativos de TI com agente reportando nos últimos 7 dias | ≥ 95% |
| Software não autorizado instalado | 0 |
| Contas sem MFA em sistema exposto à internet | 0 |
| Salvaguardas IG1 cumpridas com evidência em dia | 56 de 56 |

---

## 10. Roteiro — RFID primeiro: seis fases em 40 semanas

```mermaid
flowchart TB
    P0{{"Portão 0 · e-mail e rotinas do SIGPAT ligados; perguntas em aberto respondidas"}}
    F1["<b>F1 · Fundação pública</b> — semanas 1–6 · 1 de 56 salvaguardas<br/>PCASP e reavaliação, comissão de inventário, transferência entre órgãos, cessão e leilão;<br/>prédios, andares e salas com planta; perfil público ou privado por organização"]
    P1{{"Portão 1 · um órgão público cadastrado de ponta a ponta na homologação"}}
    F2["<b>F2 · RFID em tempo real</b> — semanas 7–14 · 3 de 56<br/>gateway do prédio, leitores LLRP, portas com sentido, portais, regras e alarmes;<br/>central de alarmes e planta ao vivo; piloto em um prédio"]
    P2{{"Portão 2 · piloto: taxa de leitura medida e alarme local testado sem internet"}}
    F3["<b>F3 · Frota com RFID</b> — semanas 15–20 · 3 de 56<br/>portões, crachá do condutor, armário de chaves, abastecimento e pneus;<br/>painel de frota; integração com o rastreador"]
    P3{{"Portão 3 · uma garagem real com saída e retorno pelo portão por 30 dias"}}
    F4["<b>F4 · Ativos de TI</b> — semanas 21–26 · 19 de 56<br/>agente de inventário, varredura de rede, catálogo de software, antivírus e atualizações;<br/>impressoras, telefonia, contratos, certificados e os demais módulos 'Implantar'"]
    P4{{"Portão 4 · rede da Lidera toda casada ou decidida, agentes reportando 7 dias"}}
    F5["<b>F5 · Governança e CIS</b> — semanas 27–32 · 56 de 56<br/>chamados pelo QR, SLA, base de conhecimento, contas e MFA, políticas, treinamento;<br/>painel CIS IG1 com evidências, incidentes e painel executivo"]
    P5{{"Portão 5 · gateway do prédio piloto estável há 30 dias e painel CIS em uso"}}
    F6["<b>F6 · Monitoramento de ativos</b> — semanas 33–40<br/>disponibilidade, SNMP (impressora, nobreak, switch), métricas das máquinas,<br/>problemas com dependência e manutenção programada; saúde da TI na planta"]
    FP["<b>FP · Frente paralela: Agente SIGPAT na estação</b> — desde 07/12/2026, ao lado de F1 e F2<br/>componentes internos, pendrive não autorizado, disco, memória, processador e rede;<br/>comunicação exagerada entre máquinas · antecipa partes da F4 e da F6"]
    FD["<b>FD · Frente paralela: diretório (o AD Manager no SIGPAT)</b> — desde 09/12/2026<br/>conector de diretório, espelho do AD, conciliação bem × domínio × agente,<br/>devolução pendente, saúde do diretório · antecipa a F4-12 e a F5-04"]
    F7["<b>F7 · Frente paralela: embarcações e fiscalização em campo</b> — desde 09/12/2026<br/>começa pelo estudo; barco na frota (horas de motor, habilitação náutica),<br/>missões com segurança do fiscal, auto de infração no app · portal do píer depende da F2/F3"]
    P0 --> F1 --> P1 --> F2 --> P2 --> F3 --> P3 --> F4 --> P4 --> F5 --> P5 --> F6
    P0 -.-> FP -.-> F4
    P0 -.-> FD -.-> F4
    P0 -.-> F7 -.-> F3
    style F2 fill:#e7f1fb,stroke:#1565c0,stroke-width:2px
    style FP stroke-dasharray: 5 5
    style FD stroke-dasharray: 5 5
    style F7 stroke-dasharray: 5 5
```

O RFID vem logo depois da base do setor público, porque é ele que vende o produto; ativos de TI e
CIS vêm em seguida e reaproveitam o mesmo motor de regras e os mesmos painéis. O monitoramento
fica por último porque coleta pelo gateway do prédio (F2), parte da descoberta de rede (F4) e
abre manutenção e chamado pelos fluxos que já existirão (F5). Só se passa pelo
portão com o critério cumprido. Estimativa para uma pessoa dedicada; prazos são semanas a partir do
início, sem data marcada. Hardware do piloto precisa ser comprado durante a F1 para chegar a tempo
da F2.

---

## 11. Riscos

| Risco | Efeito | Como tratar |
| --- | --- | --- |
| Copiar código do GLPI ao estudar | Obrigaria a abrir o código do SIGPAT (GPLv3) | Estudo pela documentação e pelo uso; quem lê o código dele não escreve o módulo equivalente |
| Agente modificado ou embutido no instalador | Obrigaria a liberar o código dessa versão (GPLv2+) | Resolvido em 07/12/2026: o Agente SIGPAT usa o osquery pela licença Apache 2.0 (seção 14); o agente do GLPI não é mais distribuído |
| Taxa de leitura RFID abaixo do esperado (metal, líquido, posição) | Falso alarme ou bem que some sem alarme | Etiqueta certa para cada superfície, porta como fonte principal, piloto medindo antes de vender |
| Falso alarme demais | A portaria passa a ignorar a sirene | Janela de espera na porta da sala, crachá do responsável como autorização, ajuste fino no piloto |
| Internet do prédio cai | Alarme deixaria de funcionar | Decisão do alarme no gateway, com fila local e nobreak |
| Volume de leituras | Milhões de leituras por dia num prédio grande | O gateway só envia mudança de estado; leitura bruta particionada e guardada 90 dias |
| Crachá RFID vira rastreio de pessoas | Tratamento de dado pessoal sem base, desgaste com servidores | Só associação pessoa e bem; sem tela de localização de pessoas; avaliação com o DPO |
| O servidor de produção já é compartilhado por dezenas de sistemas | Eventos em tempo real concorrendo com a produção | Medir no piloto; para secretaria de estado, servidor próprio |
| Compra pública de hardware | O cliente público compra por licitação, com prazo próprio | Termo de referência de hardware pronto junto com a proposta do sistema |
| Escrita no AD errada (desativar ou mover a conta errada) | O AD não tem desfazer; pessoa sem acesso no dia | Escrita desligada por padrão, aprovação de outra pessoa, valor de antes guardado, piloto num setor (seção 15.4) |
| Conector de diretório comprometido | Leitura do diretório inteiro por terceiro | Só leitura por padrão, gMSA sem senha em arquivo, token revogável, só conexão de saída, nunca lê LAPS nem BitLocker |
| Duas frentes paralelas (FP e FD) com uma pessoa | F1 e F2 atrasam | FD começa pelo conector (FD-01, sem depender de ninguém); se faltar gente, a FD espera a FP chegar ao portão |
| Terceira frente paralela (F7) com a mesma pessoa | FP, FD, F1 e F2 atrasam | A F7 começa pelo estudo (F7-01, sem código); o código da F7 só entra com gente nova ou depois do Portão FP |
| Posição do fiscal vira vigilância do servidor | Tratamento sem base, desgaste com a equipe, risco jurídico | Só durante a missão, ligada pelo fiscal; sem painel de produtividade por pessoa; RIPD antes de ligar (seção 16.6) |
| Área sem sinal de celular (rio, represa, mata) | Alerta de segurança não chega | Comunicador por satélite com SOS e gravação local; custo do satélite é do órgão e entra na proposta |
| App web não envia posição em segundo plano | Rota com buracos, contato falso de "sem sinal" | App nativo empacotando o app de campo (decisão na F7-01); até lá, rastreador dedicado |
| Auto de infração contestado por adulteração | Prova da fiscalização cai | Hash do auto e de cada foto, retificação em vez de edição, hora do aparelho e do servidor guardadas |
| Promessa de "conformidade CIS" | O sistema apoia; quem cumpre é a organização | Material comercial fala em apoio às 56 salvaguardas, nunca em certificação |

## 12. Perguntas para decidir antes da F1

- [ ] Onde será o piloto de RFID: sede da Lidera, uma câmara ou uma prefeitura cliente?
- [ ] Qual o primeiro cliente público-alvo: prefeitura, câmara, secretaria de estado ou assembleia?
- [ ] RFID entra no SIGPAT para todos ou é módulo vendido à parte, com o hardware?
- [ ] A Lidera revende e instala o hardware ou só especifica para o cliente comprar?
- [ ] Qual fornecedor de leitores cotar primeiro (o critério é LLRP e homologação Anatel)?
- [ ] Service desk: fica no atendimento do Lidera One ou o SIGPAT ganha chamados próprios?
- [ ] E-mail e rotinas agendadas do SIGPAT em produção — resolver antes da F1.
- [ ] Monitoramento (F6): vem junto com ativos de TI ou é módulo vendido à parte? (decidir antes da F6, não da F1)
- [ ] Política de uso de estação e de mídia removível da Lidera, para o piloto da frente paralela: quem redige e quando o DPO aprova?
- [ ] Diretório (FD): em que domínio real o conector é testado depois do laboratório — a Lidera tem AD próprio, ou o primeiro é um cliente que já usa o AD Manager?
- [ ] Diretório (FD): a escrita no AD (ativar, desativar, mover, grupos, senha) entra no produto ou o SIGPAT fica só na leitura?
- [ ] Diretório (FD): o AD Manager continua como produto à parte até a paridade, ou para de receber recurso novo desde já?
- [ ] Campo (F7): qual órgão ou secretaria de meio ambiente é o piloto?
- [ ] Campo (F7): app nativo para a posição em segundo plano — empacotar o app de campo (Capacitor) ou só rastreador dedicado no começo?
- [ ] Campo (F7): qual provedor de mapa (base cartográfica), e o app precisa de mapa sem sinal?
- [ ] Campo (F7): a Lidera indica ou revende rastreador e comunicador por satélite, ou o órgão contrata à parte?

---

## 13. Monitoramento de ativos — o que o Zabbix faz, do nosso jeito (F6)

**Direção:** o Zabbix é a referência de mercado em monitoramento de infraestrutura. Estudamos o
que ele faz e construímos dentro do SIGPAT. **Ele não é instalado nem integrado, e nenhuma linha
do código dele entra:** desde a 7.0 o Zabbix é **AGPLv3** (até a 6.4, GPLv2). Na AGPL, quem oferece
um sistema pela rede com código dela precisa abrir o próprio código. Mesma regra do GLPI: estudo
pela documentação e pelo uso; o nome não aparece em tela nem em material para cliente.

**O que o Zabbix não sabe e o SIGPAT sabe: o que é o equipamento.** No Zabbix, um alerta é um
endereço IP que parou de responder. No SIGPAT é o bem SIGPAT-0412, da sala 204 da Secretaria de
Saúde, sob responsabilidade de Fulana, com garantia até março — e o alerta já abre a manutenção.

### 13.1 Catálogo: o que o Zabbix faz → como fica no SIGPAT

| O que o Zabbix faz | Como fica no SIGPAT | Tarefa |
| --- | --- | --- |
| Verificação de disponibilidade (ping, porta TCP, página web) | Teste por bem, rodando no gateway do prédio; "fora do ar" vira problema ligado ao bem | F6-02 |
| Coleta SNMP (v2c e v3) | Leitura de valores padrão por modelo: toner e contador de páginas, bateria e carga de nobreak, portas e erros de switch, disco e temperatura | F6-03 |
| Agente nas máquinas (CPU, memória, disco, serviços) | Sem agente próprio: lemos os coletores abertos já existentes, **node_exporter** (Linux, Apache 2.0) e **windows_exporter** (Windows, MIT), usados sem modificação | F6-04 |
| Modelos (templates) de monitoramento | Modelo por categoria de bem, cadastrável (regra de listas sem código fixo): "toda impressora monitora toner" | F6-01 |
| Gatilhos com limiar e histerese | Regra com limiar de entrada e de saída e tempo mínimo, para não piscar | F6-05 |
| Dependências entre hosts | Se o switch da sala caiu, os 40 computadores atrás dele não alarmam um por um | F6-05 |
| Manutenção programada | Janela que silencia os alertas do bem ou da sala durante o serviço | F6-06 |
| Ações e escalonamento | Notificação no sistema, webhook, e-mail e, depois, WhatsApp; sem reconhecimento em X minutos, sobe para o próximo nível | F6-06 |
| Descoberta de rede | Reaproveita a varredura da F4: o que responde na rede e não é bem cadastrado vai para a fila de revisão | F4 + F6 |
| Mapas de rede | **Planta do prédio** (F1-02): a sala fica vermelha quando algo dela cai | F6-07 |
| Painéis e gráficos | Painel "Saúde da TI" e gráfico na ficha do bem | F6-07 |
| Relatório de disponibilidade (SLA) | Disponibilidade por bem, sala, secretaria e contrato de fornecedor, no mês | F6-08 |
| Monitoramento web e de certificados | Página fora do ar, certificado e domínio vencendo | F6-09 |
| Proxy de coleta | O próprio **gateway do prédio** do RFID coleta localmente e envia o resumo; funciona sem internet e não exige abrir porta no órgão | F6-02 |

**Fica de fora:** a escala do Zabbix (milhares de medições por segundo), scripts e
pré-processamento complexos, um agente próprio e monitoramento de aplicação por dentro (APM).

### 13.2 Onde vai além do Zabbix

- **Alerta com contexto do bem:** patrimônio, sala, responsável, garantia e contrato de suporte.
- **Abre a manutenção sozinho**, já com o fornecedor da garantia; impressora com toner abaixo de
  10% gera o pedido de suprimento.
- **Cruzamento com o RFID:** o notebook sumiu da rede **e** passou no portal do prédio → alarme
  forte. Sumiu da rede mas segue na sala → só problema técnico.
- **Custo da indisponibilidade:** horas fora do ar por secretaria e por fornecedor, para
  cobrar o contrato e decidir a troca do equipamento.
- **Abrangência:** o gestor de uma secretaria só vê os equipamentos dela, como no resto do SIGPAT.

### 13.3 Dados

Medição contínua gera muita linha; o Postgres único não pode ser o depósito bruto.

| Tabela | O que guarda | Retenção |
| --- | --- | --- |
| `monitor_templates` / `monitor_template_items` | Modelo por categoria: o que medir, de que jeito (ping, SNMP, coletor), intervalo e limiares | Permanente (cadastro, auditado) |
| `monitor_targets` | Bem monitorado: endereço, credencial SNMP (cifrada), modelo, gateway que coleta | Permanente (auditado) |
| `monitor_samples` | Medida bruta, particionada por dia | **7 dias** |
| `monitor_rollups_hourly` | Mínimo, média e máximo por hora | 13 meses |
| `monitor_problems` | Problema aberto e fechado, gravidade, quem reconheceu — somente inclusão | Permanente |
| `monitor_dependencies` / `monitor_maintenance_windows` | Dependências e janelas de manutenção | Permanente (auditado) |

O gateway envia **só o que muda e o resumo**: medida dentro do normal vai agregada; o detalhe só
sobe quando um limiar é cruzado.

### 13.4 Indicadores e riscos

| Indicador | Meta sugerida |
| --- | --- |
| Bens de TI monitorados (dos que têm endereço de rede) | ≥ 90% |
| Problemas críticos reconhecidos em até 15 min no expediente | 100% |
| Alertas falsos (fechados como "não era problema") | < 5% no mês |
| Disponibilidade dos equipamentos críticos | ≥ 99,5% no mês |

| Risco | Como tratar |
| --- | --- |
| Copiar código ou modelos do Zabbix | Estudo só pela documentação e pelo uso; modelos escritos do zero a partir das MIBs dos fabricantes |
| Volume de medições derruba o banco | Bruto por 7 dias, particionado; agregação no gateway; medir no piloto |
| Enxurrada de alertas | Dependências, histerese e janela de manutenção desde a primeira versão |
| SNMP v2c manda a senha (comunidade) em texto puro | Preferir v3; credencial cifrada no banco; coleta só de dentro do prédio pelo gateway |
| Varredura dispara o sistema de segurança do cliente | Varredura só com autorização formal registrada, intervalos e faixas combinados |

**Portão 6:** um prédio monitorado por 30 dias, com menos de 5% de alertas falsos e
pelo menos um problema real resolvido pela manutenção aberta sozinha.

---

## 14. Frente paralela — o Agente SIGPAT na estação (FP, desde 07/12/2026)

**Decisão (07/12/2026):** o inventário em tempo real dos computadores, dos periféricos e dos
componentes internos é antecipado como **frente paralela**, ao lado da F1 e da F2. Ela não depende
de hardware RFID nem do gateway do prédio, e é testada nas máquinas da própria Lidera. Antecipa
partes da F4 (agente, entrada de inventário, casamento com o bem) e da F6 (métricas, problemas,
retenção) só para estações e servidores; switch, impressora e nobreak continuam na F6.

**O agente passa a ser o osquery, não o do GLPI.** O agente do GLPI coleta de tempos em tempos e
não escuta eventos, então não pega o pendrive na hora. O osquery lê memória por slot, discos,
dispositivos, processos, conexões e o log de eventos do Windows, em Windows, Linux e Mac, e tem
licença dupla **Apache 2.0 ou GPLv2 — usamos a Apache 2.0**, o que tira o risco da GPL do
instalador. As métricas contínuas vêm do **windows_exporter** (MIT) e do **node_exporter**
(Apache 2.0). Os três vão sem modificação, num só instalador, com os avisos de licença; para o
usuário é o "Agente SIGPAT". Sem o gateway, o agente envia direto ao SIGPAT por HTTPS com token
próprio; quando o gateway existir, pode passar por ele.

### 14.1 O que o agente detecta

Os valores são **ponto de partida**, cadastráveis por organização e por categoria de bem, e
calibrados no piloto.

| Alerta | Como é detectado | Quando chega | Ponto de partida |
| --- | --- | --- | --- |
| Memória a menos | Cada pente por slot, tamanho, fabricante e série; a leitura nova é comparada com a anterior | No próximo boot (pente só sai com a máquina desligada) | Qualquer slot vazio ou tamanho total menor |
| Disco, processador ou placa trocados | Série e modelo de cada componente, comparados como a memória | No próximo boot ou na próxima leitura | Qualquer troca não registrada em manutenção |
| Dispositivo removível não autorizado | Windows: evento 6416 da auditoria de PnP, com o identificador do dispositivo; Linux: aviso do udev. Comparado com a lista de removíveis cadastrados como bens | Segundos | Todo pendrive ou disco externo fora da lista |
| Disco enchendo | Espaço livre por volume e a tendência das últimas horas | Na leitura seguinte | Livre < 15% (atenção), < 5% (crítico), ou "enche em menos de 7 dias" pela tendência |
| Memória ou processador alto | Uso contínuo, com o processo que mais consome no momento | Depois do tempo mínimo | > 90% por 15 min; volta ao normal abaixo de 80% |
| Rede alta | Tráfego por interface | Depois do tempo mínimo | > 70% da velocidade do enlace por 10 min, ou 3× o habitual da máquina naquele horário |
| Comunicação exagerada entre máquinas da mesma rede | Conexões abertas por máquina, contando destinos internos e portas distintos por janela | Na janela seguinte | Mais de 50 destinos internos em 5 min, ou mais de 20 portas no mesmo destino (cara de varredura), ou 3× o habitual |

**Comunicação entre máquinas é o alerta mais sensível.** Ele pega varredura e o ransomware se
espalhando pela rede, mas servidor de arquivos, controlador de domínio, backup e console de
antivírus falam com todo mundo o tempo todo — por isso existe a lista de papéis isentos e a linha de
base por máquina. A leitura por conexões abertas é uma amostra (perde a conexão que dura menos que o
intervalo); a visão completa vem dos fluxos do switch (sFlow/NetFlow), coletados pelo gateway na F6.

**Bloquear vem depois de detectar.** Primeiro o SIGPAT só alerta; quando a lista de removíveis
autorizados estiver confiável, o agente pode aplicar a política de armazenamento removível do
Windows e bloquear de fato (FP-11). Bloquear com a lista incompleta vira chamado de "meu pendrive
não funciona".

### 14.2 Dados

| Tabela | O que guarda | Tipo |
| --- | --- | --- |
| `it_agents` | Agente instalado: máquina, versão, token, último contato | Domínio, auditada |
| `it_components` | Componente interno: bem, tipo, slot, tamanho, fabricante, modelo, série, visto pela primeira e última vez | Domínio, auditada |
| `it_component_events` | Componente entrou, saiu ou trocou | Somente inclusão |
| `it_removable_events` | Dispositivo removível conectado: máquina, identificador, série, usuário logado, autorizado ou não | Somente inclusão |
| `it_connection_summaries` | Por máquina e janela: destinos internos distintos, portas distintas, bytes | Somente inclusão, 30 dias |
| `monitor_samples` / `monitor_rollups_hourly` / `monitor_problems` | As mesmas da F6 (seção 13.3), criadas aqui | Ver 13.3 |

O removível autorizado é um bem cadastrado com o número de série — não uma lista à parte.

### 14.3 LGPD e uso aceitável

O alerta de removível grava **quem estava logado**; o de uso alto grava **o processo**. Os dois são
monitoramento de pessoas no trabalho. Antes de ligar em qualquer organização: política de uso de
estação e de mídia removível aprovada, ciência dos usuários, registro no inventário de dados com
finalidade (segurança da informação) e prazo de retenção dos eventos, e aprovação do encarregado
de dados (DPO). Nenhuma tela mostra histórico de uso por pessoa — o alerta é sobre a máquina.

**Portão FP:** 10 máquinas da Lidera com o agente por 14 dias; pendrive não autorizado alarmado
em menos de 1 minuto; pente de memória retirado alarmado no boot seguinte; menos de 5% de alertas
falsos; política de uso aprovada pelo DPO.

## 15. Diretório (Active Directory) — o AD Manager dentro do SIGPAT (FD, desde 09/12/2026)

**Decisão (09/12/2026):** os recursos do **AD Manager** (repositório
`lideratecnologiaegestao/ADManager`, Python/Flask, da própria Lidera) passam a fazer parte do SIGPAT
para **completar o inventário e a gestão de ativos**. O AD já sabe quais computadores existem no
domínio, quem são as pessoas e em que unidade (OU) cada um está; o SIGPAT sabe o que é cada bem,
onde está e quem responde por ele. Cruzando os dois, aparece o que nenhum dos dois vê sozinho:
computador ligado ao domínio sem patrimônio, bem que sumiu do domínio, servidor exonerado que
ainda responde por notebook.

A leitura (inventário e conciliação) começa como **segunda frente paralela (FD)**, ao lado da FP:
não depende de hardware nem do gateway e é testada num laboratório de domínio. A escrita no AD
(ativar, desativar, mover, grupos, senha) vem depois, desligada por padrão, opcional por organização.

**O código é nosso, então pode ser reaproveitado** — a regra do GLPI e do Zabbix não se aplica.
O AD Manager já foi testado contra um domínio real de órgão estadual (8.570 computadores, 13.962
contas), e as armadilhas que ele resolveu (seção 15.6) valem ouro. O que muda é onde cada parte
roda: **a coleta fica perto do controlador de domínio, a análise vai para o SIGPAT.**

### 15.1 Catálogo: o AD Manager → o SIGPAT

| No AD Manager | No SIGPAT | Fase |
| --- | --- | --- |
| Computadores do domínio (nome, DNS, SO e versão, criado, último logon, OU, desativado) | Espelho no SIGPAT, casado com o bem e com o Agente SIGPAT (15.3) | FD |
| Inventário por SO, com SO sem suporte (XP, 7, 8) | Painel e relatório; evidência da salvaguarda CIS 2.2 | FD |
| Computadores inativos (envelhecimento 30/90/180/365 dias) | Candidato a recolhimento ou baixa, cruzado com a sala do bem | FD |
| Computadores por OU e árvore de OUs | De-para OU ↔ unidade e setor do SIGPAT; divergência de lotação | FD |
| Usuários (nome, login, e-mail, setor, cargo, matrícula, ativo, último logon, OU) | Conta casada com a pessoa responsável por bens | FD |
| Grupos, membros e matriz grupos × membros; grupos e OUs vazios | Relatórios de higiene do diretório; inventário de contas e acessos (CIS 5 e 6) | FD |
| Pontuação de inventário e relatório executivo (DOCX/PDF) | Pontuação no painel; relatório no leiaute do SIGPAT, com o código de verificação | FD |
| Segurança: administradores (adminCount), grupos privilegiados, administrador com senha antiga, rotação da krbtgt, SPN sujeito a kerberoasting, delegações em OU, relações de confiança, pontuação e recomendações | Painel "Saúde do diretório" e evidências do painel CIS IG1 (F5-05) | FD |
| Exportação XLSX, CSV, JSON, PDF com hash de verificação | Exportação do SIGPAT, com o mesmo hash | FD |
| Auditoria em SQLite | Trilha por gatilho do SIGPAT (já existe) | FD |
| Ativar, desativar, mover para OU por caminho, adicionar e remover de grupo, "copiar grupos e OU de outro usuário" | Operação pedida no SIGPAT, aprovada e **executada pelo conector** (15.4) | FD, opcional |
| Redefinir senha | Idem, com a senha cifrada só para o conector (15.4) | FD, opcional |
| Sincronização Google Workspace → AD (backup, simulação, aplicação em piloto, revisão) | Conciliação de cadastro: planilha, RH ou Google → AD, com as mesmas quatro fases | FD, opcional |
| Login SSO pelo Windows (Kerberos) | Fica na F4-12 (login pelo AD e SAML/OIDC) | F4 |

### 15.2 O conector de diretório

O AD Manager fala direto com o controlador de domínio pela rede interna. O SIGPAT está na nuvem e
**nunca abre conexão para dentro do cliente**. A ponte é o **Conector de Diretório SIGPAT**, um
serviço pequeno numa máquina do domínio:

```mermaid
flowchart LR
    subgraph C["Rede do cliente"]
        DC["Controlador de domínio"] -- "LDAPS 636 · só leitura" --> K["Conector de Diretório<br/><small>serviço Windows · conta gMSA</small>"]
    end
    subgraph S["SIGPAT (nuvem)"]
        I["Entrada do diretório<br/><small>token por conector</small>"] --> E["Espelho do diretório"]
        E --> R["Conciliação<br/><small>bem × domínio × agente</small>"]
        O["Fila de operações<br/><small>aprovadas</small>"]
    end
    K -- "HTTPS de saída: mudanças" --> I
    O -. "busca e executa (opcional)" .-> K
```

- **Base:** o `ldap_client.py` e as regras do AD Manager, sem o Flask, empacotados como serviço
  Windows. A pontuação, os relatórios e as telas são reescritos no SIGPAT (TypeScript) sobre o
  espelho no banco — mais rápido que consultar o LDAP a cada tela, que é o que o AD Manager faz
  hoje (com cache de 5 minutos).
- **Credencial:** conta de serviço gerenciada do AD (gMSA), sem senha em arquivo; na falta dela,
  conta comum só de leitura, com a senha no cofre do Windows. Escrita só com uma segunda conta,
  delegada por OU, e só se a organização ligar.
- **Sincronização:** leitura completa uma vez por dia (pega o que foi apagado) e incremental por
  `uSNChanged` a cada 15 minutos, sempre no mesmo controlador. Objeto que some do AD é marcado como
  removido no espelho, nunca apagado.
- **Atributos mínimos:** só o que o catálogo usa. O conector **nunca lê** a senha local do LAPS nem a
  chave de recuperação do BitLocker; se a máquina está cifrada, quem diz é o Agente SIGPAT.
- **Dependências:** `ldap3` é **LGPLv3** — vai sem modificação, como pacote separado dentro do
  instalador, com o aviso de licença (a LGPL permite assim). `pyspnego` (MIT), `winkerberos`
  (Apache 2.0) e `pywin32` (PSF) sem restrição.

### 15.3 Conciliação: bem × computador do domínio × Agente SIGPAT

É aqui que o diretório completa o inventário. Cada computador do AD é casado com o bem
(nome e DNS da máquina contra o hostname da ficha) e com o Agente SIGPAT da FP (que traz a série).
O casamento segue a regra da casa: série → MAC → hostname → fila de revisão; nada vira bem sem
decisão humana.

| Situação | O que significa | O que o SIGPAT faz |
| --- | --- | --- |
| No domínio, sem bem | Computador sem patrimônio (comprado por fora, doado, emprestado, pessoal) | Fila de revisão: cadastrar como bem ou justificar |
| Bem de TI ativo, fora do domínio | Máquina não ingressada, ou bem que já devia ter baixa | Divergência na ficha do bem |
| No domínio, sem logon há mais de 90 dias | Máquina fantasma: guardada, quebrada ou sumida | Pede conferência física (ou o RFID diz onde está, F2) e sugere desativar a conta |
| Conta do computador desativada, bem em uso | AD e patrimônio desencontrados | Divergência na ficha do bem |
| OU do computador ≠ unidade do bem | Bem lotado num setor e usado em outro | Divergência de lotação, pelo de-para OU ↔ unidade |
| SO sem suporte (XP, 7, 8, 2008…) | Risco de segurança | Lista para substituição; evidência CIS 2.2 |
| Conta de pessoa desativada com bens sob responsabilidade | Servidor exonerado, aposentado ou transferido que não devolveu o equipamento | **Alerta de devolução pendente** para o patrimônio, com o termo de responsabilidade |
| Responsável pelo bem sem conta no domínio | Cadastro de pessoas desatualizado | Divergência no cadastro de pessoas |

A conta é casada com a pessoa por **matrícula** (`employeeID`) → e-mail institucional → nome
completo único — a mesma ordem de confiança da sincronização Google → AD. O alerta de devolução
pendente é o recurso mais forte para o setor público: no órgão, a exoneração chega ao AD antes de
chegar ao patrimônio.

### 15.4 Operações no diretório (opcional, desligado por padrão)

O AD não tem desfazer. Por isso a escrita só existe se a organização ligar, e nunca sai direto do
SIGPAT para o controlador:

1. Quem pede registra a operação no SIGPAT (ativar, desativar, mover para OU, entrar ou sair de
   grupo, "copiar grupos e OU de outro usuário" para um servidor novo, redefinir senha).
2. Outra pessoa aprova (operação em conta privilegiada exige duas aprovações).
3. O conector busca a fila, guarda o valor de antes, executa e devolve o resultado.
4. Tudo vai para a trilha: quem pediu, quem aprovou, o antes e o depois.

**Senha:** a nova senha é cifrada no navegador com a chave pública do conector, nunca é gravada
nem lida pelo SIGPAT, e a conta fica obrigada a trocar no próximo logon.

**Conciliação de cadastro** (a sincronização Google → AD generalizada): as quatro fases do AD
Manager viram um assistente — cópia de segurança dos atributos de todos, simulação com a planilha
do que muda, aplicação primeiro num setor-piloto e depois em lotes separados por risco (preencher
vazio antes de substituir), e revisão humana dos casos ambíguos. As sete regras de decisão viram
configuração da organização.

### 15.5 Dados

| Tabela | O que guarda | Tipo |
| --- | --- | --- |
| `dir_connectors` | Conector: domínio, versão, token, controlador usado, última sincronização | Domínio, auditada |
| `dir_ous` | Árvore de OUs e o de-para com unidade e setor | Domínio, auditada |
| `dir_computers` | Computador do domínio: nome, DNS, SO, versão, criado, último logon, OU, desativado, bem casado | Domínio, auditada |
| `dir_accounts` | Conta de pessoa: login, nome, e-mail, matrícula, setor, cargo, ativo, último logon, OU, pessoa casada | Domínio, auditada |
| `dir_groups` / `dir_memberships` | Grupos e quem é membro | Domínio, auditada |
| `dir_changes` | Cada mudança vista no AD (entrou, saiu, mudou de OU, desativou) | Somente inclusão |
| `dir_operations` | Operação pedida, aprovações, valor de antes, resultado | Somente inclusão |
| `dir_findings` | Achados de saúde do diretório por varredura, com pontuação | Somente inclusão |

### 15.6 O que o AD Manager já aprendeu (e o SIGPAT não pode esquecer)

- **Paginação:** sem iterar o cookie de resultados paginados (OID `1.2.840.113556.1.4.319`), o AD
  devolve os primeiros 1.000 objetos e **o resto some sem erro**. Teste obrigatório com mais de
  1.000 objetos.
- **`lastLogonTimestamp` atrasa até 14 dias** (é replicado de propósito com folga). "Inativo" nunca
  com menos de 30 dias; o envelhecimento começa em 30.
- **Datas em dois formatos:** `whenCreated` é texto (GeneralizedTime); `lastLogonTimestamp` e
  `pwdLastSet` são números do Windows (100 ns desde 1601). Filtro com o formato errado volta vazio.
- **Filtro de grupo:** o filtro por bit de `groupType` não funcionou em todo controlador; a
  igualdade simples funcionou.
- **`employeeID` guarda a matrícula, não o CPF.** Nunca sobrescrever, nunca exibir como CPF.
- **Caixa funcional de setor** cadastrada com o CPF de quem administra não é a pessoa: casar por
  ela ligaria um setor a uma pessoa.
- **Homônimo** só casa se houver exatamente uma conta ativa com aquele nome.

### 15.7 LGPD e segurança

As contas do AD são dados pessoais de servidores e empregados. O espelho guarda só os atributos do
catálogo; o registro no inventário de dados traz finalidade (gestão de ativos e segurança da
informação) e retenção. As telas de conta respeitam a abrangência: o patrimônio de uma secretaria
não vê as contas de outra. O conector é ativo crítico: token próprio, revogável, e só faz conexão
de saída.

**Portão FD:** um laboratório de domínio com mais de 1.000 objetos sincronizado por 14 dias sem
diferença contra uma exportação direta do AD; todos os computadores do domínio de teste casados ou
na fila de revisão; o alerta de devolução pendente provado; nenhuma escrita no AD sem aprovação
registrada; registro no inventário de dados aprovado pelo DPO.

## 16. Embarcações e fiscalização em campo (F7, frente paralela desde 09/12/2026)

**Decisão (09/12/2026):** barcos e fiscais ambientais entram no SIGPAT como **terceira frente
paralela (F7)**. Ela nasceu no material do investidor como fase futura e foi antecipada a pedido da
direção. Abre um cliente novo — secretarias municipais e estaduais de meio ambiente e órgãos de
fiscalização ambiental — e reaproveita o que já existe: a frota, o app de campo e, quando chegarem,
o RFID (F2) e o portão da frota (F3).

**A F7 começa pelo estudo, não pelo código.** As três frentes têm hoje uma pessoa. A F7-01 (estudo e
modelo de dados) não disputa tempo de código com a FP e a FD; o código da F7 só começa depois do
estudo revisado e com as perguntas da seção 12 respondidas.

São duas partes, que andam juntas mas não dependem uma da outra:

1. **Embarcação** — o barco é bem patrimonial e é frota, como o veículo.
2. **Fiscalização em campo** — a missão, a equipe, a segurança do fiscal e o auto de infração.

### 16.1 Embarcação: o barco é bem e é frota

O barco **não ganha tabela própria**: é um registro de `vehicles`, com o que só embarcação tem.

| O que muda | Carro (hoje) | Embarcação (F7) |
| --- | --- | --- |
| Identificação | Placa, Renavam, chassi | Número de inscrição na Marinha (coluna própria; a placa fica vazia); casco e motor (série) |
| Medidor | Hodômetro em km (`odometer`) | Horímetro em horas, com uma casa decimal |
| Manutenção | Próxima troca por km ou data | Próxima revisão por horas de motor ou data |
| Condutor | CNH com categoria (`cnhCategoriaExigida`) | Habilitação náutica com categoria e validade; vencida barra a saída |
| Documentos | CRLV, licenciamento (`vehicleDocs`) | Título de inscrição, seguro obrigatório da embarcação, vistorias — tipos cadastráveis em `vehicle_doc_type` |
| Saída e retorno | Viagem (`vehicleTrips`), portão da garagem (F3) | A mesma viagem, ligada à missão; portal RFID no píer ou na rampa (depende da F2/F3) |
| Posição | Rastreador já contratado, por integração (seção 4) | O mesmo, com satélite onde não há celular (16.4) |

As categorias de habilitação, os documentos obrigatórios e quem precisa de qual habilitação para
conduzir embarcação de órgão público foram levantados na F7-01: ver
[`docs/19`, seção 1](19-campo-embarcacoes-fiscalizacao.md#1-embarcação-o-que-a-marinha-exige). O SIGPAT
não decide qual habilitação vale: a organização diz quais tipos cada embarcação aceita.

### 16.2 Missão de fiscalização

A missão é a unidade de trabalho em campo: **quem** (equipe e chefe), **onde** (área de patrulha
desenhada no mapa), **quando** (início e fim previstos), **com quê** (embarcações e veículos, cada um
com a sua viagem) e **o contato combinado** (de quanto em quanto tempo a equipe dá sinal).

```mermaid
flowchart LR
    A["Missão aberta<br/><small>equipe, área, contato combinado</small>"] --> B["Fiscal liga a posição<br/><small>no app ou no rastreador</small>"]
    B --> C{"Contato no prazo?"}
    C -->|sim| B
    C -->|"não, passou a tolerância"| D["Alerta à coordenação<br/><small>última posição conhecida</small>"]
    B --> E["Botão de pânico"] --> F["Alerta crítico imediato"]
    B --> G["Auto de infração<br/><small>local, hora, fotos</small>"]
    B --> H["Missão encerrada<br/><small>posição desligada</small>"]
```

| Alerta | Quando dispara | Ponto de partida |
| --- | --- | --- |
| Contato não feito | Passou o intervalo combinado mais a tolerância sem posição nem contato manual | Intervalo de 30 min, tolerância de 10 min |
| Pânico | O fiscal aperta o botão no app ou no comunicador por satélite | Imediato, crítico |
| Fora da área | A posição sai da área de patrulha da missão | Depois de 2 posições seguidas fora |
| Missão vencida | Passou o fim previsto e a missão continua aberta | 30 min depois do fim previsto |
| Saída sem missão | Embarcação passa no portal do píer sem viagem ligada a missão | Imediato, como no portão da frota (F3) |

Os valores são cadastráveis por organização e calibrados no piloto. O alerta reaproveita a tabela
`alarms` da F2; se a F7 chegar antes, ela cria `alarms` no formato da seção 7 e a F2 a reaproveita.

### 16.3 Auto de infração no app

O auto de infração é lavrado no celular, em campo, mesmo sem sinal: tipo de infração (lista
cadastrável, com o enquadramento legal que a organização usa), autuado, descrição, **posição e hora
gravadas pelo aparelho**, fotos e assinaturas. Ao enviar, o SIGPAT calcula o resumo criptográfico
(hash) do auto e de cada foto; o número do auto e o hash vão no documento impresso, e qualquer pessoa
pode conferir que nada mudou depois.

- **O auto não se edita:** correção é uma **retificação**, um registro novo que aponta para o
  original. Os dois ficam na trilha.
- **Hora e posição do aparelho** são guardadas junto com a hora em que o SIGPAT recebeu; a
  diferença grande entre as duas (relógio do celular errado) é sinalizada.
- O SIGPAT registra e prova o auto; **o processo administrativo** (defesa, julgamento, multa) fica
  fora da F7. O enquadramento legal (Lei 9.605/98, Decreto 6.514/08 e normas locais) é configuração
  da organização, conferida pelo jurídico dela.

### 16.4 Posição do fiscal e da embarcação: como chega

| Fonte | Quando serve | Limite |
| --- | --- | --- |
| Celular do fiscal (app de campo) | Área com sinal de celular | **Uma página web não envia posição com a tela apagada ou em segundo plano.** O app de campo de hoje é PWA (`/ativos/campo`): para a F7 é preciso um app nativo (por exemplo, o Capacitor, licença MIT, empacotando o mesmo código) — decisão na F7-01 |
| Rastreador da embarcação | Barco e veículo da frota | Integração com o fornecedor que o órgão contratar; o SIGPAT não fabrica rastreador |
| Comunicador por satélite (com SOS) | Rio, represa e mata sem celular | Custo mensal por aparelho, pago pelo órgão; integração por fornecedor |
| Gravação local | Sem sinal e sem satélite | A rota chega depois, quando o sinal volta; não serve para alerta em tempo real |

A entrada é uma rota nova, `POST /api/v1/field/positions`, com token por aparelho ou por
fornecedor — o mesmo módulo de token de coletor da FP-02 e da FD-02. O que vier do app nativo e do
rastreador é guardado igual; o que muda é a fonte.

**O mapa** usa o MapLibre GL (licença BSD de 3 cláusulas, sem modificação). A base cartográfica
precisa de um provedor: o servidor público de mapas do OpenStreetMap **não pode** ser usado para
volume de produção (política de uso). Provedores comparados e recomendação em
[`docs/19`, seção 5](19-campo-embarcacoes-fiscalizacao.md#5-mapa-e-base-cartográfica).

### 16.5 Dados

| Tabela | O que guarda | Tipo |
| --- | --- | --- |
| `vehicles` (já existe — **estender**) | Tipo de medidor (km ou horas), horímetro, categoria de habilitação náutica exigida | Domínio, auditada |
| `people` (já existe — **estender**) | Habilitação náutica: número, categoria, validade | Domínio, auditada |
| `vehicle_trips` (já existe — **estender**) | Missão da viagem; horímetro de saída e de retorno | Domínio, auditada |
| `field_missions` | Missão: tipo (lista cadastrável), unidade, área (polígono), início e fim previstos, intervalo de contato, tolerância, situação, coordenação | Domínio, auditada |
| `field_mission_members` | Quem está na missão, papel (chefe da equipe), aparelho usado | Domínio, auditada |
| `field_devices` | Celular, rastreador ou comunicador: tipo, fornecedor, identificador, token, último contato | Domínio, auditada |
| `field_positions` | Posição: missão, pessoa ou embarcação, latitude, longitude, precisão, hora do aparelho, hora recebida, fonte | Somente inclusão, guardada para sempre e auditada |
| `field_checkins` | Contato manual, automático ou pânico | Somente inclusão |
| `environmental_infractions` | Auto de infração: número, missão, tipo, autuado, descrição, posição, hora do aparelho e recebida, hash, retificação de | Somente inclusão |
| `environmental_infraction_photos` | Foto do auto: arquivo, hash, hora e posição da foto | Somente inclusão |

As posições **só são aceitas com missão aberta** e com o fiscal na equipe da missão: fora disso, a
API recusa. A regra fica no banco e no teste, não só na tela.

**Detalhe das colunas, índices e PostGIS:** [`docs/19`, seção 6](19-campo-embarcacoes-fiscalizacao.md#6-modelo-de-dados).
Mudanças em relação a esta tabela: `field_devices` fica sem "último contato" (geraria uma linha de
auditoria por posição); entra `environmental_measures` (termos de apreensão, embargo etc.); a regra
da missão vale para o **momento da captura**, então a posição gravada sem sinal e enviada depois do
fim da missão é aceita.

### 16.6 LGPD: rastrear a missão, não a pessoa

A posição do fiscal é dado pessoal de servidor no trabalho, e às vezes revela onde ele está fora do
prédio por horas. Por isso:

- **Só durante a missão.** O fiscal liga e desliga no app; missão encerrada, posição desligada. Não
  existe posição fora de missão, nem "onde está fulano agora" fora da coordenação.
- **Finalidade escrita:** segurança da equipe e prova da fiscalização. Nenhum painel de
  produtividade por pessoa (quilômetros andados, tempo parado) — o painel é da missão.
- **Quem vê:** só a coordenação da fiscalização da organização, pela abrangência.
- **Guarda:** as rotas ficam guardadas para sempre e vão para a auditoria, num banco separado do
  principal (decisão de 09/12/2026; `docs/19`, seção 7.2). A base legal fica no RIPD.
- **Antes de ligar:** relatório de impacto (RIPD), política de uso aprovada pelo encarregado de dados
  e ciência dos servidores — na mesma linha da FP (seção 14.3).

A regra "sem tela de localização de pessoas" da seção 11 continua valendo **no prédio**. Em campo,
a exceção é a desta seção, com esses limites.

**Portão F7:** na homologação, uma organização de teste com 2 embarcações e 2 equipes simuladas
por 14 dias; contato não feito alarmado em até 2 min depois da tolerância; pânico alarmado em até
30 s com sinal; um teste prova que posição fora de missão é recusada; auto de infração com hash
conferível e retificação sem perder o original; app nativo enviando posição com a tela apagada;
RIPD aprovado pelo DPO.

## 17. Rede: o NetAdminDesk no SIGPAT (FR, frente paralela desde 10/12/2026)

**Pedido (10/12/2026):** "na parte de controle da TI, tudo o que o NetAdminDesk tem". O
[NetAdminDesk](https://github.com/uproxe/NetAdminDesk) (v1.6.0, TypeScript, um autor, criado em
17/11/2026) é o posto de trabalho do administrador de rede, um aplicativo de desktop (Electron) que
funciona sem internet e sem telemetria. Ele reúne:

- terminal SSH, Telnet e porta serial (COM);
- monitoramento com mapa;
- cofre de senhas;
- guia de consulta de comandos;
- diagnósticos, roteiros, backups de configuração e SFTP.

**Licença MIT: o código pode entrar**, com o aviso de copyright mantido. É o contrário do GLPI e
do Zabbix: aqui se aproveita o código, não só a ideia. O crédito fica no `LICENSE` do app e na tela
de licenças de terceiros do SIGPAT; o nome do projeto não precisa aparecer nas telas.

**Decisões do usuário (10/12/2026):**

1. **Terminal num app de desktop, "SIGPAT Rede"**, derivado do NetAdminDesk e em português. Ele
   entra no SIGPAT para buscar a lista de equipamentos e devolve os backups, os diagnósticos e o
   registro de comandos. **A nuvem não guarda acesso às redes dos clientes.** Com o SIGPAT abrindo
   SSH nos switches, uma invasão dele seria uma invasão de todas as redes atendidas.
2. **Cofre de senhas no computador de cada técnico**, cifrado, como no NetAdminDesk. O SIGPAT guarda
   só onde está a credencial, quem responde por ela e quando deve ser trocada, nunca a senha.
3. **Guia de consulta adaptado ao Brasil.**
   - Linux, bancos de dados e redes são traduzidos.
   - As plataformas russas (UserGate, OSNOVO) saem; entram as comuns no setor público daqui:
     Cisco, HPE Aruba, Huawei, Intelbras, TP-Link, MikroTik, Fortinet e pfSense.
   - Todo comando nasce "Requer conferência" até alguém testá-lo no equipamento.

### 17.1 Catálogo: o NetAdminDesk → o SIGPAT

| O que o NetAdminDesk faz | Onde fica | Como | Tarefa |
| --- | --- | --- | --- |
| Lista de dispositivos com grupos, host intermediário (jump host), impressão digital da chave do host | SIGPAT | **Perfil de rede do bem**: plataforma, IP de gerência, protocolo e porta, host intermediário, impressão digital (pública) e o *ponteiro* da credencial. O equipamento de rede já é bem; não nasce cadastro paralelo | FR-02 |
| Importar dispositivos (CSV, TXT, JSON, `~/.ssh/config`, `.nadevices`) | SIGPAT | Importação para o perfil de rede, com prévia e sem duplicar (casa pelo IP de gerência e pelo patrimônio) | FR-02 |
| Calculadora de sub-rede IPv4 e conversor de MAC | SIGPAT | Porte direto de `netcalc.ts` e `mac.ts`, com os testes | FR-03 |
| Guia de consulta (1.249 entradas) com origem visível e "Requer conferência" | SIGPAT | Biblioteca compartilhada pela organização: comando, plataforma, risco, origem (do sistema, importado, da equipe, conferido) | FR-04, FR-05 |
| Busca Ctrl+K com radical das palavras, apelidos e erro de digitação | SIGPAT e app | Busca do SIGPAT em português (radical, apelidos: "postgres" → PostgreSQL), no lugar do radical russo | FR-04 |
| 67 guias de aprendizado e 162 roteiros (100 de switch, 52 de Linux) | SIGPAT | No Manual de TI, por plataforma brasileira; o app lê do SIGPAT e guarda cópia para usar sem internet | FR-06 |
| Sessões SSH, Telnet e COM com abas, tela dividida em até 4 e "enviar para todas" com faixa vermelha | App | Base do NetAdminDesk (xterm.js, `ssh2`, Web Serial) | FR-08 |
| Chave do host conferida por SHA256 e bloqueio se mudar; algoritmo antigo só por equipamento; somente leitura | App | Mantido como está; a impressão digital também vai para o perfil de rede, e uma troca vira alerta no SIGPAT | FR-08 |
| Cofre de senhas (AES-256-GCM, scrypt, bloqueio automático, limpar a área de transferência em 20 s, gerador, "fracas" e "repetidas") | App | Mantido local. Importa KeePass, KeePassXC, Bitwarden, Chrome, Edge, Firefox e LastPass. O SIGPAT recebe só o ponteiro e a data da última troca | FR-09 |
| Executar do guia: modelos `{{VLAN}}`, `{{INTERFACE}}`, compatibilidade de plataforma, nível de risco, confirmação | App | Com registro no SIGPAT: quem, em qual bem, qual comando, risco e código de saída. A **saída** não sobe por padrão (pode ter segredo) | FR-10 |
| Avaliação de risco do comando (`risk.ts`, inclusive SQL) | App e SIGPAT | Porte direto; o SIGPAT mostra o risco no guia e no registro | FR-10 |
| Backup da configuração do switch e comparação (diff) | App → SIGPAT | Coleta no app; linhas de segredo (`password`, `secret`, `community`, `key`) **mascaradas antes de sair do computador**; histórico e diff na ficha do bem | FR-11 |
| Diagnósticos: 31 de switch, 40 de Linux e 13 de banco de dados, só leitura, sem sudo, comparados com a execução anterior | App → SIGPAT | Os resultados vão para a ficha do bem, com a comparação | FR-12 |
| Achar e rastrear um MAC (tabela MAC, ARP, CDP e LLDP) | App → SIGPAT | O resultado liga o MAC ao bem e à porta do switch, e a porta à sala | FR-13 |
| SFTP, túneis SSH, gerar chave ed25519 e instalar no servidor | App | Base do NetAdminDesk | FR-14 |
| Ping, traceroute e teste de porta "a partir deste computador" | App | Base do NetAdminDesk | FR-08 |
| Monitoramento: ping, SNMP v1 e v2c, porta TCP, "fora do ar" depois de N falhas, traps, tabela de portas, mapa com planta, e-mail em lote | SIGPAT (F6) | **Acelera a F6.** O SNMP sem dependência (`snmp.ts`), o receptor de traps e as regras de falha entram no coletor do gateway do prédio. Onde não há gateway, **o próprio app coleta** em segundo plano e envia. O mapa vira a planta da F6-07 | FR-15 |
| Simples × completo, menu ajustável, Ctrl+K com ações | App | Base do NetAdminDesk | FR-08 |
| Exportar tudo cifrado e copiar entre Windows, macOS e Linux | App | Mantido para o cofre e as preferências; os equipamentos já estão no SIGPAT | FR-09 |
| Instaladores para Windows, macOS e Linux, com soma SHA-256 | App | Os mesmos alvos, **assinados** (os do NetAdminDesk não são) | FR-16 |
| App Android: lista de conexões e terminal SSH | App móvel | Por último | FR-17 |

**Fica de fora:**

- o conteúdo de UserGate e OSNOVO;
- o instalador opcional do navegador NetLoom;
- o radical de palavras em russo.

### 17.2 Onde vai além do NetAdminDesk

- **O equipamento tem contexto.** O switch da sala 204 tem patrimônio, garantia, contrato e
  responsável; o backup e o diagnóstico ficam na ficha dele, ao lado da manutenção.
- **Equipe, não um computador só.** O guia, os roteiros e os backups são da organização, não se
  perdem quando o técnico troca de máquina, e respeitam a área de cada um (PERF): o técnico do
  prédio A não vê os equipamentos do prédio B.
- **Rastro.** Todo comando que altera configuração fica registrado no SIGPAT, com o risco que o app
  calculou. Roteiro de mudança em vários equipamentos de uma vez continua proibido por padrão, e
  liberá-lo pede aprovação no SIGPAT.
- **Credencial com dono e prazo**, sem a senha: o SIGPAT avisa quando a do roteador do prédio C
  passou de 180 dias sem troca.

### 17.3 Arquitetura

```mermaid
flowchart LR
    subgraph T["Computador do técnico"]
        direction TB
        A["SIGPAT Rede<br/><small>terminal, cofre local,<br/>diagnóstico, backup</small>"]
    end
    subgraph C["Rede do cliente"]
        direction TB
        SW["Switches, firewalls,<br/>servidores"]
        GW["Gateway do prédio<br/><small>monitoramento (F6)</small>"]
    end
    subgraph S["SIGPAT (nuvem)"]
        direction TB
        API["API do app<br/><small>token por instalação,<br/>revogável</small>"]
        B["Bem + perfil de rede<br/><small>backups, diagnósticos,<br/>registro de comandos</small>"]
        G["Guia, roteiros,<br/>guias de aprendizado"]
    end
    A -- "SSH, Telnet, COM" --> SW
    GW -- "ping, SNMP, traps" --> SW
    A -- "HTTPS (sai do computador)" --> API
    GW -- "HTTPS" --> API
    API --> B
    G --> A
```

- O app **só sai** para o SIGPAT por HTTPS, e o SIGPAT **nunca entra** na rede do cliente.
- O login no app é o do SIGPAT, com o 2º fator. Cada instalação recebe um token próprio, revogável na
  tela do usuário, e só enxerga os equipamentos da área da pessoa.
- Permissões novas: `network:view` (perfil de rede, guia, backups), `network:execute` (registrar
  comando e diagnóstico pelo app) e `network:manage` (perfis, liberar roteiro em lote). O modelo
  Equipe de TI recebe todas.

### 17.4 Dados

| Tabela | O que guarda |
| --- | --- |
| `net_profiles` | Perfil de rede do bem: plataforma, IP de gerência, protocolo e porta, host intermediário, impressão digital da chave, ponteiro da credencial (nome no cofre e responsável) e data da última troca |
| `net_installations` | Instalações do app: usuário, nome da máquina, versão, token (hash), última conexão, revogada em |
| `net_commands` (só acréscimo) | Comando executado: bem, usuário, instalação, texto, risco, origem (guia, roteiro, digitado), código de saída, quando |
| `net_config_backups` (só acréscimo) | Configuração com os segredos mascarados, hash, tamanho, quando; o diff é calculado na tela |
| `net_diagnostics` (só acréscimo) | Execução de diagnóstico: perfil, achados, comparação com a anterior |
| `kb_commands`, `kb_guides`, `kb_scenarios` | Guia de consulta, guias de aprendizado e roteiros: plataforma, risco, origem, situação ("requer conferência" / "conferido por … em …") |

Seguem a regra da casa: nada se apaga, tudo passa pela trilha de auditoria. As três tabelas de
acréscimo entram em `APPEND_ONLY_TABLES`.

### 17.5 Riscos

| Risco | Medida |
| --- | --- |
| Configuração de switch leva segredo (hash de senha, community SNMP, chave) | Mascarar no app, antes de enviar; teste com configurações reais de cada plataforma; a original fica só no computador |
| Comando "requer conferência" derruba um equipamento | Risco calculado e confirmação no app; modo somente leitura; lote proibido por padrão; o guia mostra a origem e quem conferiu |
| App sem assinatura: SmartScreen e Gatekeeper assustam o cliente | Certificado de assinatura de código (o A1 da ICP-Brasil não serve para isso) antes da primeira entrega; enquanto isso, só uso interno |
| Projeto de um autor só, com três semanas de vida | É um fork: o código vem para o nosso repositório, revisado e com testes; atualizações de lá entram por escolha, não automaticamente |
| Tradução de 1.249 entradas, 67 guias e 162 roteiros | Começa por Linux e SQL (independem de fabricante); redes por plataforma, uma por vez; tudo nasce "requer conferência" |
| Token do app roubado de um notebook | Token por instalação, revogável, só com a área da pessoa; o token não dá acesso à rede do cliente, porque as senhas não estão no SIGPAT |

## Fontes

- [GLPI — página de recursos (lista de módulos)](https://www.glpi-project.org/en/features/)
- [GLPI — repositório e licença GPLv3](https://github.com/glpi-project/glpi)
- [GLPI — versões e notas da 12.0.0 (12.0.3 de 02/12/2026)](https://github.com/glpi-project/glpi/releases)
- [Agente do GLPI — repositório e licença GPLv2+](https://github.com/glpi-project/glpi-agent)
- [Agente do GLPI — documentação das tarefas](https://glpi-agent.readthedocs.io/en/latest/)
- [Formato de inventário — licença MIT](https://github.com/glpi-project/inventory_format)
- [CIS Controls — Implementation Group 1 (56 salvaguardas)](https://www.cisecurity.org/controls/implementation-groups/ig1)
- [CIS Controls v8.1 — função Governar](https://www.cisecurity.org/controls/v8-1)
- [RAIN Alliance — faixas de frequência no mundo](https://therainalliance.org/radio-regulations-advisory-council/)
- [Zabbix — licença (AGPLv3 desde a 7.0; até a 6.4, GPLv2)](https://www.zabbix.com/license)
- [Zabbix — anúncio da mudança para AGPLv3](https://blog.zabbix.com/striking-the-right-balance-zabbix-7-0-to-be-released-under-agplv3-license/)
- [windows_exporter — repositório e licença MIT](https://github.com/prometheus-community/windows_exporter)
- [node_exporter — repositório (licença Apache 2.0)](https://github.com/prometheus/node_exporter)
- [osquery — repositório (licença dupla Apache 2.0 ou GPLv2)](https://github.com/osquery/osquery)
- [Microsoft — evento 6416, dispositivo externo reconhecido](https://learn.microsoft.com/en-us/windows/security/threat-protection/auditing/event-6416)
- [Microsoft — auditoria de atividade PnP](https://learn.microsoft.com/fr-fr/windows/security/threat-protection/auditing/audit-pnp-activity)
- AD Manager — repositório privado `lideratecnologiaegestao/ADManager` (código da Lidera; `ldap_client.py`, `inventario_service.py`, `seguranca_service.py`, `sincronizacao-google-ad/`)
- [ldap3 — licença LGPLv3 (PyPI)](https://pypi.org/project/ldap3/)
- [RFC 2696 — resultados paginados no LDAP (controle 1.2.840.113556.1.4.319)](https://www.rfc-editor.org/rfc/rfc2696)
- [MapLibre GL JS — repositório (licença BSD de 3 cláusulas)](https://github.com/maplibre/maplibre-gl-js)
- [Capacitor — repositório (licença MIT)](https://github.com/ionic-team/capacitor)
- [OpenStreetMap — política de uso do servidor de mapas](https://operations.osmfoundation.org/policies/tiles/)
- [MDN — API de geolocalização](https://developer.mozilla.org/en-US/docs/Web/API/Geolocation_API)
- [Microsoft — `msDS-LogonTimeSyncInterval`, a folga do `lastLogonTimestamp` (padrão 14 dias)](https://learn.microsoft.com/en-us/windows/win32/adschema/a-msds-logontimesyncinterval)
- [Microsoft — contas de serviço gerenciadas de grupo (gMSA)](https://learn.microsoft.com/en-us/windows-server/identity/ad-ds/manage/group-managed-service-accounts/group-managed-service-accounts/group-managed-service-accounts-overview)

**Não conferidos nesta versão:** os canais RFID permitidos pela Anatel, o LLRP como padrão GS1 (as
páginas oficiais recusaram o acesso) e os títulos de cada salvaguarda na planilha oficial do CIS
v8.1. As referências à Lei 4.320/64, às NBC TSP, ao MCASP e à Lei 14.133/21 vêm do conhecimento do
setor e devem ser revistas pela contabilidade antes da proposta. Da F7 (seção 16): a Lei 9.605/98, o
Decreto 6.514/08 e a LGPD (o site do Planalto não respondeu na conferência), as normas da Marinha
(NORMAM) sobre inscrição de embarcação e habilitação náutica, e o comportamento da geolocalização
em segundo plano em cada sistema do celular — tudo isso é conferido na F7-01.
- [NetAdminDesk — repositório e licença MIT (v1.6.0)](https://github.com/uproxe/NetAdminDesk)
- [ssh2 — cliente SSH para Node.js (licença MIT)](https://github.com/mscdex/ssh2)
- [xterm.js — terminal no navegador (licença MIT)](https://github.com/xtermjs/xterm.js)
