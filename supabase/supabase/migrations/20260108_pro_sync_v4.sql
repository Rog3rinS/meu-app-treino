-- GymBro / Meu App Treino
-- Supabase SQL (Schema v4 mirror + PRO-only sync via RPC)
--
-- ✅ Compatible with client:
--   rpc('pull_changes', { last_pulled_at }) -> { changes, timestamp }
--   rpc('push_changes', { payload }) where payload IS the WatermelonDB changes object
--
-- Notes:
-- - This script uses SECURITY INVOKER for RPCs (default) so RLS remains enforced.
-- - PRO gating is enforced inside RPCs by reading public.profiles.
-- - Column names match WatermelonDB schema (snake_case) from src/db/schema.ts.

-- ==============================================================================
-- 0) Extensions (optional)
-- ==============================================================================
-- create extension if not exists pgcrypto;

-- ==============================================================================
-- 1) PROFILES (server-side PRO status)
-- ==============================================================================
create table if not exists public.profiles (
  id uuid references auth.users not null primary key,
  is_pro boolean not null default false,
  pro_expires_at timestamptz,
  updated_at bigint
);

alter table public.profiles enable row level security;

drop policy if exists owner_read_profile on public.profiles;
create policy owner_read_profile on public.profiles
  for select
  using (id = (select auth.uid()));

-- No insert/update/delete policy for normal users. Updates should be done by service role / webhook.

-- ==============================================================================
-- 2) DATA TABLES (mirror of WatermelonDB schema v4)
-- ==============================================================================
create table if not exists public.routines (
  id text primary key,
  user_id uuid not null references auth.users(id),
  name text not null,
  goal text,
  is_active boolean not null,
  last_used bigint,
  created_at bigint not null,
  updated_at bigint not null,
  deleted boolean not null default false
);

create table if not exists public.routine_exercises (
  id text primary key,
  user_id uuid not null references auth.users(id),
  routine_id text not null,
  exercise_name text not null,
  order_index integer not null,
  sets_config text,
  observations text,
  created_at bigint not null,
  updated_at bigint not null,
  deleted boolean not null default false
);

create table if not exists public.workout_sessions (
  id text primary key,
  user_id uuid not null references auth.users(id),
  routine_id text not null,
  start_time bigint not null,
  end_time bigint,
  status text not null,
  created_at bigint not null,
  updated_at bigint not null,
  deleted boolean not null default false
);

create table if not exists public.performed_sets (
  id text primary key,
  user_id uuid not null references auth.users(id),
  session_id text not null,
  exercise_name text not null,
  set_index integer,
  reps_count integer not null,
  weight_kg double precision not null,
  label text,
  is_done boolean not null,
  created_at bigint not null,
  updated_at bigint not null,
  deleted boolean not null default false
);

create table if not exists public.body_measurements (
  id text primary key,
  user_id uuid not null references auth.users(id),
  date bigint not null,
  weight double precision,
  chest double precision,
  waist double precision,
  abdomen double precision,
  hips double precision,
  arm_right double precision,
  arm_left double precision,
  thigh_right double precision,
  thigh_left double precision,
  calf_right double precision,
  calf_left double precision,
  created_at bigint not null,
  updated_at bigint not null,
  deleted boolean not null default false
);

-- Useful indexes for sync queries
create index if not exists idx_routines_user_updated_at on public.routines(user_id, updated_at);
create index if not exists idx_routine_exercises_user_updated_at on public.routine_exercises(user_id, updated_at);
create index if not exists idx_workout_sessions_user_updated_at on public.workout_sessions(user_id, updated_at);
create index if not exists idx_performed_sets_user_updated_at on public.performed_sets(user_id, updated_at);
create index if not exists idx_body_measurements_user_updated_at on public.body_measurements(user_id, updated_at);

create index if not exists idx_routine_exercises_routine_id on public.routine_exercises(routine_id);
create index if not exists idx_workout_sessions_routine_id on public.workout_sessions(routine_id);
create index if not exists idx_performed_sets_session_id on public.performed_sets(session_id);

