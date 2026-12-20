# Isolamento entre organizações — revisão 2.0

Esta revisão parte do commit `94f5771`. Ela complementa [MULTI_TENANT_SECURITY.md](MULTI_TENANT_SECURITY.md),
que continua valendo para o modelo geral: a organização vem da sessão ou do token, o guarda
autoriza, e os serviços filtram por `organization_id`.

## 1. Tabelas

São 80 tabelas no schema; 73 têm `organization_id NOT NULL` e pertencem a uma organização. As outras
7 são:

| Tabela | Classe | Como fica isolada |
|---|---|---|
| `organizations` | plataforma | só `exigirPlataforma` altera; a própria organização só lê a si mesma |
| `app_settings` | plataforma | identidade visual global, protegida por `exigirPlataforma` (intencional) |
| `permissions` | catálogo global | lista de permissões, igual para todos; só o `db:permissoes` grava |
| `role_permissions` | vínculo | pendurada no papel; `setRolePermissions` confere o papel na organização, e a action recusa conceder o que o administrador não tem (PERF-05) |
| `user_roles` | vínculo | `salvarVinculo` confere usuário, papel e área na organização |
| `password_resets` | credencial | pendurada no usuário; ver [§9 da missão](SECURITY_HARDENING_V2.md) |
| `auth_limites` | infraestrutura | contadores de tentativa por chave (IP, conta); não guardam dado da organização |

As tabelas `kb_*` (manual de TI) têm `organization_id`, mas o conteúdo global é gravado só pelo
`db:guia`.

## 2. Mutações por id (UPDATE/DELETE)

**Como foi feito.** Um varredor localiza toda chamada `tx|db.update(...)`/`.delete(...)` do
Drizzle e lê o `WHERE`. Em 17/12/2026 havia 133 mutações, e 62 sem `organization_id` no `WHERE`.
Cada uma foi revisada pela origem do id:

| Resultado | Qtd. | Ação |
|---|---|---|
| Tabela da organização, id vindo de leitura já filtrada pela organização na mesma função/transação | 31 | **filtro acrescentado mesmo assim** (defesa em profundidade) |
| `seed-plano.ts` (roda dentro do app ao ligar a contabilidade) | 3 | **filtro acrescentado** |
| Catálogo global e scripts de manutenção (`guia-sistema`, `perfis`, seeds, `cifrar-segredos-2fa`) | 10 | exceção justificada |
| A credencial é a autoridade: sessão, token da API, dispositivo, instalação da Rede, captura, redefinição de senha, 2FA | 10 | exceção justificada |
| Tabelas sem `organization_id` (`organizations`, `app_settings`, `role_permissions`, `user_roles`) | 8 | isoladas pelo vínculo (§1) |

Nenhuma das 62 era explorável na forma atual: em todas, o id vinha de uma leitura filtrada. A
heurística original apontava 69 porque contava também leituras e `join`.

**Trava contra regressão.** O teste `tests/isolamento-mutacoes.test.ts` refaz a varredura a cada
execução. Ele lê do schema quais tabelas têm `organization_id`. Uma mutação nova sem o filtro, ou
uma exceção que mudou de quantidade, quebra a suíte. Aceita-se também um auxiliar que recebe a
organização como primeiro argumento (ex.: `veiculoDaOrg(org, id)`).

## 3. Camada reutilizável

Em `src/lib/da-organizacao.ts`:

| Função | Uso |
|---|---|
| `orgDoContexto(ctx)` | organização da operação, vinda da sessão ou do token; sem ela, a operação recusa |
| `existeNaOrganizacao` / `exigirDaOrganizacao(tabela, id, org, msg, tx)` | confere uma chave de apoio (desta organização, não desativada), dentro da transação |
| `exigirDestinatario` | destinatário polimórfico (pessoa, usuário, local, departamento, bem) |
| `exigirUmaLinha(linhas, msg)` | o UPDATE com `.returning()` mexeu em exatamente uma linha |

O guarda (`src/lib/guarda.ts`: `autorizar`, `recusaDeDestino`, `recusaDosItensDoKit`) continua
sendo a primeira barreira, nas actions. Esta camada é a segunda, no serviço, e vale para qualquer
chamador. Não há um segundo mecanismo de autorização: o serviço só confere a organização e a
integridade das referências, e as permissões continuam no guarda.

## 4. Achados desta revisão

| ID | Onde | Achado | Correção | Teste |
|---|---|---|---|---|
| V2-01..09 | frota | ver [SECURITY_HARDENING_V2.md](SECURITY_HARDENING_V2.md), grupo V2-FROTA | camada de serviço | `tests/integracao/frota-isolamento.test.ts` |
| V2-10 | `src/modules/escopo.ts` `adicionarRecorte` | o recorte do grupo aceitava local, departamento, empresa e categoria de outra organização; `recortesDoGrupo` fazia o `join` só pelo id e **exibia o nome** do registro alheio (enumeração por id, para quem tem `role:manage`) | as dimensões são conferidas na organização; os `join` exigem a mesma organização | `tests/integracao/recorte-isolamento.test.ts` |
| V2-11 | 34 mutações | sem `organization_id` no WHERE (seguras pela origem) | filtro acrescentado | `tests/isolamento-mutacoes.test.ts` |

## 5. Pendências deste eixo

- **Leituras e `join`.** A revisão desta etapa cobriu as mutações. Os `join` só por id ainda
  existem em telas de listagem. Eles só vazam se já houver referência cruzada gravada, e o
  [DATABASE_INTEGRITY.md](DATABASE_INTEGRITY.md) mede isso no banco. As FKs compostas
  ([RLS_MIGRATION_PLAN.md](RLS_MIGRATION_PLAN.md) e DATABASE_INTEGRITY.md) fecham a causa.
- **RLS** como segunda barreira no banco: ver RLS_MIGRATION_PLAN.md.
