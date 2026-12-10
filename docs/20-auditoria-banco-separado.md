# 20 — Auditoria em banco separado (AUD)

> Desenho da tarefa AUD-01. Tarefas em [`ANDAMENTO.md`](../ANDAMENTO.md); regras da auditoria em
> [`docs/04`](04-seguranca-auditoria.md). Escrito em 09/12/2026.

## 1. Decisão

Decisão da direção em 09/12/2026:

- **tudo fica guardado para sempre e tudo vai para a auditoria;**
- **o banco de auditoria é separado do banco principal.**

Desenho escolhido:

| Ponto | Escolha | O que fica de fora |
| --- | --- | --- |
| Como a alteração chega | **Fila local + envio.** O gatilho grava a alteração numa fila no banco principal, na mesma transação; um processo copia a fila para o banco de auditoria | Gravação direta e síncrona (`postgres_fdw`): se o banco de auditoria caísse, o SIGPAT inteiro pararia de salvar |
| Onde fica | **Mesmo servidor, banco à parte:** `sigpat_auditoria` (produção) e `sigpat_auditoria_hml` (HML), com usuário próprio | Outro servidor |

## 2. Como é hoje

- `audit_log` é uma tabela **dentro do banco principal**. O gatilho `fn_audit_log_change()` grava nela
  na mesma transação da alteração.
- Em 09/12/2026, produção tinha 941 registros (592 kB, desde 02/10/2026) e HML tinha 851.
- **Cinco lugares gravam direto** em `audit_log`: login (`LOGIN_FAIL` e entrada), troca de senha,
  papéis, backups e o registro de consulta à própria trilha.
- **Leem** `audit_log`:
  - as telas de auditoria;
  - o relatório de auditoria;
  - o histórico na ficha do bem;
  - o filtro de abrangência (`escopo.ts`);
  - o bloqueio de login por conta.
- As tabelas somente inclusão (`tag_scans`, `webhook_deliveries`) **não são auditadas**: o gatilho
  é retirado delas.
- **A aplicação é dona das tabelas.** O `REVOKE UPDATE, DELETE ON audit_log FROM PUBLIC` não atinge
  o dono, então a aplicação ainda pode alterar ou apagar a trilha. O banco separado resolve isso.

## 3. O que quebra com a separação, e a solução

O Postgres não junta tabelas de bancos diferentes numa consulta. Três coisas dependem disso:

| Hoje | Problema | Solução |
| --- | --- | --- |
| A abrangência filtra a trilha com `exists (select 1 from assets where id = audit_log.record_id and <abrangência>)` | Junta a trilha com a tabela do sistema | **Dois passos:** (1) no banco principal, os ids de cada tabela dentro da abrangência; (2) no banco de auditoria, `record_id = ANY($ids)` por tabela. Mantém o comportamento de hoje: vale a abrangência **atual** do registro |
| O bloqueio de login conta `LOGIN_FAIL` na trilha | A fila chega com segundos de atraso; nesse intervalo, um ataque faria várias tentativas sem bloqueio | Tabela `login_failures` no banco principal, somente inclusão e auditada, usada só para a contagem. O evento continua indo para a auditoria |
| Telas e relatório juntam `audit_log` com `users` para mostrar o nome | Mesma junção entre bancos | Segunda consulta: os nomes dos atores pelos ids, no banco principal |

Alternativa descartada para a abrangência: gravar a unidade e o local **do momento** em cada
registro da trilha. Seria mais rápido, mas mudaria o que cada gestor vê. Um bem que passou da
secretaria A para a B deixaria de mostrar à B o histórico anterior.

## 4. Desenho

```mermaid
flowchart LR
    subgraph P["Banco principal (sigpat)"]
        T["Tabela do sistema"] -- "gatilho, mesma transação" --> F["audit_outbox"]
        A["Aplicação"] -- "registrarEvento()" --> F
    end
    F -- "envio: lote em ordem de id" --> E["Processo de envio"]
    E -- "INSERT ... ON CONFLICT (id) DO NOTHING" --> L
    E -- "só depois da confirmação: tira da fila" --> F
    subgraph Q["Banco de auditoria (sigpat_auditoria)"]
        L["audit_log<br/><small>só INSERT e SELECT para a aplicação</small>"]
    end
    A -- "telas, relatório, histórico" --> L
```

### 4.1 Banco de auditoria

- **Bancos:** `sigpat_auditoria` e `sigpat_auditoria_hml`, no Postgres da `.4`.
- **Papéis:** criados pelo superusuário.
  - `sigpat_auditoria`: dono, usado só nas migrações.
  - `sigpat_auditoria_app`: só `INSERT` e `SELECT`, usado pela aplicação e pelo envio.
  - **A aplicação não é dona da trilha** e não consegue alterá-la nem apagá-la, nem por engano nem
    por invasão da aplicação.
