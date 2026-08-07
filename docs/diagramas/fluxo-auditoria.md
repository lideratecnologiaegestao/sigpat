# Fluxo — Auditoria & Soft-delete ("nada é apagado")

```mermaid
flowchart TD
    App[App: Server Action/Service] --> Ctx[SET LOCAL app.current_user_id / request_id / client_ip]
    Ctx --> Op{Operação}

    Op -->|INSERT| I1[INSERT na tabela]
    Op -->|UPDATE| U1[UPDATE na tabela]
    Op -->|Desativar| D1[UPDATE set deleted_at, deleted_by]
    Op -->|DELETE físico| H1{allow_purge = on?}

    H1 -->|Não| Guard[Trigger BEFORE DELETE bloqueia -> ERRO]
    H1 -->|Sim + permissão purge| P1[DELETE permitido]

    I1 --> T[(Trigger AFTER: audit.log_change)]
    U1 --> T
    D1 --> T
    P1 --> T

    T --> J[(audit_log: action, old_data, new_data, changed_fields, actor, ip, request_id)]
    J --> Imm{audit_log é append-only}
    Imm -->|REVOKE UPDATE/DELETE + trigger de bloqueio| Safe[Trilha imutável]

    D1 --> View[Listas filtram deleted_at IS NULL]
    D1 --> Trash[Lixeira lógica: ver/restaurar]
    Trash --> Restore[Restaurar -> deleted_at = NULL -> action RESTORE]
    Restore --> T

    Guard --> App
```

## Regras-chave
- Aplicação **nunca** faz hard-delete: usa desativação (soft-delete).
- Trigger de banco é a **rede de segurança**: bloqueia DELETE físico não autorizado.
- `audit_log` não pode ser alterado nem apagado (append-only).
- Restaurar e purgar são ações auditadas e sob permissão.
