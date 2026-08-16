# 06 — Inventário em Tempo Real & Relatórios

## Parte 0 — Primeiro inventário (implantação)

A sessão de inventário da Parte 1 **confere** um acervo que já está cadastrado. O primeiro
levantamento é outro problema: não há o que conferir, há o que criar. Numa entidade com três mil
bens, o gargalo não é o sistema — é a quantidade de vezes que alguém precisa voltar à mesma sala.

O desenho é a **passada única**: em cada sala se entra uma vez, e sai de lá o bem numerado,
descrito e fotografado.

| Etapa | Tela | O que acontece |
|-------|------|----------------|
| 1. Imprimir o bloco | `/ativos/etiquetas?modo=branco` | Folha A4 com uma faixa de números **ainda não usados** — os bens não existem; quem os cria é a etapa 2 |
| 2. Colar e cadastrar | `/ativos/campo`, modo *Estou colando agora* | Escolhe filial, departamento e faixa uma vez; o sistema diz qual etiqueta colar, você descreve, fotografa e segue |

A ordem importa: **a etiqueta não é o resultado do cadastro, é a chave dele.** Imprimir um bloco
em branco e deixar o campo criar os bens evita tanto a ida e volta entre papel e sistema quanto
os registros-fantasma que sobrariam se o lote pré-criasse cem "bens" que ninguém preencheu.

Os dois modos do cadastro em campo não se misturam, porque são situações opostas:

| Modo | Quando | Como o tombo chega |
|------|--------|--------------------|
| *As etiquetas já estão coladas* | Acervo etiquetado em campanha anterior, reposição de plaqueta | Lido pela câmera (`BarcodeDetector`) ou digitado |
| *Estou colando agora* | Primeiro inventário, bloco impresso na mão | Vem da faixa; a tela mostra qual colar e não há o que ler |

Alternativa quando os bens já estão cadastrados e só falta etiquetá-los (importação de planilha,
por exemplo): numerar com `/ativos/lote` — *começar em* + *terminar em*, com prévia da faixa — e
imprimir por `/ativos/etiquetas` no modo normal, de bens cadastrados.

Decisões que sustentam o ritmo:

- **A etiqueta vem antes do cadastro.** Colar primeiro e descrever depois elimina a ida e volta
  entre papel e sistema — a etiqueta é a chave que o cadastro procura, não o resultado dele.
- **Blocos de algumas centenas.** Acima de 500 etiquetas por impressão o navegador engasga; a
  tela avisa. O bloco também casa com o quanto uma dupla cola numa tarde.
- **O que é constante escolhe-se uma vez.** Filial, departamento e faixa de tombamento valem para
  a sessão inteira (`situacaoDaFaixa` devolve o próximo número livre a cada gravação, então em
  campo não se digita tombo nenhum). Repetir isso a cada item é o jeito mais garantido de errar
  depois do quinquagésimo bem. O destino escolhido passa pelo `autorizarCriacao`: ninguém cadastra
  para fora da sua área de atuação.
- **Número nunca é reaproveitado**, nem de bem desativado — reusar tombo de baixa embaralha o
  histórico, que é o que a numeração existe para evitar. Faixa que invade série usada é recusada
  apontando o primeiro número ocupado.
- **O prefixo é opcional.** `Configurações › Preferências › Numeração dos bens` define se existe,
  qual é e quantos dígitos o número tem. Sem prefixo, a etiqueta é `000123` — como muita entidade
  tomba. As duas séries convivem: `daSerie("")` isola as etiquetas só de dígitos (`~ '^[0-9]+$'`)
  para que `000123` e `CAD-000123` nunca caiam no mesmo balaio e a numeração automática não pule
  números por causa de uma série alheia.

### Sequência única fatiada por unidade

Numa rede, a numeração é uma só para a entidade e é o próprio número que diz de quem é o bem.
`locations.tombamento_de/_ate` guarda o bloco de cada unidade; a grade fica em `/config/numeracao`.

| Situação | O que acontece |
|----------|----------------|
| Unidade com bloco | `proximoDoBloco` numera de dentro dele |
| Sala sob uma filial com bloco | `faixaDoLocal` sobe a árvore (CTE recursiva) até o primeiro ancestral com faixa |
| Unidade sem bloco | `primeiroForaDosBlocos` continua a sequência geral **pulando** os blocos reservados |
| Bloco esgotado | O cadastro para e nomeia a unidade a ampliar |
| Lote que não cabe | Recusa antes de gravar, dizendo quantos números restam |

Três decisões que sustentam isso:

