# 05 — Identificação Física: QR Code, Código de Barras e RFID

O SIGPAT trata a identificação física como recurso de **primeira classe** (tabela `asset_tags` polimórfica + histórico `tag_scans`). Um mesmo item pode ter várias etiquetas (ex.: QR impresso + tag RFID).

## 1. Tipos suportados

| Tipo | Uso | Tecnologia |
|------|-----|-----------|
| **QR Code** | Etiqueta impressa; leitura por celular; consulta pública | `qrcode` (geração), câmera + `@zxing/browser` (leitura) |
| **Código de barras** | Compatibilidade com leitores existentes; itens/almoxarifado | `bwip-js` (Code128, EAN-13, DataMatrix), leitores USB HID |
| **RFID UHF (Gen2)** | Inventário em massa, portais de entrada/saída | Leitores fixos/handheld publicam via API `/api/scan` |
| **RFID HF / NFC** | Aproximação (crachá, patrimônio próximo) | Leitor NFC/handheld |

## 2. Geração de etiquetas
- **Templates configuráveis** (tela M13): tamanho (A4 folha, rolo térmico 50×30mm etc.), campos (nome, tag, QR, barcode, logo, local).
- Renderização em **PDF** via `@react-pdf/renderer`; QR e barcode embutidos como imagem.
- **Impressão em lote** (tela K5): selecionar N ativos → 1 PDF paginado.
- Cada etiqueta gera um `code` único (uuid/curto) gravado em `asset_tags` com `is_primary`.

## 3. Leitura
### Por celular (PWA — telas O1/O2)
- **Scanner universal**: abre a câmera, decodifica QR/barcode e resolve o `code` → abre a ação contextual:
  - **Consultar** (ficha), **Check-out/Check-in**, **Inventariar**, **Mover**, **Manutenção**.
- Cada leitura grava em `tag_scans` (quem, quando, onde/geo, propósito, origem).

### Por leitor USB (HID)
- Leitores de código de barras funcionam como "teclado": o campo de busca global aceita o código e resolve o item.

### Por RFID / portais fixos (telas F/entrada-saída)
- Leitores UHF publicam leituras em lote no endpoint `POST /api/scan` (token assinado). O sistema:
  - Concilia com a sessão de inventário ativa (tempo real), **ou**
  - Registra **entrada/saída automática** ao passar por um portal (local associado ao leitor).

## 4. Fluxos habilitados
- **Entrada/Saída rápida (quiosque, H3)**: leia a etiqueta → confirma quem leva → termo → pronto.
- **Inventário em massa (I2)**: percorre a sala com handheld UHF; itens aparecem "encontrados" em tempo real; faltas ficam destacadas.
- **Consulta pública (N1)**: qualquer pessoa escaneia o QR e vê a ficha resumida (sem dados sensíveis) — útil para conferência.
- **Antifurto/portal**: item sem autorização cruzando o portal gera alerta.

## 5. Regras & segurança
- `code` único **entre itens ativos** (índice parcial `WHERE active`).
- Reetiquetagem preserva histórico (etiqueta antiga vira `active=false`, nova entra; tudo em `audit_log`).
- Endpoint de scan protegido por **token do dispositivo** (escopo `scan`), rate-limited, com `device_id`.
- Leitura pública (QR) expõe apenas campos marcados como públicos no modelo.

## 6. Dependências técnicas
`qrcode`, `bwip-js`, `@zxing/browser` (ou `html5-qrcode`), `@react-pdf/renderer`. Suporte a Web NFC onde disponível (Android/Chrome). Leitores UHF via SDK do fabricante → gateway HTTP → `/api/scan`.
