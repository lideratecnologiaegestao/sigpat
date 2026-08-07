# Diagrama ER (simplificado)

> Todas as entidades de domínio têm: `organization_id, created_at, updated_at, created_by, updated_by, deleted_at, deleted_by`.

```mermaid
erDiagram
    ORGANIZATIONS ||--o{ USERS : tem
    ORGANIZATIONS ||--o{ LOCATIONS : tem
    ORGANIZATIONS ||--o{ DEPARTMENTS : tem
    USERS ||--o{ USER_ROLES : possui
    ROLES ||--o{ USER_ROLES : atribui
    ROLES ||--o{ ROLE_PERMISSIONS : concede
    PERMISSIONS ||--o{ ROLE_PERMISSIONS : em

    CATEGORIES ||--o{ ASSET_MODELS : classifica
    MANUFACTURERS ||--o{ ASSET_MODELS : fabrica
    ASSET_MODELS ||--o{ ASSETS : modela
    DEPRECIATIONS ||--o{ ASSET_MODELS : deprecia
    STATUS_LABELS ||--o{ ASSETS : estado
    LOCATIONS ||--o{ ASSETS : abriga
    SUPPLIERS ||--o{ ASSETS : fornece

    ASSETS ||--o{ ASSET_TAGS : identifica
    VEHICLES ||--o{ ASSET_TAGS : identifica
    CONSUMABLES ||--o{ ASSET_TAGS : identifica
    REAL_ESTATE ||--o{ ASSET_TAGS : identifica
    ASSET_TAGS ||--o{ TAG_SCANS : lida

    ASSETS ||--o{ MOVEMENTS : movimenta
    MOVEMENTS ||--o| CHECKOUT_ACCEPTANCES : gera
    CONSUMABLES ||--o{ STOCK_MOVEMENTS : kardex

    ASSETS ||--o{ MAINTENANCES : recebe
    VEHICLES ||--o{ MAINTENANCES : recebe
    VEHICLES ||--o{ VEHICLE_FUELINGS : abastece

    LICENSES ||--o{ LICENSE_SEATS : assentos
    ASSETS ||--o{ COMPONENT_ASSETS : usa
    COMPONENTS ||--o{ COMPONENT_ASSETS : compoe

    INVENTORY_SESSIONS ||--o{ INVENTORY_COUNTS : conta

    ORGANIZATIONS ||--o{ AUDIT_LOG : registra
    ORGANIZATIONS ||--o{ REQUESTS : recebe
    ORGANIZATIONS ||--o{ NOTIFICATIONS : envia
```
