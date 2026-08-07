# 03 — Módulos & Telas (tela por tela)

Legenda de fase: 🟢 Fase 1 (MVP) · 🟡 Fase 2 · 🔵 Fase 3 · 🟣 Fase 4. Ver [roadmap](07-roadmap-fases.md).

Padrão de cada tela de listagem: **grid TanStack Table** (server-side: paginação, ordenação, filtros, busca, colunas configuráveis, seleção múltipla, ações em massa, exportar CSV/XLSX/PDF, densidade, salvar visão). Padrão de cada ficha: **abas** (Detalhes · Histórico · Anexos · Manutenção · Auditoria).

---

## A. Autenticação & Conta

| # | Tela | Fase | Descrição |
|---|------|------|-----------|
| A1 | **Login** | 🟢 | E-mail/usuário + senha, "lembrar-me", link recuperar, SSO/OAuth opcional |
| A2 | **2FA / TOTP** | 🟢 | Código do app autenticador; códigos de backup |
| A3 | **Recuperar senha** | 🟢 | Solicitar e redefinir por token |
| A4 | **Primeiro acesso / definir senha** | 🟢 | Convite por e-mail |
| A5 | **Meu perfil** | 🟢 | Dados, foto, idioma, tema, trocar senha, ativar 2FA |
| A6 | **Minhas notificações** | 🟡 | Central de notificações in-app |
| A7 | **Meus itens** | 🟢 | O que está sob minha guarda; aceitar/recusar termos |
| A8 | **Trocar organização** | 🟢 | Seletor de org (super-admin / multi-org) |

## B. Dashboard

| # | Tela | Fase | Descrição |
|---|------|------|-----------|
| B1 | **Dashboard principal** | 🟢 | Cards (total de ativos, em uso, disponíveis, manutenção, estoque baixo, garantias vencendo), gráficos (por categoria/local/status), atividade recente, atalhos |
| B2 | **Dashboard por vertical** | 🟡 | Widgets adaptados (igreja/escola/empresa) |
| B3 | **Alertas & pendências** | 🟡 | Fila de alertas: devoluções atrasadas, manutenções, documentos vencendo |

## C. Ativos Físicos (assets)

| # | Tela | Fase | Descrição |
|---|------|------|-----------|
| C1 | **Lista de ativos** | 🟢 | Grid completa, filtros por status/categoria/local/atribuição, busca, ações em massa (check-out, etiquetar, mover, baixar) |
| C2 | **Ficha do ativo** | 🟢 | Cabeçalho (foto, tag, status), abas: Detalhes · Histórico · Componentes · Licenças · Anexos · Manutenção · Auditoria; botões check-out/in, editar, etiqueta, QR |
| C3 | **Novo/Editar ativo** | 🟢 | Formulário com modelo→campos personalizados dinâmicos, validação Zod |
| C4 | **Check-out (entregar)** | 🟢 | Escolher destino (usuário/local/ativo), data prevista, termo/assinatura, redirecionamento |
| C5 | **Check-in (devolver)** | 🟢 | Local de retorno, estado, notas, foto |
| C6 | **Ações em massa** | 🟡 | Check-out/in, etiquetar, mover, mudar status, baixar em lote |
| C7 | **Baixa / Disposição** | 🟢 | Motivo (perda, doação, venda, sucata), aprovação, gera trilha (soft-delete + status archived) |
| C8 | **Etiquetas** | 🟢 | Gerar/imprimir etiqueta QR+barcode (layouts A4/rolo), selecionar template |
| C9 | **Importar (CSV)** | 🟡 | Upload, mapeamento de colunas, pré-visualização, relatório de erros |
| C10 | **Auditar ativo** | 🟡 | Confirmar existência/local, atualizar `last_audit_date` |

## D. Softwares & Licenças

| # | Tela | Fase | Descrição |
|---|------|------|-----------|
| D1 | **Lista de licenças** | 🟡 | Assentos totais/livres, vencimento, conformidade |
| D2 | **Ficha da licença** | 🟡 | Chave (mascarada/criptografada), assentos, atribuições a usuários/ativos |
| D3 | **Nova/Editar licença** | 🟡 | Fornecedor, custo, vencimento, manutenção |
| D4 | **Atribuir/Liberar assento** | 🟡 | Check-out/in de assento |

## E. Almoxarifado / Consumíveis

