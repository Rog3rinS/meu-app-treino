# Arquitetura do app (atual)

Este documento descreve a arquitetura atual do app com foco em: navegação, auth, WatermelonDB (multi-usuário via `user_id`) e sync via Supabase RPC.

## Visão por camadas

```mermaid
flowchart TB
  subgraph UI[UI / Rotas (expo-router)]
    Root[app/_layout.tsx\nRootLayout + AuthGate + SideEffects]
    Tabs[app/(tabs)/_layout.tsx\nSwipe Tabs (PagerView)]
    Home[app/(tabs)/index.tsx\nHome (Rotinas)]
    Profile[app/(tabs)/profile.tsx\nPerfil]
    RoutineCreate[app/routine/create.tsx\nCriar/Editar Rotina]
    Session[app/session/[id].tsx\nSessão]
    History[app/history/*\nHistórico]
    Analytics[app/analytics/*\nAnalytics]
    Measurements[app/measurements/*\nMedidas]
    Pro[app/pro/*\nPro tools]

    Root --> Tabs
    Tabs --> Home
    Tabs --> Profile
    Home --> RoutineCreate
    Home --> Session
    Home --> History
    Home --> Analytics
    Home --> Measurements
    Home --> Pro
  end

  subgraph Services[Services / Estado / Side-effects]
    Auth[src/services/auth.ts\nuseAuth + signIn/out]
    Supabase[src/services/supabase.ts\ncreateClient + session]
    Sync[src/services/sync.ts\nWatermelon synchronize + RPC]
    ProHyd[src/services/proHydrator.ts\nHidrata is_pro]
    Prefs[src/services/preferences.ts\nPreferências]
  end

  subgraph DB[Local DB (WatermelonDB)]
    DBInit[src/db/index.ts\nSQLiteAdapter + migrations]
    Schema[src/db/schema.ts\nSchema v4]
    Migrations[src/db/migrations.ts\nMigrations -> v4]
    Models[src/db/models/*\nRoutine/Session/Set/Measurement/Profile]
    Ownership[src/db/ownership.ts\nrequireUserId + whereUserId]
    Claim[src/db/claimLegacyOwnership.ts\nClaim legacy user_id]
  end

  Root --> Auth
  Auth --> Supabase
  Root --> Sync
  Root --> ProHyd
  Root --> Prefs

  Sync --> Supabase
  Sync --> DBInit

  DBInit --> Schema
  DBInit --> Migrations
  DBInit --> Models

  Home --> DBInit
  Profile --> DBInit
  RoutineCreate --> DBInit
  Session --> DBInit
  History --> DBInit
  Analytics --> DBInit
  Measurements --> DBInit
  Pro --> DBInit

  RoutineCreate --> Ownership
  Session --> Ownership
  Measurements --> Ownership
  Home --> Ownership
  History --> Ownership
  Analytics --> Ownership
  Pro --> Ownership

  Root --> Claim
```

## Fluxo principal (login → uso → sync)

```mermaid
sequenceDiagram
  autonumber
  participant User as Usuário
  participant UI as UI (expo-router)
  participant Auth as Auth (src/services/auth.ts)
  participant Claim as Claim Legacy (src/db/claimLegacyOwnership.ts)
  participant DB as WatermelonDB
  participant Sync as Sync (src/services/sync.ts)
  participant SB as Supabase (Auth + RPC)

  User->>UI: Abre o app
  UI->>Auth: useAuth() hidrata sessão
  alt Não logado
    UI->>UI: AuthGate -> router.replace('/auth')
  else Logado
    UI->>Claim: Uma vez por userId: anexar dados antigos (user_id)
    Claim->>DB: Atualiza rows sem user_id + garante profiles row
    UI->>UI: AuthGate -> router.replace('/(tabs)')
    UI->>DB: Queries filtradas por user_id
    opt Usuário cria dados
      UI->>DB: create(...) com user_id + created_at/updated_at
    end
    opt Pro + auto-sync
      UI->>Sync: syncIfPro()
      Sync->>SB: rpc('pull_changes') / rpc('push_changes')
      Sync->>DB: aplica changes (Watermelon sync)
    end
  end
```

## Regras de ownership (anti "dados órfãos")

- Toda tabela relevante no local possui `user_id` (Schema v4).
- Toda criação deve:
  - setar `user_id` = id do usuário autenticado
  - setar `created_at` e `updated_at` (ms epoch)
- Toda leitura de lista deve filtrar: `where user_id == currentUserId`.

Helpers:

- `requireUserId()` e `whereUserId(userId)` em `src/db/ownership.ts`
- `claimLegacyOwnershipForUser(userId)` em `src/db/claimLegacyOwnership.ts`

## Sync (Supabase RPC)

- Pull: `rpc('pull_changes', { last_pulled_at })` → retorna `{ changes, timestamp }`
- Push: `rpc('push_changes', { payload })`
- Segurança: RLS no Postgres usando `auth.uid()`.

Contrato: `docs/sync-contract.md`
