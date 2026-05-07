-- Fix: profiles.pro_expires_at missing on existing deployments
-- Reason: 20260108_pro_sync_v4.sql uses `create table if not exists`, which does not add new columns.
-- This migration is safe/idempotent.

-- Ensure columns exist
alter table if exists public.profiles
  add column if not exists pro_expires_at timestamptz;

alter table if exists public.profiles
  add column if not exists updated_at bigint;

-- Recreate PRO gating helper (now safe with the ensured columns)
drop function if exists public.require_pro();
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
