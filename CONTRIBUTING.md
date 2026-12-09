# Como contribuir com o SIGPAT

Vale para pessoas e para agentes de IA. As regras técnicas estão em [`AGENTS.md`](AGENTS.md);
aqui está o fluxo.

## Fluxo

1. **Pegue uma tarefa livre em [`ANDAMENTO.md`](ANDAMENTO.md)** — quem está chegando começa
   pelas marcadas 🟢. No primeiro commit da branch, mude a linha para
   `EM ANDAMENTO: <seu nome>, branch <nome>`, para ninguém fazer em dobro.
2. **Crie a branch** a partir da `main` atualizada:
   ```bash
   git switch main && git pull
   git switch -c feature/portal-rfid-salas
   ```
3. **Desenvolva** com commits pequenos. Rode `npm run lint`, `npm run typecheck` e `npm test`.
4. **Marque a tarefa como feita** (`[x]` e a data) no `ANDAMENTO.md`, no próprio PR.
5. **Abra o PR** para a `main`, preenchendo o modelo (o que muda, como testou, quem escreveu).
6. **CI verde + revisão humana** → merge (squash). A branch é apagada depois do merge.
   Mudança de tela ou de regra deve ser vista na **homologação**
   (<https://sigpat-hml.lidera.app.br>) antes do merge: quem tem acesso ao servidor publica a
   branch do PR com `bash deploy/publicar-hml.sh origin/<branch>`.
7. **Publicação** em produção é feita por quem tem acesso ao servidor, depois do merge, com
   `bash deploy/publicar.sh`. Merge não publica sozinho, e nada vai para a produção sem ter
   passado pela homologação.

## Nomes

| Tipo | Branch | Exemplo de commit |
| --- | --- | --- |
| Funcionalidade | `feature/<assunto>` | `Adiciona cadastro de prédios, andares e salas` |
| Correção | `fix/<assunto>` | `Corrige filtro de abrangência no relatório de frota` |
| Documentação | `docs/<assunto>` | `Documenta o fluxo de autorização de saída` |
| Manutenção | `chore/<assunto>` | `Atualiza Next.js para 15.5.x` |

## Trabalhando com IA

- **Uma IA por branch.** Duas IAs na mesma branch ao mesmo tempo se atropelam.
- Dê à IA a tarefa com o contexto: o item do plano, os arquivos envolvidos, o critério de pronto.
- A IA abre o PR e **diz que é IA** (e qual modelo). Quem revisa lê o código, não só o resumo.
- Desconfie de PR grande de IA. Peça para dividir.
- A IA não faz merge, não publica, não mexe em `deploy/` nem em segredos.

## Revisão — o que olhar sempre

- [ ] A consulta filtra por organização e respeita a abrangência?
- [ ] Tabela nova entrou em `DOMAIN_TABLES` (auditoria + guarda contra `DELETE`)?
- [ ] Tem teste que prova o comportamento novo (e o bug, se for correção)?
- [ ] Nenhum segredo, dump ou dado pessoal no diff?
- [ ] Nenhum código (nem modelo) vindo do GLPI ou do Zabbix, e os nomes deles fora das telas?
- [ ] Mexeu no diretório (FD)? Nenhum dado de domínio de cliente no git, e nenhuma escrita no AD fora da fila aprovada?
- [ ] Migração nova em vez de migração editada?
- [ ] O manual precisa mudar?

## Ambiente local

Ver [`README.md`](README.md#começando) e [`COMO-RODAR.md`](COMO-RODAR.md). Para os testes você
precisa de um PostgreSQL acessível em `DATABASE_URL`; eles criam o esquema `sigpat_test` e não
tocam os dados de desenvolvimento.
