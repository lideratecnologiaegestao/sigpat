# SIGPAT — Riscos residuais depois do Hardening 2.0

Estado de 17/12/2026, ramo `security/hardening-v2`. Este documento não declara o sistema seguro:
lista o que se sabe que continua exposto, por que continua e o que fecharia cada ponto. A matriz
completa está em [SECURITY_REMEDIATION_MATRIX.json](SECURITY_REMEDIATION_MATRIX.json).

## 1. Enquanto o ramo não for publicado

Tudo o que a matriz chama de "corrigido" está corrigido **no ramo**. Na produção continuam valendo,
até a publicação:

| Item | O que segue aberto na produção hoje |
|---|---|
| V2-MFA-01 | a conta da plataforma entra só com a senha |
| V2-ARQ-02 | o teto de envios da captura por QR e por endereço não bloqueia |
| V2-RBAC-05, V2-AUTH-02 | organização desativada não barra o app de rede, os leitores nem o link de recuperação |
| V2-INT-01 | referências entre organizações sem FK composta (medido: 0 cruzadas hoje) |
| V2-AUD-02, V2-AUD-03 | sem os alertas novos; erro de consulta pode levar parâmetros ao log |
| V2-CONT-01 | contêineres sem `no-new-privileges`, `cap_drop` e limites |

A produção tem uma organização e uma conta (a da plataforma), sem dado de cliente: a exposição
real desses pontos hoje é baixa. Ela cresce no dia em que entrar o primeiro cliente.

## 2. Riscos que continuam depois de publicar

| ID | Risco | Gravidade | Por que continua | O que fecharia |
|---|---|---|---|---|
| V2-BKP-01, V2-BKP-05 | Perda do disco do `.4`, ou ransomware com acesso a ele, leva banco e backups juntos. Não há cópia fora nem imutável | alta | depende de credencial nova e de mudança no servidor | plano do BACKUP_RESILIENCE §4 |
| R-AUD-01 (V2-AUD-01) | Quem tem o superusuário do PostgreSQL pode desligar o gatilho e reescrever a trilha sem deixar prova | média | a cadeia de hash nunca foi implementada | migração da cadeia no banco de auditoria + âncora fora dele |
| V2-RLS-01 | O isolamento entre organizações depende só do código. Um `select` novo sem filtro de organização vaza | média | RLS global sem validar todos os fluxos está proibido | plano em fases do RLS_MIGRATION_PLAN; a trava estática de mutações (V2-11) cobre só gravações |
| V2-CSP-01 | `'unsafe-inline'` segue valendo em `script-src` até a troca | média | a missão proíbe tirá-lo sem provar o Next funcionando | relatos zerados no HML e na produção, depois a troca |
| superadministrador | A conta da plataforma enxerga e altera tudo, por desenho | média | é o modelo de operação | MFA obrigatório (V2-MFA-01), alertas de acesso por endereço novo e de backup baixado (V2-AUD-02) |
| V2-AUD-04 | Sem SMTP, nenhum alarme sai por e-mail; os alertas ficam no sino e no log | média | configuração de operação | `MAIL_*` e `SECURITY_ALARM_EMAIL` |
| V2-BKP-02 | Dumps em claro e legíveis por qualquer conta local do `.4` | média | o script é de todos os sistemas do servidor | `700`/`600` no script global, ou a cifra do plano |
| V2-BKP-03 | Os arquivos enviados não têm backup | média (latente) | produção sem arquivos hoje | plano do BACKUP_RESILIENCE §4 |
| R-AUD-02 | O papel da aplicação pode apagar um item da fila da auditoria antes do envio (janela de segundos) | baixa | o mesmo papel envia e grava | papel separado para o envio |
| R-API-01 | `/api/media` confere a organização, não a área: dentro da organização, quem sabe o número de um bem de outra área abre a foto dele | baixa | as telas filtram por área; a rota não | conferir o recorte na rota |
| V2-CF-02 | O HML é alcançável pela rede local sem o Cloudflare, com IP forjável | baixa (só HML) | o encaminhamento do HML passa pela porta 3140 | firewall: 3140 só para o `192.168.130.1` |
| V2-CF-04 | Os eventos de segurança da borda não foram verificados | baixa | o token não tem `Analytics:Read` | token próprio ou conferência no painel |
| V2-CF-01 | Sem `security.txt` | baixa | falta definir o contato | arquivo estático com o contato |
| V2-SUP-03 | 5 alertas do `npm audit`, todos de ferramentas de desenvolvimento | baixa | sem correção compatível | acompanhar as versões |
| zona | DNSSEC desligado, sem CAA, curinga `*.lidera.app.br`, SSL `full` | a avaliar | valem para todos os sistemas da zona | auditoria da zona `lidera.app.br` |

## 3. O que não foi testado

- Ensaio de carga no HML (V2-RES), por depender da publicação do ramo lá.
- Política CSP em observação com navegador real: só há teste de unidade do middleware.
- Restauração a partir de cópia externa: não existe cópia externa (V2-BKP-01).
- Comportamento dos limites de contêiner sob carga real: só `docker compose config`.