-- ==============================================================================
-- 3) RLS POLICIES (owner_access for data tables)
-- ==============================================================================
create or replace function public.enable_owner_access(tbl regclass)
returns void
language plpgsql
security definer
set search_path = public
as $$
begin
  execute format('alter table %s enable row level security', tbl);
  execute format('drop policy if exists owner_access on %s', tbl);
  execute format($policy$
    create policy owner_access on %s
      for all
      using (user_id = (select auth.uid()))
      with check (user_id = (select auth.uid()));
  $policy$, tbl);
end;
$$;

select public.enable_owner_access('public.routines');
select public.enable_owner_access('public.routine_exercises');
select public.enable_owner_access('public.workout_sessions');
select public.enable_owner_access('public.performed_sets');
select public.enable_owner_access('public.body_measurements');

-- ==============================================================================
-- 4) Helpers (PRO gating)
-- ==============================================================================
create or replace function public.require_pro()
returns void
language plpgsql
security invoker
set search_path = public
as $$
declare
  _uid uuid;
  _ok boolean;
  _expires timestamptz;
begin
  _uid := (select auth.uid());
  if _uid is null then
    raise exception 'Not authenticated';
  end if;

  select p.is_pro, p.pro_expires_at
    into _ok, _expires
  from public.profiles p
  where p.id = _uid;

  if coalesce(_ok, false) is not true then
    raise exception 'PRO required';
  end if;

  if _expires is not null and _expires <= now() then
    raise exception 'PRO expired';
  end if;
end;
$$;

-- ==============================================================================
-- 5) RPC: PULL CHANGES
-- ==============================================================================
drop function if exists public.pull_changes(bigint);
create or replace function public.pull_changes(last_pulled_at bigint)
returns jsonb
language plpgsql
security invoker
set search_path = public
as $$
declare
  _ts bigint;
  _uid uuid;
  _changes jsonb;
begin
  perform public.require_pro();

  _uid := (select auth.uid());
  _ts := (extract(epoch from now()) * 1000)::bigint;

  _changes := jsonb_build_object(
    'routines', (
      select jsonb_build_object(
        'created', coalesce(jsonb_agg(t) filter (where t.created_at > last_pulled_at and not t.deleted), '[]'::jsonb),
        'updated', coalesce(jsonb_agg(t) filter (where t.updated_at > last_pulled_at and t.created_at <= last_pulled_at and not t.deleted), '[]'::jsonb),
        'deleted', coalesce(jsonb_agg(t.id) filter (where t.deleted and t.updated_at > last_pulled_at), '[]'::jsonb)
      )
      from public.routines t
      where t.user_id = _uid
    ),

    'routine_exercises', (
      select jsonb_build_object(
        'created', coalesce(jsonb_agg(t) filter (where t.created_at > last_pulled_at and not t.deleted), '[]'::jsonb),
        'updated', coalesce(jsonb_agg(t) filter (where t.updated_at > last_pulled_at and t.created_at <= last_pulled_at and not t.deleted), '[]'::jsonb),
        'deleted', coalesce(jsonb_agg(t.id) filter (where t.deleted and t.updated_at > last_pulled_at), '[]'::jsonb)
      )
      from public.routine_exercises t
      where t.user_id = _uid
    ),

    'workout_sessions', (
      select jsonb_build_object(
        'created', coalesce(jsonb_agg(t) filter (where t.created_at > last_pulled_at and not t.deleted), '[]'::jsonb),
        'updated', coalesce(jsonb_agg(t) filter (where t.updated_at > last_pulled_at and t.created_at <= last_pulled_at and not t.deleted), '[]'::jsonb),
        'deleted', coalesce(jsonb_agg(t.id) filter (where t.deleted and t.updated_at > last_pulled_at), '[]'::jsonb)
      )
      from public.workout_sessions t
      where t.user_id = _uid
    ),

    'performed_sets', (
      select jsonb_build_object(
        'created', coalesce(jsonb_agg(t) filter (where t.created_at > last_pulled_at and not t.deleted), '[]'::jsonb),
        'updated', coalesce(jsonb_agg(t) filter (where t.updated_at > last_pulled_at and t.created_at <= last_pulled_at and not t.deleted), '[]'::jsonb),
        'deleted', coalesce(jsonb_agg(t.id) filter (where t.deleted and t.updated_at > last_pulled_at), '[]'::jsonb)
      )
      from public.performed_sets t
      where t.user_id = _uid
    ),

    'body_measurements', (
      select jsonb_build_object(
        'created', coalesce(jsonb_agg(t) filter (where t.created_at > last_pulled_at and not t.deleted), '[]'::jsonb),
        'updated', coalesce(jsonb_agg(t) filter (where t.updated_at > last_pulled_at and t.created_at <= last_pulled_at and not t.deleted), '[]'::jsonb),
        'deleted', coalesce(jsonb_agg(t.id) filter (where t.deleted and t.updated_at > last_pulled_at), '[]'::jsonb)
      )
      from public.body_measurements t
      where t.user_id = _uid
    )
  );

  return jsonb_build_object(
    'changes', _changes,
    'timestamp', _ts
  );