- **Bloco reservado é reservado.** Sem `primeiroForaDosBlocos`, a matriz (sem bloco) pegaria o
  número seguinte ao último usado — que cai dentro do bloco de uma filial. O roubo só apareceria
  quando a filial esbarrasse num tombo que nunca emitiu.
- **O gasto se conta pelo número, não pelo local de hoje.** Bem transferido mantém o tombo de
  origem; contar por local diria que o bloco esvaziou quando ninguém devolveu número nenhum.
- **O bloco é da série da entidade.** `daSerie(prefixo)` também filtra aqui: um lote com sigla
  própria (`CAD-000001`) não gasta o número 1 do bloco.
- **Fila offline no aparelho.** Depósito e salão costumam não ter sinal; perder duas horas de
  cadastro por causa disso é inaceitável. Os cadastros ficam no `localStorage` até o servidor
  confirmar.
- **Sugestão pelos nomes já usados** (`nomesUsados`), com séries numeradas colapsadas, para o
  mesmo bem não entrar com cinco grafias diferentes.
- **Tombo repetido é recusado dizendo qual bem já o usa** — o erro mais provável quando duas
  pessoas cadastram na mesma sala.

Concluída a implantação, o acervo passa a ser conferido pelas sessões da Parte 1.

## Parte 1 — Inventário em Tempo Real

### Conceito
Uma **sessão de inventário** (`inventory_sessions`) agrupa a contagem de um escopo (org, local(is), categoria). Vários operadores podem contar ao mesmo tempo, com o estado refletindo **ao vivo** (WebSocket).

### Modelo de dados (complemento ao 02)
- `inventory_sessions`: `id, organization_id, name, scope (jsonb: locais/categorias), status (open|counting|reconciling|closed), started_by, started_at, closed_at`.
- `inventory_counts`: `id, session_id, item_type, item_id, expected_location_id, found_location_id, status (found|missing|unexpected|moved), counted_by, counted_at, source`.
- `inventory_participants`: quem está na sessão.

### Fluxo
1. **Abrir sessão** (I1): define escopo → sistema calcula a lista esperada (`expected`).
2. **Contar** (I2, PWA): operadores escaneiam etiquetas; cada leitura marca item `found` (ou `unexpected` se fora do escopo, `moved` se em local diferente).
3. **Tempo real**: contadores "encontrados / faltando / inesperados" atualizam para todos via WebSocket; evita contar duas vezes.
4. **Conciliar** (I3): lista de divergências → ações (ajustar local, marcar perdido → baixa, mover).
5. **Fechar** (I4): gera relatório PDF assinável; tudo vai para `audit_log`.

### Offline (Fase 3)
- PWA guarda leituras numa fila local (IndexedDB) e sincroniza ao reconectar; conflitos resolvidos na conciliação.

### Tempo real (infra)
- `WebSocket` por sessão (sala = `session_id`); eventos: `item_counted`, `participant_joined`, `progress`.
- Fallback **SSE** para dashboards e contadores globais.

## Parte 2 — Relatórios

### Catálogo (tela K1)
| Relatório | Conteúdo |
|-----------|----------|
| **Inventário geral** | Todos os itens por local/categoria/status |
| **Ativos por pessoa** | O que cada colaborador tem sob guarda |
| **Ativos por local** | Distribuição física |
| **Depreciação** | Valor contábil atual, cronograma |
| **Garantias** | Vencendo / vencidas |
| **Atividade** | Check-outs/ins por período |
| **Manutenção** | Custos, preventivas, pendências |
| **Licenças** | Assentos, conformidade, vencimentos |
| **Almoxarifado** | Saldo, giro, abaixo do mínimo, kardex |
| **Frota** | Consumo, custos por veículo, documentos |
| **Auditoria** | Trilha por item/usuário/período (imutável) |
| **Baixas/Disposições** | O que saiu do patrimônio e por quê |

### Construtor de relatórios (K2, Fase 3)
- Selecionar entidade → campos → filtros → agrupamento → salvar template → **agendar envio** por e-mail (BullMQ).

### Exportações (K4)
- **CSV / XLSX / PDF**; PDF com marca/logo da org; agendáveis; assinatura opcional.

### Dashboards (B1–B3)
- KPIs em tempo real (SSE): total, em uso, disponíveis, manutenção, estoque baixo, garantias/documentos vencendo, atrasos de devolução.
- Gráficos por categoria/local/status/valor; atividade recente.

### Performance
- Consultas paginadas server-side; índices `(organization_id, ...)`; materialized views para KPIs pesados (refresh agendado); relatórios grandes gerados em worker e entregues por link.
