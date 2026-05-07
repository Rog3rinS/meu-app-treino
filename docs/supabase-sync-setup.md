# Supabase Sync (PRO) — Arquitetura e Setup do Servidor

Este app usa WatermelonDB localmente e Supabase (Postgres) como espelho na nuvem **apenas para usuários PRO**.

Sem PRO:

- os dados ficam **somente no dispositivo**;
- **não existe** backup/armazenamento na nuvem;
- desinstalar o app, trocar de celular, ou perder o aparelho pode resultar em **perda total** de dados.

> Observação: este repositório contém o client (Expo/React Native) e a Edge Function do webhook da RevenueCat, mas **não contém** as migrations/SQL das RPCs (`pull_changes` / `push_changes`). Este documento descreve exatamente o que o servidor precisa implementar.

---

## 1) Visão geral (o que sincroniza)

### 1.1 Fontes de verdade

- **Local (sempre)**: WatermelonDB no device.
- **Nuvem (apenas PRO)**: Postgres no Supabase.

### 1.2 Tabelas locais relevantes (schema v4)

No client, as coleções locais principais são:

- `routines`
- `routine_exercises`
- `workout_sessions`
- `performed_sets`
- `body_measurements`

Cada registro dessas tabelas possui:

- `user_id` (owner)
- `created_at` (ms epoch)
- `updated_at` (ms epoch)

Isso é obrigatório para sincronização incremental.

### 1.3 Como o client sincroniza

O client chama diretamente RPCs no Postgres (via JWT do usuário logado):

- Pull: `rpc('pull_changes', { last_pulled_at })` → retorna `{ changes, timestamp }`
- Push: `rpc('push_changes', { payload })` → retorna `void`

A implementação client está em:

- `src/services/sync.ts`

O gatilho de auto-sync (foreground) fica em:

- `app/_layout.tsx`

---

## 2) Requisitos do Supabase (server)

### 2.1 Tabelas no Postgres

Você precisa espelhar o modelo local no Supabase.

Recomendação (MVP):

- Criar tabelas com os mesmos nomes do WatermelonDB:
  - `public.routines`
  - `public.routine_exercises`
  - `public.workout_sessions`
  - `public.performed_sets`
  - `public.body_measurements`

Campos mínimos por tabela:

- `id` (text/uuid) — deve aceitar os ids do WatermelonDB
- `user_id` (uuid) — **sempre** igual a `auth.uid()`
- `created_at` (bigint) — ms epoch
- `updated_at` (bigint) — ms epoch
- `deleted` (boolean) — tombstone (recomendado)

> Mesmo que o client envie “deleted ids” no payload, o server deve persistir deletions com `deleted=true` + bump de `updated_at`.

### 2.2 RLS (Row Level Security)

Habilite RLS em todas as tabelas sincronizadas.

Política recomendada (MVP) para cada tabela de dados (`routines`, `workout_sessions`, etc):

- SELECT: permitir quando `user_id = auth.uid()`
- INSERT: permitir quando `user_id = auth.uid()`
- UPDATE: permitir quando `user_id = auth.uid()`

Exemplo (padrão):

```sql
alter table public.workout_sessions enable row level security;

create policy "select own" on public.workout_sessions
for select using (user_id = auth.uid());

create policy "insert own" on public.workout_sessions
for insert with check (user_id = auth.uid());

create policy "update own" on public.workout_sessions
for update using (user_id = auth.uid()) with check (user_id = auth.uid());
```

### 2.3 Perfil PRO (`profiles`)

O client hidrata PRO lendo `profiles.is_pro`.

Tabela recomendada:

- `public.profiles`
  - `id` (uuid) — igual ao user id do Supabase
  - `is_pro` (boolean)
  - `pro_expires_at` (timestamptz, opcional)

Regras:

- Leitura pelo próprio usuário deve ser permitida (RLS) apenas no próprio registro.
- Escrita de `is_pro` deve ser feita via service role (webhook) ou via admin tooling.