end;
$$;

-- ==============================================================================
-- 6) RPC: PUSH CHANGES
-- ==============================================================================
drop function if exists public.push_changes(jsonb);
create or replace function public.push_changes(payload jsonb)
returns void
language plpgsql
security invoker
set search_path = public
as $$
declare
  _uid uuid;
  _table text;
  _record jsonb;
  _deleted_id text;
  _rows jsonb;
  _now bigint;
begin
  perform public.require_pro();

  _uid := (select auth.uid());
  if _uid is null then raise exception 'Not authenticated'; end if;
  _now := (extract(epoch from now()) * 1000)::bigint;

  -- Helper: coalesce arrays
  -- Note: We repeat coalesce inline to keep SQL editor compatibility.

  -- 1) routines
  if (payload->'routines') is not null then
    _rows := payload->'routines';

    for _record in
      select * from jsonb_array_elements(coalesce(_rows->'created','[]'::jsonb) || coalesce(_rows->'updated','[]'::jsonb))
    loop
      insert into public.routines (
        id, user_id, name, goal, is_active, last_used, created_at, updated_at, deleted
      ) values (
        _record->>'id',
        _uid,
        coalesce(_record->>'name',''),
        nullif(_record->>'goal',''),
        coalesce((_record->>'is_active')::boolean, true),
        nullif(_record->>'last_used','')::bigint,
        coalesce(nullif(_record->>'created_at','')::bigint, _now),
        coalesce(nullif(_record->>'updated_at','')::bigint, _now),
        false
      )
      on conflict (id) do update set
        name = excluded.name,
        goal = excluded.goal,
        is_active = excluded.is_active,
        last_used = excluded.last_used,
        created_at = excluded.created_at,
        updated_at = excluded.updated_at,
        deleted = false
      where public.routines.user_id = _uid
        and public.routines.updated_at < excluded.updated_at;
    end loop;

    for _deleted_id in select * from jsonb_array_elements_text(coalesce(_rows->'deleted','[]'::jsonb)) loop
      insert into public.routines (id, user_id, name, is_active, created_at, updated_at, deleted)
      values (_deleted_id, _uid, '', true, _now, _now, true)
      on conflict (id) do update set
        deleted = true,
        updated_at = greatest(public.routines.updated_at, _now)
      where public.routines.user_id = _uid;
    end loop;
  end if;

  -- 2) routine_exercises
  if (payload->'routine_exercises') is not null then
    _rows := payload->'routine_exercises';

    for _record in
      select * from jsonb_array_elements(coalesce(_rows->'created','[]'::jsonb) || coalesce(_rows->'updated','[]'::jsonb))
    loop
      insert into public.routine_exercises (
        id, user_id, routine_id, exercise_name, order_index, sets_config, observations, created_at, updated_at, deleted
      ) values (
        _record->>'id',
        _uid,
        coalesce(_record->>'routine_id',''),
        coalesce(_record->>'exercise_name',''),
        coalesce(nullif(_record->>'order_index','')::integer, 0),
        nullif(_record->>'sets_config',''),
        nullif(_record->>'observations',''),
        coalesce(nullif(_record->>'created_at','')::bigint, _now),
        coalesce(nullif(_record->>'updated_at','')::bigint, _now),
        false
      )
      on conflict (id) do update set
        routine_id = excluded.routine_id,
        exercise_name = excluded.exercise_name,
        order_index = excluded.order_index,
        sets_config = excluded.sets_config,
        observations = excluded.observations,
        created_at = excluded.created_at,
        updated_at = excluded.updated_at,
        deleted = false
      where public.routine_exercises.user_id = _uid
        and public.routine_exercises.updated_at < excluded.updated_at;
    end loop;

    for _deleted_id in select * from jsonb_array_elements_text(coalesce(_rows->'deleted','[]'::jsonb)) loop
      insert into public.routine_exercises (
        id, user_id, routine_id, exercise_name, order_index, created_at, updated_at, deleted
      ) values (
        _deleted_id, _uid, '', '', 0, _now, _now, true
      )
      on conflict (id) do update set
        deleted = true,
        updated_at = greatest(public.routine_exercises.updated_at, _now)
      where public.routine_exercises.user_id = _uid;
    end loop;
  end if;

  -- 3) workout_sessions
  if (payload->'workout_sessions') is not null then
    _rows := payload->'workout_sessions';

    for _record in
      select * from jsonb_array_elements(coalesce(_rows->'created','[]'::jsonb) || coalesce(_rows->'updated','[]'::jsonb))
    loop
      insert into public.workout_sessions (
        id, user_id, routine_id, start_time, end_time, status, created_at, updated_at, deleted
      ) values (
        _record->>'id',
        _uid,
        coalesce(_record->>'routine_id',''),
        coalesce(nullif(_record->>'start_time','')::bigint, _now),
        nullif(_record->>'end_time','')::bigint,
        coalesce(_record->>'status','ongoing'),
        coalesce(nullif(_record->>'created_at','')::bigint, _now),
        coalesce(nullif(_record->>'updated_at','')::bigint, _now),
        false
      )
      on conflict (id) do update set
        routine_id = excluded.routine_id,
        start_time = excluded.start_time,
        end_time = excluded.end_time,
        status = excluded.status,
        created_at = excluded.created_at,
        updated_at = excluded.updated_at,
        deleted = false
      where public.workout_sessions.user_id = _uid
        and public.workout_sessions.updated_at < excluded.updated_at;
    end loop;

    for _deleted_id in select * from jsonb_array_elements_text(coalesce(_rows->'deleted','[]'::jsonb)) loop
      insert into public.workout_sessions (
        id, user_id, routine_id, start_time, status, created_at, updated_at, deleted
      ) values (
        _deleted_id, _uid, '', _now, 'completed', _now, _now, true
      )
      on conflict (id) do update set
        deleted = true,
        updated_at = greatest(public.workout_sessions.updated_at, _now)
      where public.workout_sessions.user_id = _uid;
    end loop;
  end if;

  -- 4) performed_sets
  if (payload->'performed_sets') is not null then
    _rows := payload->'performed_sets';

    for _record in
      select * from jsonb_array_elements(coalesce(_rows->'created','[]'::jsonb) || coalesce(_rows->'updated','[]'::jsonb))
    loop
      insert into public.performed_sets (
        id, user_id, session_id, exercise_name, set_index, reps_count, weight_kg, label, is_done, created_at, updated_at, deleted
      ) values (
        _record->>'id',
        _uid,
        coalesce(_record->>'session_id',''),
        coalesce(_record->>'exercise_name',''),
        nullif(_record->>'set_index','')::integer,
        coalesce(nullif(_record->>'reps_count','')::integer, 0),
        coalesce(nullif(_record->>'weight_kg','')::double precision, 0),
        nullif(_record->>'label',''),
        coalesce((_record->>'is_done')::boolean, false),
        coalesce(nullif(_record->>'created_at','')::bigint, _now),
        coalesce(nullif(_record->>'updated_at','')::bigint, _now),
        false
      )
      on conflict (id) do update set
        session_id = excluded.session_id,
        exercise_name = excluded.exercise_name,
        set_index = excluded.set_index,
        reps_count = excluded.reps_count,
        weight_kg = excluded.weight_kg,
        label = excluded.label,
        is_done = excluded.is_done,
        created_at = excluded.created_at,
        updated_at = excluded.updated_at,
        deleted = false
      where public.performed_sets.user_id = _uid
        and public.performed_sets.updated_at < excluded.updated_at;
    end loop;

    for _deleted_id in select * from jsonb_array_elements_text(coalesce(_rows->'deleted','[]'::jsonb)) loop
      insert into public.performed_sets (
        id, user_id, session_id, exercise_name, reps_count, weight_kg, is_done, created_at, updated_at, deleted
      ) values (
        _deleted_id, _uid, '', '', 0, 0, false, _now, _now, true
      )
      on conflict (id) do update set
        deleted = true,
        updated_at = greatest(public.performed_sets.updated_at, _now)
      where public.performed_sets.user_id = _uid;
    end loop;
  end if;

  -- 5) body_measurements
  if (payload->'body_measurements') is not null then
    _rows := payload->'body_measurements';

    for _record in
      select * from jsonb_array_elements(coalesce(_rows->'created','[]'::jsonb) || coalesce(_rows->'updated','[]'::jsonb))
    loop
      insert into public.body_measurements (
        id, user_id, date, weight, chest, waist, abdomen, hips,
        arm_right, arm_left, thigh_right, thigh_left, calf_right, calf_left,
        created_at, updated_at, deleted
      ) values (
        _record->>'id',
        _uid,
        coalesce(nullif(_record->>'date','')::bigint, _now),
        nullif(_record->>'weight','')::double precision,
        nullif(_record->>'chest','')::double precision,
        nullif(_record->>'waist','')::double precision,
        nullif(_record->>'abdomen','')::double precision,
        nullif(_record->>'hips','')::double precision,
        nullif(_record->>'arm_right','')::double precision,
        nullif(_record->>'arm_left','')::double precision,
        nullif(_record->>'thigh_right','')::double precision,
        nullif(_record->>'thigh_left','')::double precision,
        nullif(_record->>'calf_right','')::double precision,
        nullif(_record->>'calf_left','')::double precision,
        coalesce(nullif(_record->>'created_at','')::bigint, _now),
        coalesce(nullif(_record->>'updated_at','')::bigint, _now),
        false
      )
      on conflict (id) do update set
        date = excluded.date,
        weight = excluded.weight,
        chest = excluded.chest,
        waist = excluded.waist,
        abdomen = excluded.abdomen,
        hips = excluded.hips,
        arm_right = excluded.arm_right,
        arm_left = excluded.arm_left,
        thigh_right = excluded.thigh_right,
        thigh_left = excluded.thigh_left,
        calf_right = excluded.calf_right,
        calf_left = excluded.calf_left,
        created_at = excluded.created_at,
        updated_at = excluded.updated_at,
        deleted = false
      where public.body_measurements.user_id = _uid
        and public.body_measurements.updated_at < excluded.updated_at;
    end loop;

    for _deleted_id in select * from jsonb_array_elements_text(coalesce(_rows->'deleted','[]'::jsonb)) loop
      insert into public.body_measurements (
        id, user_id, date, created_at, updated_at, deleted
      ) values (
        _deleted_id, _uid, _now, _now, _now, true
      )
      on conflict (id) do update set
        deleted = true,
        updated_at = greatest(public.body_measurements.updated_at, _now)
      where public.body_measurements.user_id = _uid;
    end loop;
  end if;

end;
$$;

-- Only allow authenticated users to call RPC; additionally gated to PRO inside.
revoke all on function public.pull_changes(bigint) from public;
revoke all on function public.push_changes(jsonb) from public;

grant execute on function public.pull_changes(bigint) to authenticated;
grant execute on function public.push_changes(jsonb) to authenticated;

-- ==============================================================================
-- 7) Trigger: create profile on signup
-- ==============================================================================
-- Drop trigger first (it depends on the function)
drop trigger if exists on_auth_user_created on auth.users;

drop function if exists public.handle_new_user();
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, is_pro, updated_at)
  values (new.id, false, (extract(epoch from now()) * 1000)::bigint)
  on conflict (id) do nothing;
  return new;
end;
$$;

-- auth.users lives in auth schema; trigger must be on auth.users
-- Needs to be created in SQL editor with sufficient privileges (Supabase supports this).

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();
