# Cloudflare e infraestrutura: configuração manual

O que o código **não** resolve e precisa ser configurado no painel da Cloudflare e no servidor.

## 0. Situação em 16/12/2026

A zona `lidera.app.br` está no plano **Free** e é compartilhada com outros sistemas. Por isso,
só foi aplicado o que pode ser restrito ao host `sigpat.lidera.app.br`. Ajustes que valem para a
zona inteira (WAF gerenciado, Bot Fight Mode, modo SSL) ficaram de fora de propósito: ligá-los
afeta webhooks, apps e portais dos outros sistemas.

| Item | Situação | Conferência feita de fora |
|---|---|---|
| TLS mínimo 1.2, Always Use HTTPS, HSTS | já estava assim | TLS 1.0/1.1 recusados; `http://` → 301; HSTS presente |
| Bloquear métodos fora de `GET, POST, HEAD, OPTIONS` (§3) | **aplicado** | PUT, DELETE e PATCH → 403; GET e HEAD → 200 |
| Bloquear `/api/cron/*` vindo de fora (§3) | **aplicado** | `POST /api/cron/run` → 403; o vigia interno continua respondendo `ok` |
| Limite de taxa em login, recuperação e entrada do app (§4) | **aplicado, com limite do Free** | 20 POSTs seguidos: os 3 últimos → 429; normal após 10 s |
| Ofuscação de e-mail desligada só no SIGPAT (19/12) | **aplicado** | regra lida de volta pela API; `/login` 200, sem `email-decode`; outros hosts sem mudança |
| Regra de cache (§5) | pendente | o token de API usado não tem permissão para regras de cache |
| Cache Deception Armor (§5) | indisponível | só nos planos pagos |
| WAF gerenciado, Bot Fight Mode (§3) | não aplicado | valem para a zona inteira; decidir junto com os outros sistemas |
| Zero Trust, alertas, Logpush (§7, §8) | não aplicado | dependem de decisão de quem opera |

Onde ficam as regras aplicadas, para conferir ou desfazer:

- **Security › WAF › Custom rules:** duas regras com o nome começando por `SIGPAT:`, ambas com
  `http.host eq "sigpat.lidera.app.br"` na expressão.
- **Security › WAF › Rate limiting rules:** o plano Free aceita **uma** regra só, e ela já
  protegia o login da plataforma. Os caminhos do SIGPAT entraram nela como um `or`, com o host
  na expressão. O limite é o da regra: 15 requisições por 10 s por IP, bloqueio de 10 s. A
  tabela do §4 vale para quando o plano permitir regras próprias.
- **Rules › Configuration Rules:** uma regra, `SIGPAT: sem ofuscação de e-mail (CSP com nonce)`,
  com `http.host eq "sigpat.lidera.app.br"`, que desliga a ofuscação de e-mail (ligada na zona). A
  ofuscação injeta `/cdn-cgi/scripts/…/email-decode.min.js` sem nonce, que a CSP com
  `'strict-dynamic'` barraria nas telas com e-mail (V2-CSP-01). Para desfazer, apague a regra; a
  fase não tinha nenhuma regra antes (19/12/2026).

O limite da própria aplicação (no banco, por IP e por conta) continua sendo a barreira principal.

As seções abaixo são a recomendação completa, na ordem sugerida.

## 1. Como o tráfego chega hoje

```
navegador ─► Cloudflare ─► túnel "sigpat" ─► sigpat-cloudflared ─► sigpat-nginx:80 ─► sigpat-app:3000
```

- A origem **não** tem porta exposta à internet: só o túnel a alcança.
- O nginx interno **reescreve** `X-Forwarded-For` e `X-Real-IP` com `CF-Connecting-IP`
  (`deploy/nginx/sigpat.conf`). O limite de tentativas da aplicação depende disso (SEC-39).
- **Manter assim.** Se um dia a porta 80/443 do servidor for exposta diretamente, o cliente
  passa a poder forjar o `CF-Connecting-IP`. Nesse caso é obrigatório restringir a origem aos
  IPs da Cloudflare ou voltar ao túnel.

## 2. SSL/TLS

| Ajuste | Valor |
|---|---|
| Modo de criptografia | **Full (strict)** (com o túnel, o trecho até a origem já é cifrado) |
| Versão mínima de TLS | **1.2** (1.3 habilitado) |
| Always Use HTTPS | **Ligado** |
| HSTS (Edge Certificates) | ligado, `max-age=31536000`, incluir subdomínios **só** se todos usam HTTPS; *preload* só com certeza |
| Automatic HTTPS Rewrites | ligado |