| # | Tela | Fase | Descrição |
|---|------|------|-----------|
| E1 | **Lista de consumíveis** | 🟡 | Saldo, mínimo, unidade, alertas de estoque baixo |
| E2 | **Ficha do consumível** | 🟡 | Saldo atual + **kardex** (entradas/saídas), gráfico |
| E3 | **Entrada de estoque** | 🟡 | NF, quantidade, custo, fornecedor |
| E4 | **Saída / Consumo** | 🟡 | Para quem/onde, quantidade, motivo |
| E5 | **Ajuste de inventário** | 🟡 | Acerto de saldo com justificativa (auditado) |
| E6 | **Acessórios** | 🟡 | Itens por quantidade, atribuíveis (mouse, cabos) |

## F. Frota / Veículos

| # | Tela | Fase | Descrição |
|---|------|------|-----------|
| F1 | **Lista de veículos** | 🔵 | Placa, tipo, motorista, hodômetro, documentos vencendo |
| F2 | **Ficha do veículo** | 🔵 | Dados, documentos (CRLV/seguro), abastecimentos, manutenções, condutor atual, histórico |
| F3 | **Novo/Editar veículo** | 🔵 | Cadastro completo |
| F4 | **Registrar abastecimento** | 🔵 | Odômetro, litros, valor, posto; calcula consumo médio |
| F5 | **Reserva/entrega de veículo** | 🔵 | Check-out para motorista, termo, retorno |
| F6 | **Documentos & vencimentos** | 🔵 | CRLV, seguro, multas, alertas |

## G. Bens Imóveis

| # | Tela | Fase | Descrição |
|---|------|------|-----------|
| G1 | **Lista de imóveis** | 🔵 | Tipo, matrícula, área, valor, ocupação |
| G2 | **Ficha do imóvel** | 🔵 | Dados, mapa (geo), documentos, depreciação, responsáveis, bens vinculados |
| G3 | **Novo/Editar imóvel** | 🔵 | Matrícula, IPTU, área, valores |

## H. Movimentações & Entrada/Saída

| # | Tela | Fase | Descrição |
|---|------|------|-----------|
| H1 | **Painel de movimentações** | 🟢 | Timeline unificada de tudo que entra/sai (todos os tipos) |
| H2 | **Nova movimentação** | 🟢 | Entrada, saída, transferência, entre locais/pessoas |
| H3 | **Terminal de entrada/saída (scan)** | 🟡 | Modo quiosque: leia a etiqueta → confirma entrada/saída rápida |
| H4 | **Solicitações** | 🟡 | Colaborador solicita item; gestor aprova/nega; vira movimentação |
| H5 | **Kits** | 🔵 | Montar conjunto e entregar/receber em bloco |
| H6 | **Termos de responsabilidade** | 🟢 | Lista de termos assinados/pendentes, PDF |

## I. Inventário em Tempo Real

| # | Tela | Fase | Descrição |
|---|------|------|-----------|
| I1 | **Sessões de inventário** | 🟡 | Criar contagem (por local/categoria/org), status, participantes |
| I2 | **Contagem ao vivo (mobile/PWA)** | 🟡 | Ler etiquetas com a câmera; itens encontrados/faltando/inesperados em tempo real; multiusuário |
| I3 | **Conciliação** | 🟡 | Divergências (faltas/sobras), ações (ajustar, mover, marcar perdido) |
| I4 | **Relatório de inventário** | 🟡 | Fechamento, PDF, assinaturas |
| I5 | **Mapa/Visão por local** | 🔵 | Distribuição de itens por local, ocupação |

## J. Manutenção

| # | Tela | Fase | Descrição |
|---|------|------|-----------|
| J1 | **Lista de manutenções** | 🟡 | Abertas, agendadas, concluídas, custos |
| J2 | **Ordem de manutenção** | 🟡 | Item, tipo, fornecedor, custo, datas, garantia, anexos |
| J3 | **Plano preventivo** | 🔵 | Recorrência por dias/km/horas; gera OS automática |
| J4 | **Agenda de manutenção** | 🔵 | Calendário de preventivas e vencimentos |

## K. Relatórios

| # | Tela | Fase | Descrição |
|---|------|------|-----------|
| K1 | **Central de relatórios** | 🟡 | Catálogo: inventário, depreciação, atividade, garantias, por local/categoria/pessoa, licenças |
| K2 | **Construtor de relatório** | 🔵 | Selecionar campos/filtros, salvar template, agendar envio |
| K3 | **Relatório de auditoria** | 🟢 | Trilha completa por item/usuário/período |
| K4 | **Exportações** | 🟡 | CSV/XLSX/PDF; agendadas por e-mail |
| K5 | **Etiquetas em lote** | 🟡 | Geração massiva de etiquetas |

