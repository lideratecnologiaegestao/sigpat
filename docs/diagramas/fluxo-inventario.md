# Fluxo — Inventário em Tempo Real

```mermaid
sequenceDiagram
    autonumber
    actor G as Gestor
    participant S as SIGPAT (server)
    participant DB as PostgreSQL
    actor O1 as Operador 1 (PWA)
    actor O2 as Operador 2 (PWA)
    participant WS as WebSocket (sala=sessão)

    G->>S: Abrir sessão (escopo: local/categoria)
    S->>DB: Calcula lista esperada (expected)
    S-->>G: Sessão aberta (N itens esperados)

    O1->>WS: Entrar na sessão
    O2->>WS: Entrar na sessão

    loop Contagem
        O1->>S: Escaneia etiqueta (code, local)
        S->>DB: Marca item found / moved / unexpected
        DB-->>S: ok
        S-->>WS: broadcast item_counted + progresso
        WS-->>O1: atualiza contadores
        WS-->>O2: atualiza contadores (evita recontar)
    end

    G->>S: Encerrar contagem -> conciliação
    S->>DB: Lista divergências (missing / unexpected / moved)
    G->>S: Ações (ajustar local / marcar perdido -> baixa / mover)
    S->>DB: Aplica ações (+ audit_log)
    G->>S: Fechar sessão
    S->>DB: Gera relatório (PDF) e status=closed
    S-->>G: Relatório de inventário
```
