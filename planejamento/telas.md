# Inventário Mestre de Telas — SIGPAT

Lista consolidada de todas as telas planejadas (detalhe em [docs/03](../docs/03-modulos-e-telas.md)).
Fases: 🟢 MVP · 🟡 Operação · 🔵 Ampliado · 🟣 Inteligência.

## Resumo
- **Total: ~72 telas** em 15 grupos.
- 🟢 Fase 1: 28 · 🟡 Fase 2: 26 · 🔵 Fase 3: 18 · 🟣 Fase 4: integrações.

| Grupo | Telas | Fase predominante |
|-------|-------|-------------------|
| A. Autenticação & Conta | A1–A8 (8) | 🟢 |
| B. Dashboard | B1–B3 (3) | 🟢/🟡 |
| C. Ativos Físicos | C1–C10 (10) | 🟢 |
| D. Softwares & Licenças | D1–D4 (4) | 🟡 |
| E. Almoxarifado/Consumíveis | E1–E6 (6) | 🟡 |
| F. Frota/Veículos | F1–F6 (6) | 🔵 |
| G. Bens Imóveis | G1–G3 (3) | 🔵 |
| H. Movimentações & Entrada/Saída | H1–H6 (6) | 🟢/🟡 |
| I. Inventário Tempo Real | I1–I5 (5) | 🟡 |
| J. Manutenção | J1–J4 (4) | 🟡/🔵 |
| K. Relatórios | K1–K5 (5) | 🟡/🔵 |
| L. Auditoria & Segurança | L1–L5 (5) | 🟢/🟡 |
| M. Configurações/Admin | M1–M18 (18) | 🟢/🟡 |
| N. Público (QR) | N1–N2 (2) | 🟡/🔵 |
| O. PWA Mobile | O1–O4 (4) | 🟡/🔵 |

## Telas do MVP (Fase 1) — construir primeiro
A1 Login · A2 2FA · A3 Recuperar senha · A4 Primeiro acesso · A5 Meu perfil · A7 Meus itens · A8 Trocar org ·
B1 Dashboard ·
C1 Lista de ativos · C2 Ficha do ativo · C3 Novo/Editar ativo · C4 Check-out · C5 Check-in · C7 Baixa · C8 Etiquetas ·
H1 Painel de movimentações · H2 Nova movimentação · H6 Termos ·
L1 Trilha de auditoria · L2 Lixeira lógica ·
K3 Relatório de auditoria ·
M1 Organizações · M2 Usuários · M3 Papéis & permissões · M4 Locais · M5 Departamentos · M6 Categorias · M7 Fabricantes · M8 Fornecedores · M9 Modelos · M10 Status.

> Observação: alguns cadastros base (M6–M10) são telas simples de CRUD reutilizando o mesmo template de listagem/ficha/formulário.
