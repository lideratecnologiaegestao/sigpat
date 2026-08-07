# 00 — Visão do Produto

## Nome
**SIGPAT — Sistema Integrado de Gestão de Patrimônio**
Código interno: `LD-SIG-PAT`.

## Propósito
Registrar, rastrear e controlar **todo o patrimônio** de uma organização ao longo de todo o ciclo de vida (aquisição → uso → manutenção → baixa), com controle de **entrada e saída**, **inventário em tempo real** e **auditoria completa** — nunca apagando dados, apenas desativando.

## Público-alvo (verticais)
O produto é **multi-organização** e se adapta ao vocabulário e às necessidades de cada vertical por meio de *perfis de organização*:

| Vertical | Uso típico | Termos/ajustes |
|----------|-----------|----------------|
| ⛪ **Igreja** | Instrumentos, som, mobiliário, veículos (vans/ônibus), imóveis (templos, salões), doações | "Departamento/Ministério" como setor; termo de responsabilidade para empréstimos |
| 🏫 **Escola** | Laboratórios, notebooks, projetores, biblioteca, frota escolar, imóveis, almoxarifado | "Setor/Turma"; controle de bens públicos; conformidade e patrimônio contábil |
| 🏢 **Empresa** | TI, ferramentas, frota, estoque/almoxarifado, licenças de software, ativos fixos | "Centro de custo/Departamento"; depreciação; licenças |

> O modelo escolhido é **multi-org na mesma instância** com administração central. Cada registro carrega `organization_id`; um super-admin enxerga todas as organizações, e usuários comuns veem apenas a sua.

## Personas
- **Administrador Geral** — configura organizações, papéis, categorias; enxerga tudo.
- **Gestor de Patrimônio** — cadastra bens, faz baixas, aprova solicitações, roda inventário.
- **Operador/Almoxarife** — registra entradas/saídas, movimenta estoque, faz contagem.
- **Colaborador** — solicita itens, aceita termos de responsabilidade, consulta o que está sob sua guarda.
- **Auditor** — acesso somente-leitura ao histórico e trilhas de auditoria.
- **Leitor público (QR)** — vê a ficha resumida de um bem via QR, sem login.

## Escopo do patrimônio gerido
1. **Ativos físicos identificáveis** (unitários, com nº de série/etiqueta): equipamentos, mobiliário, instrumentos.
2. **Softwares & licenças** (assentos, chaves, vencimento, conformidade).
3. **Almoxarifado / consumíveis** (por quantidade, com estoque mínimo e movimentações).
4. **Veículos / frota** (documentação, manutenção, abastecimento, motoristas).
5. **Bens móveis** (mobiliário, equipamentos móveis).
6. **Bens imóveis** (terrenos, edificações — com matrícula, área, valor venal, depreciação).
7. **Componentes/peças** e **acessórios** vinculáveis a ativos.

## Princípios de produto
1. **Nada é apagado.** Toda exclusão é lógica (soft-delete). Todo dado tem trilha.
2. **Auditável por padrão.** Quem, o quê, quando, de onde — em tudo.
3. **Rápido e acessível.** UI reativa, WCAG 2.2 AA, funciona no celular.
4. **Identificação física real.** QR, código de barras e RFID de fábrica.
5. **Tempo real.** Inventário e movimentações refletem no ato.
6. **Configurável, não programável.** Campos personalizados, categorias e fluxos sem tocar em código.
7. **Seguro.** RBAC fino, 2FA, segredos protegidos, LGPD.
8. **IA-nativo.** Operável e consultável por linguagem natural via MCP.

## Fora de escopo (v1)
- Módulo de helpdesk/tickets (integra-se, mas não substitui um ITSM).
- Folha/RH e contabilidade completa (apenas depreciação e valores patrimoniais).
- App nativo iOS/Android (usaremos **PWA** — instalável, com câmera e offline).

## Métricas de sucesso
- Tempo para cadastrar e etiquetar um bem < 60s.
- Inventário de uma sala de 100 itens < 10 min com leitor.
- 100% das operações sensíveis com trilha de auditoria.
- 0 exclusões físicas não autorizadas.
- Acessibilidade: auditoria WCAG 2.2 AA sem violações críticas.
