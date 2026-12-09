# 19 — Campo: embarcações e fiscalização ambiental (F7-01)

> Estudo e modelo de dados da frente paralela F7. Plano em [`docs/16`, seção 16](16-plano-rfid-ti-frota.md#16-embarcações-e-fiscalização-em-campo-f7-frente-paralela-desde-09122026);
> tarefas em [`ANDAMENTO.md`](../ANDAMENTO.md). Pesquisa feita em 09/12/2026. Neste documento,
> **CONFERIDO** quer dizer que o texto foi lido na fonte. **NÃO CONFERIDO** quer dizer que veio só
> de trecho de busca, de fonte secundária ou de página que não abriu.

## 0. Resumo e o que precisa de decisão

| Tema | Conclusão | Seção |
| --- | --- | --- |
| Embarcação na Marinha | Voadeira com motor **não é dispensada** de inscrição: recebe TIEM (5 anos). Seguro DPEM anual é obrigatório, sem isenção para órgão público | 1 |
| Quem conduz barco do órgão | Embarcação de órgão público é classe "Serviço Público". O servidor tem curso próprio da Marinha (ETSP/ECSP/EANC); se a CHA de amador basta **não foi conferido** — o sistema guarda os dois e a organização diz qual vale | 1.4 |
| Auto de infração | Campos mínimos do Decreto 6.514 e da IN Ibama 19/2023 mapeados; local, hora e coordenadas não são exigidos no auto, mas vão no relatório e nos termos | 2 |
| Posição em segundo plano | **Página web não envia posição com a tela apagada** (norma do W3C). Caminho: Capacitor + plugin de geolocalização em segundo plano (MIT) e fila em SQLite. O teste em aparelho real **ainda não foi feito** | 3 |
| Satélite | Garmin inReach (plano Professional), ZOLEO e RockFLEET **empurram** posição e SOS ao servidor. SPOT só deixa consultar a cada 2,5 min e os termos no Brasil proíbem rastreamento comercial | 4 |
| Mapa | MapLibre + react-map-gl + terra-draw. Base: OpenFreeMap para começar e recorte PMTiles da região no MinIO para produção e uso sem sinal | 5 |
| Banco | PostGIS 3.6 ativo em HML e produção desde 09/12/2026. Posições em `geometry(Point, 4326)`, particionadas por mês; área da missão em `geometry(MultiPolygon, 4326)`. Esquema revisado no papel do `dba-postgres`: o `geometry` do Drizzle ignora o SRID e o drizzle-kit não enxerga tabela particionada, e o modelo contorna os dois | 6 |

**Decisões que não são do código** (seção 7). Pedem aprovação antes da F7-04:

1. **Bloquear UPDATE** no auto de infração, nas fotos, nas posições e nos contatos. Hoje o "somente
   inclusão" bloqueia só DELETE. Mexe em auditoria e muda o jeito de fazer migração nessas tabelas.
2. **Retenção das posições** × "nada se apaga". Proposta: partição mensal, com descarte da partição
   inteira no prazo que a direção e o DPO definirem. Até lá, nada é descartado.
3. **Numeração do auto sem sinal e na retificação**: talão de números por aparelho; o jurídico diz
   se o número pode ter buracos e se a retificação mantém o número.

## 1. Embarcação: o que a Marinha exige

O site da Marinha (`marinha.mil.br`) recusou todas as consultas automáticas (erro 403). O texto das
normas veio de cópias integrais de 2024 (legisweb, normasbrasil) e das leis no Planalto. **Antes da
F7-02, alguém da organização piloto confirma os pontos marcados com a Capitania da região.**

### 1.1 Numeração das normas

As NORMAM foram renumeradas (NÃO CONFERIDO, só trecho do índice da Diretoria de Portos e Costas):

| Antiga | Atual | Assunto |
| --- | --- | --- |
| NORMAM-01 | NORMAM-201/DPC | Navegação em mar aberto |
| NORMAM-02 | NORMAM-202/DPC (Portaria 196/2025) | Navegação interior |
| NORMAM-03 | NORMAM-211/DPC (Portaria 200, de 27/02/2026) | Esporte e recreio, habilitação de amador |
| NORMAM-13 | NORMAM-101/DPC (Portaria 205/2026) | Aquaviários (profissionais) |
| — | NORMAM-212/DPC (Portaria 201/2026) | Moto aquática e motonauta |

### 1.2 Inscrição

- **Toda embarcação brasileira se inscreve**, menos as da Marinha (Lei 7.652/1988, art. 3º —
  CONFERIDO; NORMAM-202, item 2.1.1 — CONFERIDO).
- **Embarcação miúda** (NORMAM-202, item 2.2.4 — CONFERIDO): até 5 m; ou menos de 8 m, sem cabine
  habitável e, se tiver motor, até 50 HP. A miúda **com motor** faz inscrição simplificada e recebe o
  **TIEM**. Só ficam dispensadas a miúda **sem propulsão** e o flutuante rebocado de até 10 m (itens
  2.1.5 e 2.5.7). **A voadeira com motor de popa da fiscalização precisa de TIEM.**
- **Documento**: TIE ou TIEM, válido por **5 anos**; a renovação é pedida até 30 dias antes do
  vencimento (itens 2.5.3, 2.5.5 e 2.7.1 — CONFERIDO). Durante o processo, a Capitania emite um
  Documento Provisório de Propriedade (item 2.14).
- **Órgão público pede por ofício e não paga a GRU** (NORMAM-201 Mod. 2; NORMAM-202, itens 3.23 e
  3.27 — CONFERIDO). O pedido é na Capitania, Delegacia ou Agência.
- **Identificação**: nome e número de inscrição, pintado no costado (NÃO CONFERIDO). **O formato do
  número não foi encontrado.** Por isso ele fica numa coluna própria (`inscricao_marinha`, seção
  6.1), anulável enquanto a inscrição está em processo.
- **Tribunal Marítimo**: registro só acima de 100 de arqueação bruta. Abaixo disso, basta a inscrição
  (Lei 7.652, art. 3º, parágrafo único — CONFERIDO).

### 1.3 Obrigações periódicas

| Obrigação | Periodicidade | Fonte |
| --- | --- | --- |
| TIE / TIEM | 5 anos | NORMAM-202 — CONFERIDO |
| Seguro **DPEM** | 1 ano; sem ele a Capitania não inscreve nem vistoria; a SUSEP não traz isenção para órgão público | Lei 8.374/1991; SUSEP — CONFERIDO. Data da volta da cobrança (01/07/2024 ou Portaria 197/2026): NÃO CONFERIDO |
| Colete classe III | Um por pessoa a bordo | NORMAM-202, item 4.14.1 — CONFERIDO (versão 2024) |
| Lanterna com pilhas sobressalentes e o TIEM a bordo | Sempre, na miúda | Item 4.4.3 — CONFERIDO; a miúda não precisa de boia (4.15.5) |
| Vistoria de embarcação pequena | — | NÃO CONFERIDO |

**No SIGPAT:** TIE/TIEM e DPEM viram tipos de documento em `vehicle_doc_type` (via `db:tipos`),
com validade, e entram nos alertas de vencimento que a frota já tem. O DPEM vencido **barra a
saída** da embarcação, como o licenciamento do carro.

### 1.4 Quem pode conduzir a embarcação do órgão

| Habilitação | Para quê | Fonte |
| --- | --- | --- |
| Arrais-Amador (CHA) | Navegação interior, sem moto aquática; 18 anos | gov.br, NORMAM-211 cap. 5 — CONFERIDO |
| Mestre-Amador (CHA) | Até 20 milhas da costa | idem |
| Capitão-Amador (CHA) | Sem limite | idem |
| Motonauta (CHA) | Moto aquática | idem |
| **ETSP** (curso da Marinha) | Tripular e conduzir embarcação de **até 8 m** em navegação interior, a serviço de órgão público | Trecho das páginas das Capitanias; CIABA e Agência Pará confirmam a existência — CONFERIDO em parte |
| **ECSP** (curso da Marinha) | Comandar embarcação de órgão público em navegação interior; equivale ao Arrais-Amador | NORMAM-211 cap. 5 — NÃO CONFERIDO (trecho) |
| **EANC** (curso da Marinha) | Navegação costeira; equivale ao Mestre-Amador | idem |
| Aquaviário (fluviário etc.) | Profissional; carreira na NORMAM-101 | Decreto 2.596/1998, art. 1º — CONFERIDO |

- A NORMAM-202 classifica a embarcação de órgão público como **"Serviço Público"** (item 2.16 b, XIV),
  com os mesmos requisitos de construção e segurança das demais (item 2.2.10) — CONFERIDO. Não é
  esporte e recreio.
- A Lei 9.537/1997 (art. 2º, I e II) diz que o amador conduz "em caráter não-profissional" e o
  aquaviário "em caráter profissional"; só exclui as embarcações de guerra (art. 1º, §1º) —
  CONFERIDO.
- A antiga NORMAM-03 dispensava a CHA para o servidor com o curso; a NORMAM-211 atual diz que a
  equivalência "**não exime o condutor de portar a CHA correspondente**" (NÃO CONFERIDO).
- **Se a CHA de Arrais-Amador sozinha basta para o servidor em serviço: NÃO CONFERIDO.** É pergunta
  para a Capitania da região e para as normas locais dela (NPCP).
- Validade da CHA: 10 anos, e 5 anos a partir dos 65 (NÃO CONFERIDO). Conduzir sem habilitação dá
  multa (Decreto 2.596, art. 11 — CONFERIDO).

**Consequência para o modelo:** o SIGPAT **não decide** qual habilitação vale. A organização cadastra
os tipos de habilitação náutica (lista cadastrável) e, em cada embarcação, **quais tipos ela aceita**.
O sistema só confere: a pessoa tem um dos tipos aceitos, dentro da validade? Se não tem, a saída é
barrada e o motivo aparece. A validade vem do documento, digitada; o SIGPAT **não pede a data de
nascimento** só para calcular a regra dos 65 anos (menos dado pessoal).

Área de navegação: interior **Área 1** (abrigada) e **Área 2** (parcialmente abrigada, listada nas
normas de cada Capitania, item 6.6 — CONFERIDO). Fica como campo da embarcação, para o relatório.

## 2. Auto de infração ambiental

Fontes: Lei 9.605/1998, Decreto 6.514/2008, LC 140/2011 (Planalto — CONFERIDO) e IN Ibama 19/2023
(lida em cópia integral; o DOU não abriu).

### 2.1 O que a lei exige

- **Quem lavra**: servidor de órgão do Sisnama designado para a fiscalização, e agentes das
  Capitanias (Lei 9.605, art. 70, §1º).
- **Conteúdo do auto** (Decreto 6.514, art. 97): identificação do autuado; descrição clara e objetiva
  da infração; dispositivos legais e regulamentares; **sem emendas nem rasuras**. A IN 19 acrescenta a
  **sanção cabível** e admite o auto em **formulário eletrônico** (arts. 4º e 84).
- **O auto não exige local, data, hora nem coordenadas.** Eles vão no **relatório de fiscalização**
  (art. 98, parágrafo único: circunstâncias, autoria, fotos, imagens de satélite, vídeos, mapas,
  critérios da multa) e nos **termos**: o termo de embargo exige coordenadas e **poligonal
  georreferenciada** (IN 19, art. 51, §1º); o de depósito, data, hora, nome, matrícula e assinatura do
  servidor e do depositário (art. 42, §1º).
- **Ciência** (Decreto 6.514, art. 96): pessoal ou ao representante; carta com aviso de recebimento;
  edital; eletrônica (§4º, redação do Decreto 12.189/2024). **Recusa**: o agente certifica no auto,
  com **2 testemunhas**, e entrega (§2º). Autos e polígonos de embargo são **públicos** (§§6º e 7º).
- **Medidas** (art. 101): apreensão, embargo, suspensão de venda ou fabricação, suspensão de
  atividades, destruição, demolição — cada uma em **termo próprio, vinculado ao auto** (IN 19, arts.
  6º, XI, 40, §3º e 83). Destruição e demolição: relatório de 2 servidores com fotos (arts. 60 e 61).
- **Correção**: vício sanável é convalidado pela autoridade julgadora (art. 99); vício insanável — o
  fato muda — anula, e outro auto é lavrado (art. 100); erro de enquadramento não anula, a autoridade
  retifica (art. 100, §3º).
- **Prazos** (Lei 9.605, art. 71): 20 dias para defesa, 30 para julgar, 20 para recurso, 5 para pagar.
  O processo administrativo fica **fora da F7** (seção 16.3 do plano).
- **Município e estado**: o Decreto 6.514 regula o processo **federal** (art. 94). Cada ente tem a sua
  norma; a aplicação subsidiária depende da lei local (NÃO CONFERIDO). Pela LC 140 (art. 17), prevalece
  o auto do órgão licenciador.
- **Nenhuma norma lida fala de hash, celular ou assinatura na tela.** O hash do SIGPAT é prova
  técnica de integridade, não requisito legal.

### 2.2 O que é do sistema e o que é da organização

| Do sistema (todo auto tem) | Da organização (cadastrável, conferido pelo jurídico dela) |
| --- | --- |
| Número, agente e matrícula, missão, posição e hora do aparelho e do servidor | Tipos de infração, com o enquadramento legal e a sanção cabível |
| Autuado (pessoa física, jurídica ou não identificado) com documento e endereço | Modelo do documento impresso (brasão, textos) |
| Descrição, fotos com hash, forma e data da ciência | Formas de ciência aceitas (a eletrônica depende de norma local) |
| Recusa: certidão do agente + 2 testemunhas | Quais termos de medida existem e os campos de cada um |
| Termos de medida vinculados ao auto; o de embargo com polígono | Prefixo da numeração |
| Retificação que aponta para o original | — |

## 3. Posição do fiscal com a tela apagada

### 3.1 O que a pesquisa mostrou

- **Página web (PWA) não serve.** A norma de geolocalização do W3C (seção 6.5) diz que posições só são
  entregues a "documentos visíveis e totalmente ativos". O pedido para o Safari enviar posição em
  segundo plano (WebKit, bug 193946) foi fechado pela Apple sem implementação em 04/11/2025. O
  Background Sync só existe no Chrome Android e não lê o GPS.
- **App nativo com Capacitor** (empacota o mesmo código Next/React):
  - `@capacitor/geolocation` (MIT) **não** funciona em segundo plano;
  - `@capacitor-community/background-geolocation` (MIT; v1 para Capacitor 3–8, v2 para Capacitor 9)
    funciona. No Android, a notificação fixa é obrigatória; `useLegacyBridge` evita que pare depois de
    5 min; o envio deve usar o `CapacitorHttp`, porque o HTTP do WebView é estrangulado em segundo
    plano. **Não tem fila própria**;
  - o plugin da Transistorsoft tem fila e é mais completo, mas a licença para versão de produção é paga
    (US$ 399 para 1 app, 599 para 5).
- **Android 14+**: serviço em primeiro plano do tipo `location` com a permissão
  `FOREGROUND_SERVICE_LOCATION`. Iniciado pelo usuário, ele mantém o GPS com a tela apagada. A Google
  Play exige declaração no Console, vídeo de até 30 s e aviso destacado. Sem esse serviço, o Android
  entrega posição "só algumas vezes por hora".
- **iOS**: capacidade *Location updates* (`UIBackgroundModes = location`) e o texto
  `NSLocationAlwaysAndWhenInUseUsageDescription`. Com `CLBackgroundActivitySession` (iOS 17+), a
  permissão "Durante o uso" bastaria (NÃO CONFERIDO). Revisão da App Store: diretrizes 2.5.4, 5.1.5 e
  2.4.2.
- **Fila sem sinal**: `localStorage` tem 5 MiB e lança `QuotaExceededError`; o Safari apaga dados de
  site sem interação depois de 7 dias; o guia do Capacitor chama o `localStorage` de transitório e
  recomenda **SQLite** (`@capacitor-community/sqlite`, MIT). Fotos vão para o sistema de arquivos do
  app (`Directory.Data`), que só some na desinstalação.

> ⚠️ **Defeito já existente, fora do escopo desta tarefa:** o app de campo de hoje
> (`src/app/(app)/ativos/campo/campo-form.tsx`) guarda a foto em base64 no `localStorage` (linha 38)
> e tem um `catch` vazio (linha 146). Duas ou três fotos estouram os 5 MiB, a gravação falha e
> **a fila para sem avisar ninguém**. Vale uma tarefa própria, antes da F7-06.

**Recomendação:** Capacitor + `@capacitor-community/background-geolocation` + SQLite para posições,
contatos e autos; fotos em arquivo; envio pelo `CapacitorHttp`. Revisar a escolha se o teste da 3.2
mostrar buracos que a Transistorsoft resolveria.

### 3.2 Teste em aparelho real (pendente)

Não foi feito: precisa de uma pessoa com um Android e um iPhone andando de verdade. Roteiro:

1. Subir na HML uma rota de teste `/api/ping-posicao` que só grava aparelho, hora do aparelho, hora de
   chegada, posição e bateria.
2. Montar duas versões: a página web e o app Capacitor, as duas enviando a cada **2 min**.
3. Ligar, apagar a tela e guardar o celular no bolso. Andar de verdade (o simulador não vale).
4. Ficar **20 min sem sinal** no meio (modo avião ou área sem cobertura).
5. Anotar a bateria aos 30, 60, 120 e 240 min.
6. Ao fim de **4 h**, medir: entrega (recebidos ÷ 120 esperados), mediana e p95 do intervalo, maior
   buraco, se o trecho sem sinal chegou depois, e % de bateria por hora.
7. Repetir no Android com a otimização de bateria ligada e desligada.
8. Repetir no iPhone com "Durante o uso" e com "Sempre".

Critério do Portão F7: o app nativo entrega pelo menos 95% das posições com a tela apagada, e o
trecho sem sinal chega inteiro quando o sinal volta.

## 4. Rastreadores e comunicadores por satélite

Comparados pela forma de integração e pelo custo, **sem escolher fornecedor** (a escolha é da direção
do órgão). Preços das páginas em 09/12/2026.

| Opção | Rede | Como os dados chegam ao SIGPAT | SOS | Custo |
| --- | --- | --- | --- | --- |
| **Garmin inReach** (Mini 3, Messenger Plus) com plano **Professional** | Iridium | **Empurra** JSON por HTTP POST (IPC Outbound), com token ou OAuth; refaz a entrega em 2, 4 … 128 s; descarta mensagens com mais de 5 dias | Central IERCC; o SIGPAT **também recebe** o evento (código 4 = declarou SOS, 6 = confirmou, 7 = cancelou) | Aparelho US$ 449,99 a 499,99; plano a partir de US$ 19,95/mês (fonte secundária) |
| **ZOLEO** | Iridium | **Empurra** ao servidor da empresa (Private Data Feeds) e Web API; exige autorização da ZOLEO e consentimento do usuário; formato não publicado | Global Rescue; o feed inclui o SOS | Aparelho US$ 149; 17,99 a 34,99 €/mês |
| **RockFLEET** (rastreador de barco) | Iridium SBD, LTE opcional | **Empurra** JSON assinado (JWT); refaz por até 1 semana; alertas de botão, energia e cerca | Sem central de resgate | Linha de US$ 12/mês (a cada 6 h) a 122/mês (a cada 5 min) + US$ 30; aparelho sob cotação |
| SPOT (X, Gen4, Trace) | Globalstar | Consulta periódica de feed, no mínimo a cada 2,5 min, só 7 dias; **o SOS não aparece no feed** | FocusPoint | R$ 74,90 a 214,90/mês + ativação R$ 220 |
| Globalstar SmartOne Solar | Globalstar | O back office da Globalstar manda XML por HTTP(S) | Sem central | US$ 449; bateria de até 10 anos |

- 🔴 **SPOT no Brasil**: os termos de assinante da Globalstar do Brasil restringem o uso a pessoal e
  não comercial (cláusula 8.3), exigem seguro de US$ 1 milhão para uso comercial (8.4) e **proíbem
  rastrear ativos ou pessoas com fim comercial** (8.6). Só com consulta prévia à Globalstar.
- 🔴 **PREPS** (rastreamento obrigatório de barcos de pesca, IN SEAP 20/2006): a empresa homologada que
  **repassar as posições a terceiros é descredenciada** (art. 6º). Os aparelhos do PREPS não servem.
- **Homologação na Anatel** dos aparelhos: NÃO CONFERIDO para nenhum. Antes da compra, o órgão
  confere o certificado no Mosaico da Anatel.
- **Rastreador veicular GSM** (barco perto da margem, carro): ou o aparelho manda ao servidor no
  protocolo dele (GT06, Teltonika Codec 8), recebido pelo Traccar, de código aberto, com 91
  protocolos; ou o SIGPAT lê a plataforma do fornecedor por API. O SIGPAT não fala protocolo de
  rastreador: recebe do Traccar ou do fornecedor.

**Para o SIGPAT:** a F7-11 começa por um fornecedor que **empurra** (Garmin Professional, ZOLEO ou
RockFLEET). Todos chegam na mesma rota `POST /api/v1/field/positions`, com um adaptador por fornecedor
que traduz o formato e o token. O SOS do comunicador vira **alarme de pânico** (F7-07).

## 5. Mapa e base cartográfica

| Peça | Escolha | Licença |
| --- | --- | --- |
| Motor do mapa | MapLibre GL JS | BSD de 3 cláusulas |
| Componente React | `react-map-gl` (`react-map-gl/maplibre`), carregado só no cliente | MIT |
| Desenho da área da missão | `terra-draw` + adaptador para MapLibre | MIT |

| Base cartográfica | Custo | Uso comercial | Sem sinal | Observação |
| --- | --- | --- | --- | --- |
| **OpenFreeMap** | Grátis | Sim | Até 3.000 tiles / 50 MB por download | Sem garantia de serviço |
| **Recorte PMTiles** da região (Protomaps), no MinIO | Só armazenamento | Sim (ODbL, "Produced Work") | **Sim**: o app baixa o arquivo da região | `pmtiles extract` recorta só o estado ou o município |
| MapTiler | Grátis até 5 mil sessões não comerciais; Flex US$ 30/mês | No plano pago | — | — |
| Stadia | Starter US$ 20/mês | No plano pago | Cache no app até 100 MB | — |
| `tile.openstreetmap.org` | — | **Não** | **Proibido** | A política de uso veda volume de produção |

**Recomendação:** OpenFreeMap na HML e no piloto; recorte PMTiles da região no MinIO para produção e
para o app sem sinal. A atribuição "© OpenStreetMap" é obrigatória em toda tela de mapa. As três
bibliotecas são **dependências novas de produção**: entram na F7-09 com aprovação (regra do
`AGENTS.md`).

## 6. Modelo de dados

Revisa e detalha a seção 16.5 do plano. Revisado em 09/12/2026 no papel do `dba-postgres`, contra o
código e o `node_modules` instalados (drizzle-orm 0.38.4, drizzle-kit 0.30.6).

Convenções:

- toda tabela nova tem `organization_id`;
- tabelas de domínio usam `pk()` e `trail()`;
- **listas cadastráveis** são `varchar(64)` com o `codigo` de um domínio de `tipos` ([`docs/14`](14-listas-cadastraveis.md)), não um id;
- geometrias em **SRID 4326** (WGS 84). Distâncias com `::geography`, em metros. Atenção: no PostGIS, **x é a longitude**.

### 6.0 Quatro fatos do código que mandam no desenho

1. **O `geometry` do Drizzle 0.38 ignora `srid` e `type`.** A coluna nasce `geometry(point)` com
   SRID 0, e a gravação sai sem SRID (`point(x y)`). Uma conta entre essa coluna e uma área em 4326
   dá o erro *"Operation on mixed SRID geometries"*. **Solução:** um `customType` nosso para `Point`
   e outro para `MultiPolygon`:
   - `dataType()` devolve `geometry(Point,4326)`;
   - a gravação usa `SQL`: `ST_SetSRID(ST_MakePoint(lon, lat), 4326)` ou
     `ST_Multi(ST_SetSRID(ST_GeomFromGeoJSON($1), 4326))`;
   - a leitura em GeoJSON é **explícita** na consulta (`sql\`ST_AsGeoJSON(area)::json\``). Sem ela,
     o `customType` recebe o binário EWKB em hexadecimal.
2. **O drizzle-kit 0.30 não enxerga tabela particionada.** A introspecção só lê tabelas comuns, views
   e views materializadas. O pai particionado fica invisível e as partições aparecem como tabelas
   soltas. Se `field_positions` estiver no esquema lido pelo `drizzle.config.ts`, o `db:push` tenta
   criar o pai de novo e apagar as partições. O `generate --custom` também não atualiza o snapshot,
   então o próximo `db:generate` criaria a tabela sem partição. **Solução:**
   - declarar `field_positions` (e `field_positions_retidas`) num arquivo **fora** de `src/db/schema/index.ts`, importado só pela aplicação;
   - criar a tabela em migração SQL escrita à mão (`drizzle-kit generate --custom`);
   - `tablesFilter: ["!field_positions*"]` e `extensionsFilters: ["postgis"]` no `drizzle.config.ts`. Sem o segundo, o `db:push` tenta apagar a `spatial_ref_sys` do PostGIS. Os dois filtros só valem para o `push`; o deploy usa o `db:migrate`.
3. **Os testes não acham o PostGIS.** `tests/preparar-banco.ts` e `tests/ambiente.ts` usam
   `search_path=sigpat_test`, e o tipo `geometry` e as funções `ST_*` moram em `public`. Na F7-04:
   - `search_path=sigpat_test,public` nos dois arquivos;
   - a migração usa `CREATE EXTENSION IF NOT EXISTS postgis WITH SCHEMA public`. Sem o
     `WITH SCHEMA`, num banco sem a extensão ela nasceria dentro de `sigpat_test`, e o `DROP SCHEMA ... CASCADE`
     do preparador a derrubaria na rodada seguinte.
4. **O migrador roda todas as migrações pendentes numa transação só.** Por isso:
   - não cabe `CREATE INDEX CONCURRENTLY`;
   - os bloqueios em `vehicles`, `vehicle_trips` e `people` duram até o fim do lote;
   - um `ALTER TYPE ... ADD VALUE` não pode ser usado no mesmo lote.

   A migração da F7-04 começa com `SET LOCAL lock_timeout = '5s'`.

Dev e CI passam a usar a imagem `postgis/postgis:17-3.6` com o PR #9 (ainda não mesclado).

### 6.1 Tabelas que já existem

**`vehicles`** (domínio, auditada). As regras de embarcação são decididas pelo **`medidor = 'horas'`**,
não pela categoria. `category` é um domínio editável (`vehicle_category`), que a organização pode
renomear. `embarcacao` entra em `tipos-padrao.ts` como item `sistema`.

| Coluna | Tipo | Regra |
| --- | --- | --- |
| `medidor` (nova) | enum `medidor_tipo` (`km`, `horas`), `NOT NULL DEFAULT 'km'` | — |
| `horimetro` (nova) | `numeric(9,1) NOT NULL DEFAULT 0` | `CHECK (horimetro >= 0)`; não volta para trás |
| `inscricao_marinha` (nova) | `varchar(32)` | `UNIQUE (organization_id, inscricao_marinha) WHERE deleted_at IS NULL` |
| `hab_nautica_aceitas` (nova) | `text[] NOT NULL DEFAULT '{}'` | Códigos do domínio `hab_nautica_tipo` aceitos nesta embarcação (seção 1.4) |
| `comprimento_m`, `potencia_hp`, `arqueacao_bruta` (novas) | `numeric(5,2)`, `integer`, `numeric(8,2)` | `CHECK (> 0)`; dizem se é miúda e se cabe no ETSP (até 8 m) |
| `area_navegacao` (nova) | `varchar(64)`, domínio `area_navegacao` com itens `sistema` | Interior 1, interior 2, costeira |
| `plate` | `varchar(16) NOT NULL` → **anulável**, com `CHECK (plate IS NOT NULL OR medidor = 'horas')` | — |

O número da Marinha fica em coluna própria, não em `plate`. `plate` é `NOT NULL` e tem
`UNIQUE (organization_id, plate)`. Barco com a inscrição ainda em processo, ou com formato
desconhecido, só entraria com uma placa inventada, que colide na segunda vez. Tirar o `NOT NULL`
não reescreve a tabela.

**`people`** (domínio, auditada):

- colunas novas:
  - `hab_nautica_tipo` `varchar(64)`, do domínio `hab_nautica_tipo`: CHA Arrais, CHA Mestre, ETSP, ECSP, EANC, Aquaviário…
  - `hab_nautica_numero` `varchar(32)`;
  - `hab_nautica_validade` `timestamptz`.
- **`UNIQUE (organization_id, user_id) WHERE user_id IS NOT NULL AND deleted_at IS NULL`**. O fiscal
  entra como usuário, e a habilitação mora na pessoa. Hoje `people.user_id` não tem FK nem índice
  único, e duas pessoas com o mesmo usuário deixariam a conferência ambígua.

**`vehicle_trips`** (domínio, auditada):

- `field_mission_id` → `field_missions`, nulo na viagem comum, com índice parcial;
- `horimetro_saida` e `horimetro_retorno` `numeric(9,1)`;
- `condutor_hab_nautica` e `condutor_hab_nautica_numero`, copiados na saída, como a CNH;
- `odometro_saida` sem `NOT NULL` (só metadado), com `CHECK (odometro_saida IS NOT NULL OR horimetro_saida IS NOT NULL)`;
- CHECKs de retorno: `horimetro_retorno >= horimetro_saida` e `odometro_retorno >= odometro_saida`.
  Hoje a regra "não volta para trás" só existe no formulário (`min=`);
- com `odometroSaida` anulável, o TypeScript passa a reclamar em `frota/[id]/page.tsx` e
  `frota/retorno/page.tsx`. É o que se quer: obriga a tratar o barco.

### 6.2 Missões

**`field_missions`** (domínio, auditada):

| Coluna | Tipo | Regra |
| --- | --- | --- |
| `codigo` | `varchar(20)` | `2027/0001`. `UNIQUE (organization_id, codigo)` **sem** filtro de `deleted_at`, de propósito: código não se reaproveita. Gerado por contador por organização e ano (`UPDATE ... RETURNING`), não por MAX+1 |
| `tipo` | `varchar(64)`, domínio `field_mission_type` | Patrulha, denúncia, vistoria… |
| `department_id` | → `departments` | Unidade responsável; base da abrangência |
| `titulo`, `objetivo` | `varchar(200)`, `text` | — |
| `area` | `geometry(MultiPolygon, 4326)`, nulo | `CHECK (area IS NULL OR ST_IsValid(area))`. Gravada com `ST_Multi(...)`, porque o desenho chega como `Polygon`; a tela valida antes de enviar |
| `inicio_previsto`, `fim_previsto` | `timestamptz NOT NULL` | `CHECK (fim_previsto > inicio_previsto)` |
| `situacao` | enum `missao_situacao`: `planejada`, `aberta`, `encerrada`, `cancelada` | Ver CHECKs abaixo |
| `aberta_em`, `encerrada_em`, `cancelada_em`, `motivo_cancelamento` | — | — |
| `contato_intervalo_min` | `smallint NOT NULL DEFAULT 30` | `CHECK (BETWEEN 5 AND 240)` |
| `contato_tolerancia_min` | `smallint NOT NULL DEFAULT 10` | `CHECK (BETWEEN 0 AND 120)` |
| `coordenador_id` | → `users` | Quem recebe os alertas |

CHECKs de coerência. A tabela é auditada, então uma situação incoerente ficaria na trilha para sempre:

- `situacao IN ('planejada','cancelada') OR aberta_em IS NOT NULL`;
- `situacao <> 'encerrada' OR encerrada_em IS NOT NULL`;
- `situacao <> 'cancelada' OR (cancelada_em IS NOT NULL AND motivo_cancelamento IS NOT NULL)`;
- `encerrada_em >= aberta_em`.

Índices: `(organization_id, situacao) WHERE deleted_at IS NULL`, `(organization_id, department_id)` e
`(organization_id, inicio_previsto DESC) WHERE deleted_at IS NULL`. O `GIST (area)` só entra se
surgir a consulta "missões que cobrem este ponto".

Para registro: a auditoria grava a linha inteira em JSON, então cada abertura e cada encerramento
copiam o polígono para o `audit_log`. É aceitável neste volume.

**`field_mission_members`** (domínio, auditada):

- colunas: `organization_id`, `mission_id`, `user_id`, `papel` (`chefe`, `membro`), `entrou_em`, `saiu_em`;
- `UNIQUE (mission_id, user_id) WHERE deleted_at IS NULL`;
- um chefe por missão: `UNIQUE (mission_id) WHERE papel = 'chefe' AND saiu_em IS NULL AND deleted_at IS NULL`.
  A troca de chefe rebaixa o antigo antes de promover o novo, na mesma transação;
- **o aparelho não fica no membro.** O fiscal troca de celular no meio da missão (bateria, aparelho
  emprestado). Se a API exigisse o aparelho do membro, as posições do aparelho novo seriam recusadas.

### 6.3 Aparelhos

**`field_devices`** (domínio, auditada):

- colunas:
  - `tipo` e `fornecedor` como enum ou CHECK, porque decidem a integração. `tipos` não serve aqui;
  - `identificador` `varchar(128)`, `descricao`, `vehicle_id` (rastreador fixo no barco), `token_id`
    (módulo de token de coletor da FP-02 e da FD-02) e `ativo`.
- **`UNIQUE (fornecedor, identificador) WHERE ativo AND deleted_at IS NULL`, global, sem a
  organização.** O webhook do Garmin, da ZOLEO ou do RockFLEET chega só com o identificador do
  aparelho. Se o mesmo aparelho pudesse estar ativo em duas organizações, não haveria como saber
  para quem gravar.
- Sem `ultimo_contato_em`: atualizar o aparelho a cada posição geraria uma linha de auditoria por
  posição. O último contato sai do índice de `field_positions` (6.4).
- No celular, o `identificador` é um código gerado pelo app na instalação, **não o IMEI**. O IMEI do
  celular do servidor é dado pessoal, e o SIGPAT não precisa dele.

### 6.4 Posições (somente inclusão, particionada)

**`field_positions`**, particionada por mês em `capturada_em`. A partição precisa ser pela hora de
captura: particionar pela hora de chegada quebraria a idempotência, porque o reenvio muda essa hora.

| Coluna | Tipo | Regra |
| --- | --- | --- |
| `organization_id`, `mission_id`, `device_id` | `bigint NOT NULL` | FK composta `(mission_id, organization_id)` → `field_missions (id, organization_id)`: posição de uma organização não cai em missão de outra |
| `user_id`, `vehicle_id` | `bigint`, nulos | `CHECK (user_id IS NOT NULL OR vehicle_id IS NOT NULL)` |
| `geom` | `geometry(Point, 4326) NOT NULL` | `CHECK (ST_X(geom) BETWEEN -180 AND 180 AND ST_Y(geom) BETWEEN -90 AND 90)` |
| `precisao_m`, `altitude_m`, `velocidade_ms`, `rumo_graus` | `real` | `precisao_m >= 0`, `velocidade_ms >= 0`, `rumo_graus >= 0 AND rumo_graus < 360` |
| `bateria_pct` | `smallint` | `BETWEEN 0 AND 100` |
| `capturada_em` | `timestamptz NOT NULL`, em milissegundos inteiros | Hora do aparelho corrigida (ver relógio); **chave da partição** |
| `relogio_desvio_s` | `integer` | Diferença entre o relógio do aparelho e o do servidor no envio |
| `created_at` | `timestamptz NOT NULL DEFAULT now()` | Hora de chegada (sem uma segunda coluna `recebida_em`) |
| `fonte` | enum `posicao_fonte`: `app`, `rastreador`, `satelite` | — |
| `origem_id` | `varchar(64) NOT NULL` | Código da mensagem, gerado no app ou vindo do fornecedor |

- **Chave primária `(device_id, capturada_em, origem_id)`, sem coluna `id`.** Numa tabela
  particionada, a PK precisa conter a chave da partição. Nada aponta para uma posição por id, e a
  mesma chave serve à idempotência (`ON CONFLICT DO NOTHING`) e ao "último contato do aparelho".
- **Idempotência exige a mesma hora no reenvio.** O app guarda `capturada_em` em milissegundos
  inteiros no SQLite e reenvia o mesmo valor; a API aplica `date_trunc('milliseconds', ...)`. Hora
  com outra precisão geraria uma segunda linha.
- **Relógio errado é problema de segurança.** Com a hora errada, todas as posições do aparelho seriam
  recusadas e o fiscal sumiria do mapa. O app manda também a hora do envio; a API calcula o desvio,
  grava em `relogio_desvio_s` e avalia a janela da missão sobre a hora corrigida.
- **Regra da missão**: a posição é aceita se **o momento da captura** está dentro da missão (entre
  `aberta_em` e `encerrada_em`, com 2 min de folga) e o usuário está na equipe. Capturada durante a
  missão e enviada depois que ela fechou (fila sem sinal): **aceita**. Capturada fora: recusada.
  O banco também recusa captura mais de 5 min no futuro: `CHECK (capturada_em <= created_at + interval '5 minutes')`.
  Teste de integração para os três casos.
- **Partições**: a migração cria 12 meses à frente, e uma rotina mensal mantém pelo menos 3. A
  partição `DEFAULT` existe só como rede de segurança: **qualquer linha nela gera alarme**. Criar a
  partição de um mês com linhas desse mês na DEFAULT falha, e mover essas linhas esbarraria na guarda.
- **Índices**: `(mission_id, user_id, capturada_em DESC) WHERE user_id IS NOT NULL` e
  `(mission_id, vehicle_id, capturada_em DESC) WHERE vehicle_id IS NOT NULL`. Toda consulta leva
  `capturada_em >= missao.aberta_em`; sem isso não há poda de partição e a consulta varre todos os
  meses. Sem índice GIST: a consulta é sempre por missão e tempo.
- **FK**: da particionada para as outras tabelas, sim. **Para** a particionada, nunca.
- **Identidade e gatilhos no PG 17**: gatilho por linha no pai é clonado nas partições futuras;
  conferir no teste da F7-04.
- **Volume**: uma posição a cada 2 min, 8 h por dia, dá 240 por aparelho por dia. Com 20 aparelhos em
  250 dias, são ~1,2 milhão de linhas e **~400 MB por ano** com os índices. Não é problema de tamanho;
  a retenção é questão de LGPD (7.2).

### 6.5 Contatos e pânico (somente inclusão)

**`field_checkins`** (sem partição, é pouco volume):

- colunas: `organization_id`, `mission_id`, `user_id`, `device_id`, `tipo`, `geom` `geometry(Point, 4326)` nulo, `capturado_em`, `created_at`, `origem_id`;
- `tipo` (enum `contato_tipo`): `manual`, `automatico`, `panico`, `sos_satelite`, `cancelar_panico`;
- **`mission_id` anulável para pânico e SOS**: `CHECK (mission_id IS NOT NULL OR tipo IN ('panico','sos_satelite'))`.
  Missão encerrada com o fiscal ainda no rio não pode recusar um pedido de socorro;
- `user_id` anulável (o comunicador do barco pode não ter usuário), com
  `CHECK (user_id IS NOT NULL OR device_id IS NOT NULL)`;
- `cancela_id` → o pânico que o `cancelar_panico` cancela;
- `UNIQUE (device_id, origem_id)`;
- índices: `(mission_id, capturado_em DESC)` e o de pânico em aberto,
  `(organization_id, capturado_em DESC) WHERE tipo IN ('panico','sos_satelite','cancelar_panico')`.

### 6.6 Auto de infração (somente inclusão)

**`environmental_infraction_types`** (domínio, auditada, **não** é `tipos`): carrega descrição,
dispositivos legais e sanção cabível, conferidos pelo jurídico da organização.

**`environmental_infractions`**:

| Coluna | Tipo | Regra |
| --- | --- | --- |
| `organization_id`, `numero` | `varchar(32)` | Ver 7.3 (talão e retificação) |
| `mission_id` | `bigint NOT NULL` | **Escopo da F7: o auto lavrado em campo, pelo app.** O auto de escritório (denúncia, imagem de satélite) fica fora; se entrar, a coluna vira anulável |
| `retifica_id` | → a própria tabela | `UNIQUE (retifica_id)` (a cadeia não se bifurca); `CHECK (retifica_id <> id)`; `CHECK ((retifica_id IS NULL) = (motivo_retificacao IS NULL))` |
| `tipo_infracao_id` | → `environmental_infraction_types` | Texto copiado no conteúdo canônico |
| `autuado_tipo` | `pf`, `pj`, `nao_identificado` | `CHECK (autuado_tipo = 'nao_identificado' OR (autuado_nome IS NOT NULL AND autuado_documento IS NOT NULL))`; documento com 11 dígitos na PF e 14 na PJ |
| `autuado_nome`, `autuado_documento`, `autuado_endereco`, `descricao` | `varchar` / `text` | — |
| `geom`, `precisao_m` | `geometry(Point, 4326) NOT NULL`, `real` | Em campo, o GPS é exigido; GPS em falha → o app bloqueia e explica |
| `lavrado_em_aparelho`, `relogio_desvio_s` | — | Desvio acima de 10 min é sinalizado |
| `agente_id`, `agente_matricula` | → `users`, `varchar(32)` | Matrícula copiada |
| `device_id`, `origem_id` | — | `UNIQUE (device_id, origem_id)` contra reenvio |
| `conteudo_canonico` | `text NOT NULL` | O JSON canônico (RFC 8785) **exatamente como foi assinado**. `text`, nunca `jsonb`, que reordena as chaves |
| `hash_sha256` | `char(64) NOT NULL` | `CHECK (hash_sha256 = encode(sha256(convert_to(conteudo_canonico, 'UTF8')), 'hex'))`: o próprio banco garante que confere |

- **Por que guardar o conteúdo canônico**: o hash recalculado a partir das colunas deixa de conferir
  com o tempo, porque `real`, microssegundos, fuso e geometria mudam na ida e volta.
- **Reenvio divergente**: mesmo `origem_id` com outro hash → a API responde 409, não ignora.
- Índices: `GIST (geom)` (mapa de autos), `(organization_id, lavrado_em_aparelho DESC)` e `(mission_id)`.
- Esta tabela, as fotos, as ciências e os termos **mantêm a auditoria do INSERT** (`trg_audit`). O
  volume é baixo, e o registro de quem enviou, de que endereço e em qual requisição importa para um
  documento com valor de prova.

**`environmental_infraction_ciencias`**: um evento por tentativa de dar ciência ao autuado.

- colunas: `organization_id`, `infraction_id`, `forma` (`pessoal`, `recusa`, `postal`, `edital`, `eletronica`), `em`, `detalhe` e `testemunhas` `jsonb`;
- a recusa exige duas testemunhas:
  `CHECK (forma <> 'recusa' OR CASE WHEN jsonb_typeof(testemunhas) = 'array' THEN jsonb_array_length(testemunhas) >= 2 ELSE false END)`.
  Uma versão só com `jsonb_array_length(...) >= 2` não serviria: com `testemunhas` nulo o CHECK dá
  nulo e **deixa passar**, e com um objeto no lugar da lista ele dá erro.

A ciência é tabela à parte porque o auto é só inclusão: a ciência por correio ou edital chega dias
depois e não pode ser um UPDATE no auto. A anulação do auto segue a mesma ideia.

**`environmental_infraction_photos`**:

- colunas: `organization_id`, `infraction_id`, `arquivo`, `mime`, `bytes`, `sha256` `char(64) NOT NULL`, `capturada_em`, `geom` (nulo) e `ordem`;
- `UNIQUE (infraction_id, sha256)` e `UNIQUE (infraction_id, ordem)`;
- a API recusa a foto cujo hash não está no conteúdo canônico do auto;
- a foto sobe como arquivo, **nunca em base64**.

**`environmental_measures`** (termos de apreensão, embargo, depósito, destruição e demolição):

- colunas: `organization_id`, `infraction_id`, `tipo`, `descricao`, `area` `geometry(MultiPolygon, 4326)`, depositário, `conteudo_canonico` e `hash_sha256`;
- CHECKs: `tipo <> 'embargo' OR area IS NOT NULL` e `ST_IsValid(area)`;
- pode ficar para depois da F7-08.

**Página pública de conferência**: mostra número, data e se o hash confere, **sem dados do autuado**.

## 7. Decisões pedidas à equipe

### 7.1 Bloquear UPDATE nas tabelas somente inclusão

Hoje `APPEND_ONLY_TABLES` só ganha o gatilho que impede DELETE: **um UPDATE no auto passaria**.
Proposta: `fn_guard_append_only()`, que recusa UPDATE e DELETE, aplicada às tabelas do auto, a
`field_positions`, a `field_checkins` e também a `tag_scans` e `webhook_deliveries`. O código não faz
UPDATE nessas duas (`scan.ts` e `webhooks-dispatch.ts` só inserem), então o bloqueio não quebra nada.

O que vem junto, e precisa estar claro antes de aprovar:

- **Sem chave para desligar o bloqueio pela aplicação.** O `app.allow_purge`, que já existe, é
  ligado pela própria aplicação (`src/db/context.ts`). Copiar esse mecanismo esvaziaria o bloqueio.
- **Preenchimento de dados numa migração** (backfill) passa a ser feito assim:
  `ALTER TABLE x DISABLE TRIGGER trg_guard_append_only; UPDATE ...; ENABLE ...`, dentro da própria
  migração. Coluna nova nessas tabelas vem sempre com `DEFAULT` constante. Senão, o UPDATE falha e,
  como o lote de migrações é uma transação só, aborta o deploy inteiro.
- **`DROP`, `DETACH` e `TRUNCATE` passam por cima de qualquer gatilho de linha.** O mínimo é um
  gatilho `BEFORE TRUNCATE` por comando nas tabelas protegidas. Ele não é copiado para as
  partições. A garantia contra `DROP` exige um *event trigger*, que pede superusuário.
- **O gatilho não é a garantia final.** A aplicação conecta ao banco como dona das tabelas, e o dono
  não perde privilégio; o `REVOKE ... FROM PUBLIC` de hoje não o atinge. A defesa de verdade é
  separar o papel das migrações do papel da aplicação, que ficaria só com INSERT e SELECT nessas
  tabelas. Fica registrado como passo seguinte.

Mexe em auditoria: **precisa de aprovação** antes da F7-04 (regra do `AGENTS.md`).

### 7.2 Retenção das posições

"Nada se apaga" e a LGPD (necessidade e prazo) puxam em sentidos opostos. Proposta:

- `field_positions` particionada por mês desde o começo. Particionar depois é possível, mas dá mais
  trabalho;
- **até a direção e o DPO decidirem o prazo, nada é descartado**;
- decidido o prazo, o descarte é da **partição inteira** (`DETACH` e `DROP`), nunca linha a linha, por
  um procedimento que grava `PURGE` na trilha de auditoria (período, linhas e quem autorizou);
- antes do descarte, as posições das **missões com auto de infração** são copiadas para
  `field_positions_retidas` (somente inclusão, mesma chave), porque seguem o prazo do auto.

É exceção à regra do projeto: **decisão da direção e do DPO** (F7-13).

### 7.3 Número do auto sem sinal e na retificação

O fiscal lavra o auto sem sinal e precisa do número na hora, porque ele vai no papel entregue ao
autuado. Proposta: **talão por aparelho**.

- Com sinal, o servidor entrega ao app um bloco de números (por exemplo, 50), tirado de um contador
  por organização e ano (`UPDATE ... RETURNING`).
- O app usa os números em ordem e pede outro bloco quando faltam 10.
- Número não usado vai para uma tabela de números inutilizados (aparelho perdido, por exemplo).
- Formato: prefixo da organização, ano e sequência (`FISC-2027-000123`).

Perguntas para o jurídico da organização piloto:

1. O número pode ter buracos (números inutilizados)?
2. O auto retificado mantém o número do original, com um sufixo (`-R1`), ou recebe número novo? Se
   mantém, a unicidade vira `UNIQUE (organization_id, numero) WHERE retifica_id IS NULL`, mais o
   sufixo.

## 8. Respostas propostas às perguntas da seção 12 do plano

São recomendações; quem decide é a direção.

| Pergunta | Recomendação |
| --- | --- |
| App nativo ou só rastreador no começo? | **App nativo (Capacitor)**: o fiscal já anda com o celular e o auto precisa do app de qualquer jeito. Rastreador ou comunicador por satélite entra onde não há sinal |
| Provedor de mapa e mapa sem sinal? | OpenFreeMap no piloto; recorte PMTiles no MinIO para produção. **Sim, mapa sem sinal**: rio e mata são o lugar da fiscalização |
| A Lidera indica ou revende rastreador? | Indica os que **empurram** os dados (seção 4) e integra; o órgão contrata a linha |
| Qual o órgão piloto? | Sem recomendação técnica |

## 9. O que ficou sem resposta

- Formato do número de inscrição da embarcação.
- Texto de 2026 da NORMAM-211, 202 e 101; vistoria de embarcação pequena.
- Se a CHA de amador basta para o servidor em serviço, ou se o curso ETSP/ECSP/EANC é exigido.
- Texto oficial no DOU da IN Ibama 19/2023 e o seu Anexo I.
- A norma de cada município ou estado para o processo de auto de infração.
- Homologação na Anatel dos comunicadores e rastreadores; preço em reais do Garmin e do ZOLEO; se os
  termos do Garmin permitem uso por um sistema como o SIGPAT.
- O teste em aparelho real da seção 3.2.

## Fontes

**Marinha e navegação**

- [Lei 7.652/1988 — registro da propriedade marítima](https://www.planalto.gov.br/ccivil_03/leis/l7652.htm)
- [Lei 9.537/1997 — segurança do tráfego aquaviário](https://www.planalto.gov.br/ccivil_03/leis/l9537.htm)
- [Decreto 2.596/1998 — regulamento da Lei 9.537](https://www.planalto.gov.br/ccivil_03/decreto/d2596.htm)
- [NORMAM-202, Mod. 1 (cópia integral)](https://www.legisweb.com.br/legislacao/?id=461230)
- [NORMAM-201, Mod. 2 (Portaria 125/2024)](https://www.normasbrasil.com.br/norma/portaria-125-2024_461150.html)
- [gov.br — Título de Inscrição de Embarcação e de Embarcação Miúda](https://www.gov.br/pt-br/servicos/obter-titulo-de-inscricao-de-embarcacao-e-titulo-de-inscricao-de-embarcacao-miuda)
- [gov.br — Carteira de Habilitação de Amador](https://www.gov.br/pt-br/servicos/solicitar-carteira-de-habilitacao-para-se-tornar-um-navegador-amador-ou-ascender-de-categoria)
- [SUSEP — seguro DPEM](https://www.gov.br/susep/pt-br/planos-e-produtos/seguros/dpem)
- [CIABA — curso para condução de embarcações do Estado no serviço público](https://portaldanavegacao.com/2022/04/11/ciaba-realiza-curso-especial-para-conducao-de-embarcacoes-do-estado-no-servico-publico/)
- [Agência Pará — agentes capacitados para pilotar embarcações](https://agenciapara.com.br/noticia/49257/agentes-sao-capacitados-para-pilotar-embarcacoes-de-medio-e-grande-porte-e-combater-crimes-em-rios)
- [NORMAM-03 antiga, parte 7 (cópia)](https://www.victoryyachts.com.br/pesca-de-oceano/dicas-de-legislacao-nautica/normas-da-autoridade-maritima-normam-03-parte-7/)

**Auto de infração**

- [Lei 9.605/1998 — crimes ambientais](https://www.planalto.gov.br/ccivil_03/leis/l9605.htm)
- [Decreto 6.514/2008 — infrações e processo administrativo](https://www.planalto.gov.br/ccivil_03/_ato2007-2010/2008/decreto/d6514.htm)
- [LC 140/2011 — competência comum ambiental](https://www.planalto.gov.br/ccivil_03/leis/lcp/lcp140.htm)
- [IN Ibama 19/2023 (cópia integral)](https://www.lex.com.br/instrucao-normativa-ibama-no-19-de-2-de-junho-de-2023)

**Posição em segundo plano**

- [W3C — Geolocation API, seção 6.5](https://www.w3.org/TR/geolocation/)
- [WebKit — bug 193946](https://bugs.webkit.org/show_bug.cgi?id=193946)
- [@capacitor-community/background-geolocation](https://github.com/capacitor-community/background-geolocation)
- [Android — tipos de serviço em primeiro plano](https://developer.android.com/develop/background-work/services/fgs/service-types)
- [Google Play — localização em segundo plano](https://support.google.com/googleplay/android-developer/answer/9799150)
- [Capacitor — armazenamento](https://capacitorjs.com/docs/guides/storage)

**Satélite e rastreadores**

- [Garmin — portal inReach para desenvolvedores](https://developer.garmin.com/inreach-portal/overview/)
- [Garmin — IPC Outbound (PDF)](https://developer.garmin.com/inReach/IPC_Outbound.pdf)
- [Globalstar — feed público do SPOT](https://www.globalstar.com/en-us/support-center/spot-for-business/spot-gen4/get-help/general/public-api-and-xml-feed)
- [SPOT — planos no Brasil](https://www.findmespot.com/pt-br/products-services/service-plans)
- [SPOT — termos de assinante (PDF)](https://www.findmespot.com/getmedia/3d89ee08-c14c-4363-9262-c8c5f556f681/termos_e_condicoes_de_assinante_spot.pdf)
- [ZOLEO — desenvolvedores](https://www.zoleo.com/en-de/developers)
- [Ground Control — Push API](https://docs.groundcontrol.com/software-services/core/api/push-api)
- [Ground Control — tarifas SBD](https://groundcontrol.com/products/iridium/short-burst-data-range/short-burst-data-sbd-tracking-tariffs/)
- [Globalstar — SmartOne Solar](https://www.globalstar.com/en-ca/products/iot/smartone-solar)
- [IN SEAP 20/2006 — PREPS](https://www.normasbrasil.com.br/norma/instrucao-normativa-20-2006_76286.html)
- [Traccar — protocolos](https://www.traccar.org/protocols/)

**Mapa**

- [MapLibre GL JS](https://github.com/maplibre/maplibre-gl-js)
- [react-map-gl](https://github.com/visgl/react-map-gl)
- [terra-draw](https://github.com/JamesLMilner/terra-draw)
- [OpenFreeMap](https://openfreemap.org/)
- [Protomaps — PMTiles](https://docs.protomaps.com/pmtiles/)
- [Política de uso dos tiles do OpenStreetMap](https://operations.osmfoundation.org/policies/tiles/)

**Não abriram** (403 ou certificado): páginas e PDFs da Marinha (`marinha.mil.br`,
`assets.marinha.mil.br`), o DOU da IN Ibama 19/2023, a página de preços do Garmin e a lista de países
da ZOLEO.