- **`audit_log`:** as colunas de hoje, mais:
  - `recebido_em`: a hora em que chegou ao banco de auditoria;
  - `hash` e `hash_anterior`: SHA-256 em cadeia (seção 4.5).

  O `id` é o da fila, para que o reenvio não duplique.
- **Gatilhos no banco de auditoria:** recusam `UPDATE`, `DELETE` e `TRUNCATE`, mesmo vindos do dono.
  A exceção é uma migração que desligue o gatilho explicitamente.
- **Ligação:** variável nova `AUDIT_DATABASE_URL`. Sem ela, a aplicação **não sobe**: auditoria não
  é opcional.

### 4.2 Fila no banco principal

- **`audit_outbox`:** mesmas colunas de hoje. O `id` (bigserial) dá a ordem.
- **Gatilho:** `fn_audit_log_change()` passa a gravar na fila. **A garantia continua a mesma:** se a
  transação volta atrás, o registro some junto; se ela confirma, o registro está na fila.
- **Gravações diretas:** os cinco lugares da seção 2 passam a usar `registrarEvento(tx, …)`, que grava
  na fila na mesma transação.
- **Tabelas somente inclusão:** passam a ter auditoria do `INSERT` (gatilho `AFTER INSERT`), como a
  decisão pede. Hoje são `tag_scans` e `webhook_deliveries`, e depois as tabelas da F7.
- **Sem auditoria:** a fila não é tabela de domínio e não é auditada, senão a auditoria da auditoria
  não teria fim.

**Transição (AUD-03, até a AUD-04):** enquanto as telas e o bloqueio de login ainda leem a
`audit_log` local, ela continua recebendo tudo como hoje. Um gatilho `AFTER INSERT` nela
(`trg_audit_enfileirar`) copia cada linha para a fila, com o **mesmo id** e na mesma transação.
Usar a mesma sequência de ids também evita colisão na AUD-05, quando as linhas antigas forem copiadas
para o banco de auditoria com os ids que já têm.

**Desde a AUD-04:** a gravação vai direto para a fila. O `id` da fila tem como padrão
`nextval('audit_log_id_seq')`, a mesma sequência da trilha antiga, que assim continua numerando sem
colisão. A `audit_log` local deixou de receber: o gatilho de transição foi trocado por
`trg_audit_desviar` (`BEFORE INSERT`), que desvia para a fila, com o mesmo id, qualquer `INSERT` que
ainda chegue a ela (código antigo no meio de uma publicação, um script esquecido) e não grava nada na
tabela antiga. A `login_failures` entrou nas tabelas somente inclusão auditadas no `INSERT`.

### 4.3 Envio

Um processo de longa duração (`npm run auditoria:envio`). Em produção, é um serviço a mais no
`docker-compose.yml`, com a mesma imagem. A cada 2 s, ou logo que houver fila:

1. No banco principal: `BEGIN`; `SELECT … FROM audit_outbox ORDER BY id LIMIT 500 FOR UPDATE SKIP LOCKED`.
2. No banco de auditoria: `INSERT … ON CONFLICT (id) DO NOTHING` do lote inteiro, com o hash em
   cadeia; `COMMIT`.
3. No banco principal: `DELETE FROM audit_outbox WHERE id = ANY($lote)`; `COMMIT`.

- **Queda entre os passos 2 e 3:** o lote é reenviado e o `ON CONFLICT` ignora o que já chegou.
  Nenhum registro se perde ou duplica.
- **A fila só esvazia depois da confirmação** do banco de auditoria, como decidido. O registro deixa
  a fila porque já está guardado no lugar definitivo, não porque foi descartado.
- **Ordem:** um `id` menor pode ser confirmado depois de um maior, quando duas transações correm
  juntas. A trilha é sempre lida em ordem de `id`. O hash em cadeia segue a **ordem de chegada**,
  guardada em `recebido_em` e numa sequência própria do banco de auditoria.
- **Atraso visível:** quando há itens da organização na fila, a tela de auditoria avisa: "N
  alterações a caminho da trilha".

### 4.4 Vigilância

- **Painel:** mostra o tamanho da fila e a idade do item mais antigo.
- **Alarme:** item mais antigo com mais de 5 min, ou envio parado. A F2 cria a tabela `alarms`;
  enquanto ela não existe, o aviso vai por e-mail aos administradores.
