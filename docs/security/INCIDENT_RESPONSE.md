# Resposta a incidentes de segurança

Roteiro para quando houver suspeita ou confirmação de incidente no SIGPAT. Vale para a equipe
técnica e para o encarregado de dados (DPO) da Lidera.

## 1. O que é incidente

- acesso de uma organização a dado de outra;
- conta tomada (senha, sessão ou 2FA comprometidos);
- vazamento de segredo (`AUTH_SECRET`, `CRON_SECRET`, `SEGREDO_2FA_CHAVE`, token da API v1, credencial do banco, chave do túnel);
- backup copiado por quem não devia;
- alteração indevida de patrimônio, termo ou trilha;
- indisponibilidade causada por ataque.

## 2. Papéis

| Papel | Responsabilidade |
|---|---|
| Quem detecta | registra o que viu (hora, tela, conta, evidência) e avisa o responsável técnico; não apaga nada |
| Responsável técnico | contém, investiga e corrige |
| Encarregado (DPO) | avalia o risco aos titulares, decide e conduz a comunicação à ANPD e aos titulares |
| Responsável pelo cliente | comunica a organização afetada |

## 3. Fases

### 3.1 Detectar e registrar
Fontes:
- trilha de auditoria (`/auditoria`, consultas registradas);
- eventos EXPORT (exportação de relatório, download de backup);
- logs do nginx e da aplicação (`[erro interno]`);
- painel da Cloudflare (WAF, picos de 4xx/5xx);
- alarme da fila da auditoria;
- CI de segurança (Gitleaks).

Abra um registro do incidente com data e hora, quem detectou, sistemas e organizações
possivelmente afetados e as evidências (capturas, linhas de log). **Preserve:** não apague logs,
linhas nem arquivos. A trilha é imutável por desenho.

### 3.2 Conter (primeiras horas)

| Situação | Ação |
|---|---|
| Conta tomada | desativar a conta (derruba sessões e tokens: SEC-06); redefinir a senha; o titular desliga o 2FA (pede a senha) e o cadastra de novo num aparelho seu |
| Sessões suspeitas em massa | girar o `AUTH_SECRET` (todas as sessões e desafios deixam de valer) e reiniciar a aplicação |
| Token de integração vazado | revogar o token em Configurações › Tokens da API (vale na hora) e emitir outro; revogar o aparelho ou a instalação do app Rede |
| `SEGREDO_2FA_CHAVE` vazada | quem tem o banco **e** a chave gera os códigos de 2FA: trocar a chave exige decifrar com a antiga e cifrar com a nova (script a escrever na hora, a partir de `db:cifrar-2fa`); mais simples, pedir a todos que recadastrem o autenticador |
| `SEGREDO_2FA_CHAVE` perdida | quem usa o autenticador entra pelo código de recuperação e recadastra; sem código, o administrador desliga o 2FA da conta |
| `CRON_SECRET` vazado | trocar e atualizar o agendador do servidor |
| Ataque de força bruta | regra de limite ou bloqueio na Cloudflare (CLOUDFLARE_HARDENING.md); o limite no banco já segura por conta e IP |
| Falha de código explorada | publicar a correção pelo fluxo normal (HML → produção) ou, se urgente, desligar a funcionalidade |

Os segredos ficam nos `env/*.env` do servidor. A troca é feita por quem opera o servidor, com
registro no incidente; nunca cole segredo em chamado, chat ou commit.

### 3.3 Investigar
- **Escopo:** quais organizações, quais titulares, que dados (categorias da LGPD), em que período.
- **Trilha:** filtre por ator, IP e tabela. A consulta à trilha também fica registrada.
- **Exportações:** eventos EXPORT de `relatorios` e downloads de backup.
- **Causa:** qual controle falhou. Relacione com o achado correspondente em SECURITY_AUDIT.md ou
  abra um novo.

### 3.4 Comunicar (LGPD)
- O DPO avalia se o incidente **pode acarretar risco ou dano relevante** aos titulares (LGPD
  art. 48).
- Se puder, a comunicação à **ANPD** e aos titulares segue o regulamento de comunicação de
  incidentes da ANPD (Resolução CD/ANPD nº 15/2024): prazo de **3 dias úteis** a partir do
  conhecimento, com complementação posterior permitida.
- A organização-cliente (controladora dos dados) é avisada **antes** ou junto, porque a
  comunicação aos titulares é dela. A Lidera atua como operadora.
- Conteúdo mínimo: natureza dos dados, titulares envolvidos, medidas de segurança, riscos e
  medidas de mitigação.

### 3.5 Recuperar
Corrigir, publicar pelo fluxo normal, conferir que o vetor foi fechado (teste automatizado novo),
reativar o que foi desligado e acompanhar por alguns dias.

### 3.6 Aprender
Registro final: linha do tempo, causa raiz, o que funcionou e o que não funcionou, e ações com
responsável. Atualize SECURITY_AUDIT.md, THREAT_MODEL.md e este roteiro.

## 4. Contatos

Mantenha a lista de contatos (responsável técnico, DPO, responsável de cada cliente) **fora do
repositório**, no cadastro interno da Lidera.

## 5. Avaliação pendente desta auditoria

O **SEC-11** permitia, até a correção, que o administrador de qualquer organização gerasse e
baixasse o backup do banco **inteiro**. Antes de considerar o assunto encerrado:

1. Consultar na trilha (ou nos logs do servidor) os downloads de `/api/backups/*` e as gerações
   de backup feitas por contas que **não** são super-admin.
2. Se houver algum, tratá-lo como incidente pelas fases acima: o backup contém hashes de senha e
   segredos TOTP de todas as organizações. As medidas são girar o `AUTH_SECRET`, pedir troca de
   senha e recadastro do 2FA, e o DPO avaliar a comunicação.
3. Registrar o resultado da consulta, mesmo que vazio, no PR #37.
