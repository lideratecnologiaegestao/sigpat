# Máquina de Estados — Ativo

```mermaid
stateDiagram-v2
    [*] --> Cadastrado: criar ativo
    Cadastrado --> Disponível: pronto para uso
    Disponível --> EmUso: check-out
    EmUso --> Disponível: check-in
    Disponível --> Manutenção: enviar p/ manutenção
    EmUso --> Manutenção: falha em uso
    Manutenção --> Disponível: retorno OK
    Disponível --> Reservado: solicitação aprovada
    Reservado --> EmUso: retirada
    Reservado --> Disponível: cancelado
    EmUso --> Perdido: não devolvido / extraviado
    Disponível --> Baixado: baixa (doação/venda/sucata)
    EmUso --> Baixado: baixa direta
    Perdido --> Baixado: confirmada perda
    Manutenção --> Baixado: irreparável
    Baixado --> Desativado: soft-delete (deleted_at)
    Perdido --> Desativado: soft-delete
    Desativado --> Disponível: restaurar (auditado)
    Desativado --> [*]: purga (retenção + permissão)

    note right of Desativado
        "Nada é apagado": Desativado = deleted_at preenchido.
        Sempre restaurável; purga só administrativa e auditada.
    end note
```