---

## 3) RPCs obrigatórias (o coração do sync)

### 3.1 `pull_changes(last_pulled_at)`

Objetivo: retornar apenas as mudanças após o último pull.

Entrada:

- `last_pulled_at bigint` (ms epoch). No primeiro sync, use `0`.

Saída:

- `{ changes, timestamp }`
  - `timestamp`: ms epoch do servidor (use `extract(epoch from now()) * 1000`)
  - `changes`: objeto no formato do WatermelonDB:

Exemplo:

```json
{
  "changes": {
    "workout_sessions": {
      "created": [ ... ],
      "updated": [ ... ],
      "deleted": ["id1", "id2"]
    },
    "performed_sets": { "created": [], "updated": [], "deleted": [] }
  },
  "timestamp": 1700000000000
}
```

Regra:

- Para cada tabela:
  - `created`: registros com `created_at > last_pulled_at` e `deleted=false`
  - `updated`: registros com `updated_at > last_pulled_at` e `created_at <= last_pulled_at` e `deleted=false`
  - `deleted`: ids onde `deleted=true` e `updated_at > last_pulled_at`

### 3.2 `push_changes(payload)`

Objetivo: receber mudanças locais e aplicá-las no Postgres.

Entrada:

- `payload jsonb` com o objeto `changes` do WatermelonDB.

Regras mínimas:

- Forçar `user_id = auth.uid()` em todos os upserts.
- Upsert de `created` e `updated`.
- Para `deleted`, marcar `deleted=true` e atualizar `updated_at`.

Recomendação importante:

- Implementar prevenção de overwrite por atraso de rede:
  - **Ignore** update quando `incoming.updated_at < stored.updated_at`.

---

## 4) PRO gating (como o servidor deve se comportar)

O gating de PRO acontece no client (não chama sync se não for PRO), mas o servidor também deve estar consistente:

- `pull_changes` / `push_changes` podem ser chamadas por qualquer usuário autenticado, mas o app só expõe isso como benefício PRO.
- Se você quiser reforçar no server, você pode:
  - consultar `profiles.is_pro` dentro das RPCs e dar erro quando `false`.

Isso é opcional — o custo/benefício depende do seu modelo de produto.

---

## 5) RevenueCat → Supabase (ativar PRO)

Este repo já contém a Edge Function:

- `supabase/supabase/functions/revenuecat-webhook`

Ela deve:

- validar um bearer token (segredo seu)
- usar service role key
- atualizar `profiles.is_pro` e (opcionalmente) `pro_expires_at`

Checklist:

- Configure o segredo do webhook no Supabase
- Configure o webhook na RevenueCat
- Garanta que o app envia `supabase_user_id` como subscriber attribute

---

## 6) Checklist final ("server perfeito")

Antes de publicar:

- [ ] Tabelas espelho criadas (`routines`, `routine_exercises`, `workout_sessions`, `performed_sets`, `body_measurements`)
- [ ] RLS habilitado e policies corretas por `user_id = auth.uid()`
- [ ] `profiles` com `is_pro` (e opcional `pro_expires_at`)
- [ ] RPCs `pull_changes` e `push_changes` criadas e retornando o formato esperado
- [ ] Tombstones (`deleted`) funcionando: deletar no device → aparecer como deleted no pull
- [ ] Conflitos: `updated_at` não sobrescreve dados mais novos
- [ ] Teste real:
  - Device A (PRO): cria rotina/sessão/medida → sync → Device B (mesma conta) puxa e vê os dados
  - Free user: não deve ver nenhum fluxo de export/import; e deve ver mensagem clara que não há nuvem

---

## 7) Referências dentro do repo

- Arquitetura geral: `docs/architecture.md`
- Contrato do sync (MVP): `docs/sync-contract.md`
- Client sync: `src/services/sync.ts`
- Trigger de auto-sync: `app/_layout.tsx`
- Webhook RevenueCat: `supabase/supabase/functions/revenuecat-webhook/index.ts`