A aplicação também envia HSTS (`next.config.mjs`).

## 3. WAF

1. **Managed Rules:** ligar o *Cloudflare Managed Ruleset* e o *OWASP Core Ruleset*. Começar em
   **Log** por uma semana, conferir falsos positivos (uploads de foto, assinatura em base64,
   importação de CSV) e então passar a **Block**.
2. **Regras próprias (Custom Rules):**
   - bloquear métodos fora de `GET, POST, HEAD, OPTIONS`;
   - bloquear `/api/cron/*` vindo de fora: o agendador do servidor chama pela rede interna. Se
     precisar passar pela borda, permitir só o IP de saída do servidor;
   - desafio gerenciado (*Managed Challenge*) para países de onde nenhum cliente acessa, se fizer
     sentido para a base de clientes;
   - bloquear *user agents* de ferramentas de varredura conhecidas.
3. **Bot Fight Mode:** ligar, conferindo antes que o app SIGPAT Rede e os coletores RFID (que
   usam token) não são barrados. Se forem, criar exceção por caminho `/api/v1/*`.

## 4. Limite de taxa (Rate Limiting Rules)

Complementa o limite da aplicação (que está no banco, por IP e por conta):

| Caminho | Limite sugerido | Ação |
|---|---|---|
| `POST /login` (Server Action na página de login) | 20 por minuto por IP | Managed Challenge |
| `POST /recuperar` | 5 por minuto por IP | Block 10 min |
| `/api/v1/rede/entrar` | 10 por minuto por IP | Block 10 min |
| `/api/captura/*` | 60 por 15 min por IP | Block 15 min |
| `/api/*` (geral) | 300 por minuto por IP | Managed Challenge |

As Server Actions vão para o caminho da própria página (`POST /login` com o cabeçalho
`Next-Action`). A regra deve casar o caminho e o método, não um `/api`.

No plano Free a regra só aceita período e bloqueio de 10 s, e há uma regra por zona (ver §0).

## 5. Cache

- **Não** criar regra "Cache Everything" para o domínio do SIGPAT. As respostas autenticadas
  saem com `Cache-Control: no-store, private` (SEC-18), mas uma regra de cache forçada pode
  ignorar isso em alguns modos.
- Pode cachear: `/_next/static/*` (imutável, já vem com `max-age` longo) e `/favicon.ico`.
- *Cache Deception Armor:* ligar (planos pagos). No Free, o equivalente é uma regra de cache
  que ignora o cache para o host do SIGPAT, exceto `/_next/static/*` e `/favicon.ico`.

## 6. Cabeçalhos

A aplicação já envia CSP, `X-Frame-Options: DENY`, `nosniff`, `Referrer-Policy`,
`Permissions-Policy` e HSTS. Na Cloudflare:

- **não** ligar transformações que reescrevam o HTML (Rocket Loader, Email Obfuscation,
  Auto Minify de HTML): elas quebram a CSP;
- *Server-side Excludes* e *Hotlink Protection* são opcionais.

## 7. Acesso administrativo (Zero Trust)

- As telas da plataforma (`/config/backups`, `/config/organizacoes`, `/config/identidade`) já
  exigem super-admin. Como segunda barreira, dá para pôr esses caminhos atrás de uma política do
  **Cloudflare Access**, liberada só para os e-mails da administração.
- O SSH do servidor e o painel do banco ficam fora da internet (rede interna ou Access).

## 8. Registro e alerta

- *Security Events*: revisar semanalmente os bloqueios do WAF e do limite de taxa.
- *Notifications*: alerta de pico de 5xx na origem e de ataque DDoS (camada 7).
- Se o plano permitir, enviar os logs (Logpush) para guarda fora da Cloudflare, para a
  investigação de incidentes (INCIDENT_RESPONSE.md).

## 9. Servidor

- Segredos em `env/*.env` com permissão 600, fora do git e da imagem (já é assim).
- Imagem do contêiner sem as dependências de desenvolvimento (`npm prune --omit=dev`, SEC-45, PR #38).
- Usuário `node`, não root, no contêiner (já é assim).
- Atualizações do sistema e do Docker pelo processo da Fase 0.