## L. Auditoria & Segurança (telas)

| # | Tela | Fase | Descrição |
|---|------|------|-----------|
| L1 | **Trilha de auditoria** | 🟢 | Log imutável: quem/o quê/quando/de onde; diff old→new; filtros |
| L2 | **Itens desativados (lixeira lógica)** | 🟢 | Ver/restaurar soft-deletados; purga controlada por permissão |
| L3 | **Sessões & acessos** | 🟡 | Sessões ativas, tentativas de login, revogar |
| L4 | **Tokens de API** | 🟡 | Criar/revogar, escopos |
| L5 | **Webhooks & integrações** | 🔵 | Endpoints, eventos, entregas/retries |

## M. Configurações / Administração

| # | Tela | Fase | Descrição |
|---|------|------|-----------|
| M1 | **Organizações** | 🟢 | CRUD de orgs, tipo/vertical, logo, timezone, configurações |
| M2 | **Usuários** | 🟢 | CRUD, papéis, departamento, ativar/desativar, convidar |
| M3 | **Papéis & permissões** | 🟢 | Matriz recurso×ação, papéis do sistema e customizados |
| M4 | **Locais** | 🟢 | Árvore hierárquica de locais |
| M5 | **Departamentos/Setores** | 🟢 | Hierarquia organizacional |
| M6 | **Categorias** | 🟢 | Por tipo de item, exigir termo/EULA |
| M7 | **Fabricantes** | 🟢 | CRUD |
| M8 | **Fornecedores** | 🟢 | CRUD |
| M9 | **Modelos de ativo** | 🟢 | Modelo + fieldset + depreciação |
| M10 | **Status (rótulos)** | 🟢 | Rótulos de estado e cores |
| M11 | **Campos personalizados** | 🟡 | Fieldsets, tipos, validação, criptografia |
| M12 | **Depreciações** | 🟡 | Regras contábeis |
| M13 | **Etiquetas (templates)** | 🟡 | Layouts de etiqueta QR/barcode/RFID |
| M14 | **Notificações & e-mail** | 🟡 | Regras de alerta, SMTP, templates |
| M15 | **Aparência/Marca** | 🟡 | Logo, cores, tema por org |
| M16 | **Backup & retenção** | 🔵 | Agendamento, download, política de purga |
| M17 | **Importação/Exportação geral** | 🟡 | Ferramentas de migração (inclui migrar do Snipe-IT) |
| M18 | **Configurações de segurança** | 🟡 | Política de senha, 2FA obrigatório, IPs, CSP |

## N. Público / Sem login

| # | Tela | Fase | Descrição |
|---|------|------|-----------|
| N1 | **Consulta pública por QR** (`/p/[tag]`) | 🟡 | Ficha resumida do bem (só leitura) ao escanear |
| N2 | **Confirmação de recebimento** | 🔵 | Link para colaborador aceitar termo sem login pleno |

## O. PWA Mobile (app de campo)

| # | Tela | Fase | Descrição |
|---|------|------|-----------|
| O1 | **Home mobile** | 🟡 | Scan rápido, minhas tarefas, inventário |
| O2 | **Scanner universal** | 🟡 | Câmera lê QR/barcode → abre ação (consultar, check-in/out, inventariar, mover) |
| O3 | **Inventário offline** | 🔵 | Fila local, sincroniza ao reconectar |
| O4 | **Captura de foto/assinatura** | 🟡 | Anexos e assinatura de termo no celular |

---

## Contagem de telas por fase
- 🟢 **Fase 1 (MVP):** ~28 telas — núcleo de ativos, movimentação, usuários, auditoria, soft-delete, etiquetas, dashboard.
- 🟡 **Fase 2:** ~26 telas — licenças, almoxarifado, inventário tempo real, manutenção, relatórios, PWA, campos personalizados.
- 🔵 **Fase 3:** ~18 telas — frota, imóveis, preventiva, construtor de relatórios, webhooks, offline.
- 🟣 **Fase 4:** integrações avançadas (RFID portais, IA/MCP em produção, BI).

**Total planejado: ~72 telas** (ver [inventário mestre](../planejamento/telas.md)).
