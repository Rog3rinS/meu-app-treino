# Sync contract (MVP)

This repo uses WatermelonDB locally and Supabase (Postgres) as a cloud mirror.

## Auth

Client sync uses the normal Supabase session (JWT) via `@supabase/supabase-js`.
All reads/writes rely on Postgres security (RLS) using `auth.uid()`.

## API (RPC)

Instead of an Edge Function, the client calls Postgres RPC directly:

- `rpc('pull_changes', { last_pulled_at })`

  - Args: `last_pulled_at: number` (ms epoch; use `0` for first sync)
  - Returns: `{ changes, timestamp }`

- `rpc('push_changes', { payload })`
  - Args: `payload: changes` (WatermelonDB changes object)
  - Returns: `void`

## Data model

### `workout_sessions`

Local WatermelonDB table: `workout_sessions` with columns:

- `routine_id` (string)
- `start_time` (number, ms)
- `end_time` (number | null, ms)
- `status` (string)
- `created_at` (number, ms)
- `updated_at` (number, ms)

Cloud Postgres table `public.workout_sessions` adds:

- `user_id` (uuid) — Supabase auth user id
- `deleted` (boolean) — tombstone

## Conflict policy (current MVP)

- Server does naive upsert (`last write wins` by whatever arrives last).
- Planned improvement: ignore incoming updates when `incoming.updated_at < stored.updated_at`.

## Deletions

- Client sends deleted ids in `changes.workout_sessions.deleted`.
- Server marks `deleted=true` and bumps `updated_at`.
- Pull returns these ids under `deleted`.
