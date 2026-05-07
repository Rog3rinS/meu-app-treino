-- Backfill/compat migration for existing Supabase DBs
-- Fixes errors like:
--  - 42703: column "goal" of relation "routines" does not exist
--  - Missing profile fields on signup (display_name, photo_url)
--
-- This is safe/idempotent: it only adds missing columns, indexes, and updates the signup trigger.

-- ==============================================================================
-- 1) PROFILES: add user-facing fields (optional but useful)
-- ==============================================================================
alter table if exists public.profiles
  add column if not exists display_name text,
  add column if not exists email text,
  add column if not exists photo_url text,
  add column if not exists sex text;

-- ==============================================================================
-- 2) DATA TABLES: ensure all v4 columns exist
-- (When tables existed before, `create table if not exists` did not add new columns.)
-- ==============================================================================

-- routines
alter table if exists public.routines
  add column if not exists user_id uuid,
  add column if not exists name text,
  add column if not exists goal text,
  add column if not exists is_active boolean,
  add column if not exists last_used bigint,
  add column if not exists created_at bigint,
  add column if not exists updated_at bigint,
  add column if not exists deleted boolean;

-- routine_exercises
alter table if exists public.routine_exercises
  add column if not exists user_id uuid,
  add column if not exists routine_id text,
  add column if not exists exercise_name text,
  add column if not exists order_index integer,
  add column if not exists sets_config text,
  add column if not exists observations text,
  add column if not exists created_at bigint,
  add column if not exists updated_at bigint,
  add column if not exists deleted boolean;

-- workout_sessions
alter table if exists public.workout_sessions
  add column if not exists user_id uuid,
  add column if not exists routine_id text,
  add column if not exists start_time bigint,
  add column if not exists end_time bigint,
  add column if not exists status text,
  add column if not exists created_at bigint,
  add column if not exists updated_at bigint,
  add column if not exists deleted boolean;

-- performed_sets
alter table if exists public.performed_sets
  add column if not exists user_id uuid,
  add column if not exists session_id text,
  add column if not exists exercise_name text,
  add column if not exists set_index integer,
  add column if not exists reps_count integer,
  add column if not exists weight_kg double precision,
  add column if not exists label text,
  add column if not exists is_done boolean,
  add column if not exists created_at bigint,
  add column if not exists updated_at bigint,
  add column if not exists deleted boolean;

-- body_measurements
alter table if exists public.body_measurements
  add column if not exists user_id uuid,
  add column if not exists date bigint,
  add column if not exists weight double precision,
  add column if not exists chest double precision,
  add column if not exists waist double precision,
  add column if not exists abdomen double precision,
  add column if not exists hips double precision,
  add column if not exists arm_right double precision,
  add column if not exists arm_left double precision,
  add column if not exists thigh_right double precision,
  add column if not exists thigh_left double precision,
  add column if not exists calf_right double precision,
  add column if not exists calf_left double precision,
  add column if not exists created_at bigint,
  add column if not exists updated_at bigint,
  add column if not exists deleted boolean;

-- ==============================================================================
-- 3) Defaults/backfill for nullable legacy rows (best-effort)
-- ==============================================================================
-- Note: If your legacy tables already enforce NOT NULL, these updates are no-ops.

do $$
declare
  _now bigint := (extract(epoch from now()) * 1000)::bigint;
begin
  -- routines
  update public.routines set deleted = false where deleted is null;
  update public.routines set is_active = true where is_active is null;
  update public.routines set created_at = coalesce(created_at, _now) where created_at is null;
  update public.routines set updated_at = coalesce(updated_at, _now) where updated_at is null;

  -- routine_exercises
  update public.routine_exercises set deleted = false where deleted is null;
  update public.routine_exercises set created_at = coalesce(created_at, _now) where created_at is null;
  update public.routine_exercises set updated_at = coalesce(updated_at, _now) where updated_at is null;

  -- workout_sessions
  update public.workout_sessions set deleted = false where deleted is null;
  update public.workout_sessions set created_at = coalesce(created_at, _now) where created_at is null;
  update public.workout_sessions set updated_at = coalesce(updated_at, _now) where updated_at is null;

  -- performed_sets
  update public.performed_sets set deleted = false where deleted is null;
  update public.performed_sets set is_done = false where is_done is null;
  update public.performed_sets set created_at = coalesce(created_at, _now) where created_at is null;
  update public.performed_sets set updated_at = coalesce(updated_at, _now) where updated_at is null;

  -- body_measurements
  update public.body_measurements set deleted = false where deleted is null;
  update public.body_measurements set created_at = coalesce(created_at, _now) where created_at is null;
  update public.body_measurements set updated_at = coalesce(updated_at, _now) where updated_at is null;
end $$;

-- ==============================================================================
-- 4) Indexes used by sync queries (safe)
-- ==============================================================================
create index if not exists idx_routines_user_updated_at on public.routines(user_id, updated_at);
create index if not exists idx_routine_exercises_user_updated_at on public.routine_exercises(user_id, updated_at);
create index if not exists idx_workout_sessions_user_updated_at on public.workout_sessions(user_id, updated_at);
create index if not exists idx_performed_sets_user_updated_at on public.performed_sets(user_id, updated_at);
create index if not exists idx_body_measurements_user_updated_at on public.body_measurements(user_id, updated_at);

create index if not exists idx_routine_exercises_routine_id on public.routine_exercises(routine_id);
create index if not exists idx_workout_sessions_routine_id on public.workout_sessions(routine_id);
create index if not exists idx_performed_sets_session_id on public.performed_sets(session_id);

-- ==============================================================================
-- 5) Signup trigger: persist display_name/photo_url on profile creation
-- ==============================================================================
-- Recreate trigger first (depends on function)
drop trigger if exists on_auth_user_created on auth.users;

drop function if exists public.handle_new_user();
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  _now bigint := (extract(epoch from now()) * 1000)::bigint;
  _display_name text;
  _photo_url text;
  _sex text;
begin
  -- Prefer metadata written by the app; fallback to common OAuth keys.
  _display_name := nullif(new.raw_user_meta_data->>'display_name','');
  _photo_url := nullif(coalesce(
    new.raw_user_meta_data->>'photo_url',
    new.raw_user_meta_data->>'avatar_url',
    new.raw_user_meta_data->>'picture'
  ), '');
  _sex := nullif(new.raw_user_meta_data->>'sex','');

  insert into public.profiles (id, is_pro, pro_expires_at, updated_at, display_name, email, photo_url, sex)
  values (new.id, false, null, _now, _display_name, new.email, _photo_url, _sex)
  on conflict (id) do update set
    updated_at = excluded.updated_at,
    email = coalesce(excluded.email, public.profiles.email),
    display_name = coalesce(public.profiles.display_name, excluded.display_name),
    photo_url = coalesce(public.profiles.photo_url, excluded.photo_url),
    sex = coalesce(public.profiles.sex, excluded.sex);

  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

-- ==============================================================================
-- 6) Security hardening: prevent users from calling admin helper
-- ==============================================================================
-- The policy helper is meant to be used only during migrations.
revoke all on function public.enable_owner_access(regclass) from public;
