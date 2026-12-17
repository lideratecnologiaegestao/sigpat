# SIGPAT — Checklist de publicação do Hardening 2.0

Ramo `security/hardening-v2`. Primeiro HML, depois produção, e a produção só com aprovação.
Publicação sempre pelos scripts (`deploy/publicar-hml.sh <ref>`, `deploy/publicar.sh`), que
fazem a cópia do banco, as migrações, os gatilhos, as permissões, o guia e o `db:cifrar-2fa`.

## 1. Antes do HML

- [ ] CI verde no ramo (tsc, eslint, unitários, integração com banco de auditoria).
- [ ] Conferir que a `SEGREDO_2FA_CHAVE` do HML existe (só o tamanho).
- [ ] Avisar quem usa o HML:
  - a conta da plataforma vai pedir o cadastro do autenticador (V2-MFA-01);
  - senha nova passa a exigir 12 caracteres (V2-AUTH-01).

## 2. Publicação no HML

- [ ] `bash deploy/publicar-hml.sh <sha>`, que aplica a migração **0043** (FKs compostas).
- [ ] Conferir no log da publicação: 0043 aplicada; `VALIDATE` sem erro.
- [ ] `docker compose ps`: app, envio da auditoria, nginx de pé, `healthy`.
- [ ] `docker inspect`: `no-new-privileges` e `CapDrop: [ALL]` no app e no envio (V2-CONT).

## 3. Validação no HML

- [ ] Entrar com uma conta comum: login, 2ª etapa quando houver, bens, inventário, captura por QR, relatórios, painel.
- [ ] Conta da plataforma: é levada a Segurança da conta; cadastrar o autenticador; as telas de plataforma abrem depois disso.
- [ ] Captura por QR: o 7º envio no mesmo QR é recusado (V2-ARQ-02).
- [ ] CSP em observação:
  - [ ] o cabeçalho `Content-Security-Policy-Report-Only` sai com nonce;
  - [ ] navegar pelas telas da lista acima;
  - [ ] `docker logs sigpat-hml-app 2>&1 | grep csp-relato` e investigar cada relato.
- [ ] Alertas: o vigia segue sem falha (`systemctl status sigpat-auditoria-vigia@sigpat-hml`). Errar a senha 5 vezes numa conta de teste gera um alerta no sino da plataforma.
- [ ] Saúde:
  - [ ] `/api/saude` responde `ok`;
  - [ ] `/api/saude/pronto` e `/api/saude/metricas`, de dentro do contêiner, com o segredo.
- [ ] Ensaio de carga controlado (V2-RES):
  - no máximo 20 usuários simultâneos por 5 min;
  - parar se o p99 passar de 5 s, se aparecer 5xx ou se a memória passar de 80% do teto.
- [ ] Backup do dia seguinte inclui `sigpat_hml` e `sigpat_auditoria_hml` sem falha.

## 4. Antes da produção (com aprovação)

- [ ] **Avisar o responsável:** a única conta da produção é a da plataforma, sem autenticador. Depois da publicação, ela só faz operação de plataforma depois de cadastrar o 2FA em Segurança da conta. Ter o celular com o aplicativo autenticador à mão.
- [ ] Cópia da `SEGREDO_2FA_CHAVE` da produção guardada no cofre. Sem ela, o 2FA só volta pelos códigos de recuperação.
- [ ] Decidir e, se for o caso, configurar:
  - [ ] `MAIL_*` e `SECURITY_ALARM_EMAIL` (V2-AUD-04);
  - [ ] o contato do `security.txt` (V2-CF-01).

## 5. Publicação na produção

- [ ] `bash deploy/publicar.sh`. Conferir a cópia `copias/sigpat-antes-*.dump` e a 0043 no log.
- [ ] `https://sigpat.lidera.app.br/login` responde 200, com `Content-Security-Policy-Report-Only`.
- [ ] Entrar com a conta da plataforma e cadastrar o autenticador.
- [ ] O vigia de 5 min segue sem falha; `docker logs sigpat-app 2>&1 | grep -E 'alerta-seguranca|csp-relato'`.

## 6. Depois

- [ ] Alguns dias sem relato de CSP → commit próprio trocando a política (V2-CSP-01).
- [ ] Decidir o plano de backup externo (BACKUP_RESILIENCE §4).
- [ ] Rollback da 0043, se necessário: `deploy/rollback/0043_fks_compostas_da_organizacao.down.sql`.
