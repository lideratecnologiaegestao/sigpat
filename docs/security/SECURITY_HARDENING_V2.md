# SIGPAT — Hardening de segurança 2.0

Esta etapa consolida as auditorias black box e white box e as verificações independentes
feitas sobre o commit `94f57711df3671f54dccb46173cc924309153a89`.

| | |
|---|---|
| Branch | `security/hardening-v2` |
| SHA inicial | `94f57711df3671f54dccb46173cc924309153a89` (main em 17/12/2026) |
| SHA final | _a preencher no fechamento_ |
| Matriz de achados | [SECURITY_REMEDIATION_MATRIX.json](SECURITY_REMEDIATION_MATRIX.json) |

Regras desta etapa:

- só dados fictícios, no ambiente local e no HML;
- nenhuma migration destrutiva e nenhuma mudança em produção sem aprovação;
- nenhum controle desligado para um teste passar;
- um commit por grupo de alterações.

## Checklist de progresso

Este checklist é atualizado a cada commit.

### P0

- [x] **Frota, camada de serviço** (§3 da missão): commit `V2-FROTA`, testes em `tests/integracao/frota-isolamento.test.ts`
- [x] **Auditoria multi-tenant global** (§4): mutações revisadas uma a uma, filtro em 34, V2-10 corrigido, trava estática. Ver [TENANT_ISOLATION_V2.md](TENANT_ISOLATION_V2.md)
- [x] **Integridade no PostgreSQL** (§5): HML e produção medidos sem alterar nada (0 cruzadas, 0 órfãs); 80 FKs compostas (migração 0043) com rollback. Ver [DATABASE_INTEGRITY.md](DATABASE_INTEGRITY.md). Falta aplicar no HML e na produção
- [ ] Autorização e RBAC: deny-by-default, separação plataforma × organização, testes de regressão (§7)
- [ ] Credenciais, sessões e incidentes: rotação, revogação seletiva e global, revisão de SEC-10/11/13/14/20 (§2)

### P1

- [ ] RLS: prova de conceito progressiva (§6)
- [ ] Autenticação avançada: senha, MFA de superadmin, sessão, Argon2, RFC 6238 (§8)
- [ ] Recuperação de senha (§9)
- [ ] APIs e integrações, inventário de `src/app/api` (§10)
- [ ] CSP e navegador (§11)
- [ ] Arquivos (§12)
- [ ] Dependências e supply chain (§13)
- [ ] Contêineres (§14)
- [ ] Cloudflare (§15)
- [ ] Auditoria e alertas (§16)
- [ ] Backup e ransomware (§17)

### P2

- [ ] Resiliência e observabilidade (§18)

## Como rodar os testes de integração fora da CI

A CI sobe um `postgis/postgis:17-3.6` próprio. Fora dela, use qualquer Postgres descartável e
nunca o banco de um ambiente:

```bash
DATABASE_URL=postgres://sigpat:sigpat@127.0.0.1:55432/sigpat SIGPAT_TESTE_BANCO=1 \
AUTH_SECRET=teste-somente-local-xxxxxxxxxxxxxxxxxxxxxxxx CRON_SECRET=teste NODE_ENV=test \
  npx vitest run tests/integracao
```

Os testes criam e recriam o esquema `sigpat_test`.

## Registro por grupo

### V2-FROTA: defesa em profundidade na frota

**Origem.** O achado WB-01 da auditoria white box apontava `registrarSeguro` e
`registrarDocumento` sem conferência de organização na camada de serviço. As actions já chamam
`autorizar`, então o veículo em si estava protegido pela action. A revisão completa achou, porém,
falhas exploráveis **pela própria action**:

| ID | Achado | Explorável pela UI? |
|---|---|---|
| V2-01 | `registrarSeguro` e `registrarPeca` gravavam o `supplierId` do formulário sem conferir a organização; a action também não conferia | **Sim**: fornecedor de outra organização ligado à apólice ou à peça |
| V2-02 | `registrarPeca` aceitava `manutencaoId` de outra organização ou de outro veículo | **Sim**, pelo campo do formulário |
| V2-03 | `registrarSaida` gravava o `locationId` do formulário sem conferir a organização | **Sim** |
| V2-04 | Uma viagem **cancelada** podia ser "devolvida" depois: o retorno só olhava `retorno_em`, e o cancelamento não o preenche. O hodômetro e a situação do veículo mudavam | **Sim**, para quem tem `trip:checkin` |
| V2-05 | O condutor desativado (pessoa inativa ou usuário excluído) ainda podia sair com veículo | **Sim** |
| V2-06 | Os `UPDATE` em `vehicles` filtravam só pelo `id`, sem organização nem conferência das linhas alteradas | Não diretamente; defesa em profundidade (WB-01) |
| V2-07 | `trocasPendentes` fazia o `join` com `vehicles` só pelo id | Só se já existisse referência cruzada; defesa em profundidade |
| V2-08 | `createVehicle` e `updateVehicle` não conferiam categoria, subcategoria, local e conta contábil no serviço | A action confere o escopo; o serviço passa a conferir a organização |
| V2-09 | Sem trava, saída, retorno e cancelamento concorrentes liam o veículo fora da transação | Concorrência |

**Correção.**

- `src/lib/da-organizacao.ts` ganhou `orgDoContexto(ctx)`: sem organização no contexto, a operação
  não roda. Ganhou também `exigirUmaLinha(linhas)`, que confere a linha efetivamente alterada.
- Em `src/modules/frota.ts` e `src/modules/vehicles.ts`, toda gravação roda dentro de `withAudit`:
  - lê e trava o veículo da organização (`for update`) e recusa registro desativado;
  - confere fornecedor, ordem de manutenção (do mesmo veículo), local, condutor (ativo), categoria,
    subcategoria e conta contábil com `exigirDaOrganizacao(..., tx)`;
  - faz `UPDATE` com `organization_id` e `deleted_at is null` e confere a linha alterada.
- O retorno e o cancelamento exigem a viagem `em_andamento`.

Qualquer recusa desfaz a transação inteira.

**Teste.** `tests/integracao/frota-isolamento.test.ts`, 15 testes com duas organizações fictícias,
chamando os serviços sem passar por action. Contra o código anterior, 13 falham; com a correção,
os 15 passam, junto com os testes de frota que já existiam.
