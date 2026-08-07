# Diagrama — Arquitetura do Sistema

```mermaid
flowchart TB
    subgraph Client["Clientes"]
        Web["Navegador (Next.js RSC)"]
        PWA["PWA Mobile (scanner/inventário)"]
        Reader["Leitores RFID / Portais / Handheld"]
        Ext["Integrações externas / API"]
    end

    subgraph Edge["Next.js 15 (App Router)"]
        MW["Middleware (RBAC coarse, org)"]
        RSC["Server Components / Pages"]
        SA["Server Actions (Zod + RBAC)"]
        RH["Route Handlers /api/v1 + SSE/WS"]
    end

    subgraph Core["Domínio"]
        SVC["Services (modules/*)"]
        RBAC["RBAC + assertCan"]
        EVT["Eventos de domínio"]
    end

    subgraph Data["Dados"]
        DRZ["Drizzle ORM"]
        PG[("PostgreSQL 18")]
        AUD[("audit_log (append-only, particionado)")]
        RLS["RLS por organization_id"]
    end

    subgraph Async["Assíncrono"]
        MQ["BullMQ + Redis"]
        WK["Workers: alertas, PDF, webhooks, relatórios"]
    end

    subgraph Files["Arquivos"]
        S3["S3/MinIO (fotos, anexos, PDFs)"]
    end

    subgraph AI["IA (MCP)"]
        MCPd["MCP Domínio"]
        MCPv["MCP Dev"]
    end

    Web --> MW --> RSC
    Web --> SA
    PWA --> RH
    Reader --> RH
    Ext --> RH
    RSC --> SVC
    SA --> RBAC --> SVC
    RH --> SVC
    SVC --> DRZ --> PG
    PG -. triggers .-> AUD
    PG --- RLS
    SVC --> EVT --> MQ --> WK
    WK --> S3
    WK --> PG
    SVC --> S3
    MCPd -. tools .-> RH
    MCPv -. scaffolding .-> Core
```
