# Fluxo — Check-out / Check-in (entrega e devolução)

```mermaid
flowchart TD
    Start([Operador inicia]) --> Scan{Como identificar o item?}
    Scan -->|Escanear QR/barcode| Resolve[Resolve etiqueta -> item]
    Scan -->|Buscar na lista| Resolve
    Resolve --> Check{Item disponível?}
    Check -->|Não: em uso/manutenção| Block[Bloqueia + mostra motivo]
    Check -->|Sim| Dest[Escolhe destino: usuário/local/ativo]
    Dest --> Term{Categoria exige termo?}
    Term -->|Sim| Sign[Colaborador aceita/assina termo -> PDF]
    Term -->|Não| Save
    Sign --> Save[Grava MOVEMENT checkout + acceptance]
    Save --> Upd[Atualiza asset: assigned_to, last_checkout, expected_checkin]
    Upd --> Audit[(Trigger -> audit_log)]
    Upd --> Notify[Evento -> notifica responsável]
    Notify --> End([Concluído])

    Block --> End

    subgraph Devolucao["Check-in (devolução)"]
        R1([Devolver]) --> R2[Escaneia/seleciona item]
        R2 --> R3[Local de retorno + estado + foto/nota]
        R3 --> R4[Grava MOVEMENT checkin]
        R4 --> R5[Limpa assigned_to, seta last_checkin]
        R5 --> R6[(Trigger -> audit_log)]
        R6 --> R7{Estava atrasado?}
        R7 -->|Sim| R8[Registra ocorrência]
        R7 -->|Não| R9([Concluído])
        R8 --> R9
    end
```
