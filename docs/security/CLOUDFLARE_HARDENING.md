# Cloudflare e infraestrutura: configuração manual

O que o código **não** resolve e precisa ser configurado à mão no painel da Cloudflare e no
servidor. Nada disto foi aplicado por esta branch: cada item é uma recomendação para quem opera,
com a ordem sugerida.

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

## 5. Cache

- **Não** criar regra "Cache Everything" para o domínio do SIGPAT. As respostas autenticadas
  saem com `Cache-Control: no-store, private` (SEC-18), mas uma regra de cache forçada pode
  ignorar isso em alguns modos.
- Pode cachear: `/_next/static/*` (imutável, já vem com `max-age` longo) e `/favicon.ico`.
- *Cache Deception Armor:* ligar.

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