- **Rotina diária:** confere que nenhum `id` saiu da fila sem chegar à auditoria. Com o envio em dia,
  o maior `id` da auditoria mais o tamanho da fila deve igualar o último valor da sequência; sobram
  só os ids de transações que voltaram atrás. A conferência compara os **buracos** com o registro de
  transações desfeitas, e qualquer diferença vira alarme.

### 4.5 Cadeia de hash

Cada registro guarda `hash = sha256(hash_anterior || conteúdo canônico do registro)`. Uma rotina
recalcula a cadeia e acusa qualquer registro alterado ou removido por fora (alguém com o superusuário
do Postgres, por exemplo). É prova técnica, não requisito legal. **Pode ficar para depois da AUD-05**
se atrasar a entrega.

### 4.6 Os 941 registros de hoje

- **Cópia:** vão para o banco de auditoria **com os mesmos ids**.
- **Conferência:** antes de virar a chave, compara quantidade e um resumo (`md5` de todas as linhas
  em ordem de id) dos dois lados.
- **Tabela antiga:** **não se apaga.** É renomeada para `audit_log_ate_AAAAMMDD` e fica só para
  leitura, como foi feito no Saúde.

### 4.7 Backup e restauração

- **Backup:** a rotina diária faz o `pg_dump` dos dois bancos.
- **Restaurar o principal sem a auditoria** deixa o sistema sem a trilha. O `deploy/LEIA-ME.md`
  ganha a ordem de restauração: auditoria primeiro, depois o principal, e a fila esvazia sozinha.
- **Ordem dos dumps (visto na AUD-05):** o da auditoria tem de ser feito **depois** do principal.
  Um registro só sai da fila depois de gravado na auditoria; com a auditoria despejada depois,
  o que não está na fila do dump principal está no dump da auditoria. O backup global do `.4`
  segue a ordem alfabética, que acerta na produção e erra no HML (`deploy/LEIA-ME.md`).

### 4.7.1 Transporte sem perda (AUD-05)

O envio da AUD-03 passava as linhas por objetos JavaScript: `occurred_at` perdia os
microssegundos, e o `jsonb` era relido e regravado (`1500.50` chegava como `1500.5`; um inteiro
acima de 2^53 chegaria arredondado). Desde a AUD-05 o lote atravessa como **texto**: o banco
principal monta o JSON e o de auditoria o desmonta com `jsonb_to_recordset`
(`src/db/auditoria/transporte.ts`). A cópia da trilha antiga usa o mesmo caminho e confere cada
linha pela mesma impressão digital (`md5` da linha, com a hora fixa em UTC) nos dois bancos.

### 4.8 Testes

- **CI:** o serviço Postgres da CI ganha o banco `sigpat_auditoria`, criado num passo antes dos testes.
- **Testes novos:**
  - transação desfeita não deixa nada na fila;
  - o envio é idempotente: o mesmo lote enviado duas vezes não duplica;
  - o papel da aplicação não consegue `UPDATE`, `DELETE` nem `TRUNCATE` no banco de auditoria;
  - a abrangência em dois passos devolve o mesmo que a consulta de hoje, comparada na rede de exemplo;
  - o bloqueio de login funciona sem depender da fila;
  - a cadeia de hash acusa um registro alterado.
- **Testes existentes:** `garantias.test.ts` e `painel.test.ts`, que leem a trilha, passam a ler do
  banco de auditoria **depois de rodar o envio**.

## 5. Riscos

| Risco | Medida |
| --- | --- |
| O envio para e ninguém percebe; a trilha fica dias atrás | Alarme de 5 min (4.4); painel; a aplicação não sobe sem `AUDIT_DATABASE_URL` |
| A fila cresce sem limite com o banco de auditoria fora | Disco medido no painel. Em volume normal, um dia de fila tem poucos MB |
| A abrangência em dois passos fica lenta com muitos bens | `= ANY($ids)` com dezenas de milhares de ids é rápido no Postgres; medir na rede de exemplo e, se preciso, paginar por tabela |
| Restauração só do banco principal | Ordem de restauração escrita (4.7) |
| O superusuário do Postgres ainda pode tudo | Cadeia de hash (4.5) para acusar; separar servidor seria o passo seguinte |

## 6. Pergunta em aberto

"Tudo guardado para sempre" conflita com dois prazos do plano (`docs/16`):

- **leitura bruta do RFID (`rfid_reads`): 90 dias**, com milhões de leituras por dia num prédio
  grande;
- **medições do agente (`monitor_samples`): 7 dias.**

Nos dois casos, o plano guarda para sempre o **resultado** (movimento do bem, agregado por hora) e
descarta o bruto. Se o bruto também tiver de ficar para sempre e ir para a auditoria, o volume muda
de ordem de grandeza. **A direção decide** antes da F2-03 e da FP-06.
