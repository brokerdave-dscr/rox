-- ════════════════════════════════════════════════════════════════════
-- Rox · 0003 · Functions, triggers & auth helpers
-- ════════════════════════════════════════════════════════════════════

-- ─── Keep public.users in sync with auth.users ──────────────────────
create or replace function handle_new_auth_user()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into public.users (id, email, full_name, avatar_url)
  values (
    new.id,
    new.email,
    coalesce(new.raw_user_meta_data ->> 'full_name', new.raw_user_meta_data ->> 'name'),
    new.raw_user_meta_data ->> 'avatar_url'
  )
  on conflict (id) do update
    set email = excluded.email,
        full_name = coalesce(excluded.full_name, public.users.full_name),
        avatar_url = coalesce(excluded.avatar_url, public.users.avatar_url),
        updated_at = now();
  return new;
end;
$$;

drop trigger if exists trg_auth_user_created on auth.users;
create trigger trg_auth_user_created
  after insert or update on auth.users
  for each row execute function handle_new_auth_user();

-- ─── Tenancy helpers (used by RLS) ──────────────────────────────────

-- All tenant_ids the current user is an active member of.
create or replace function rox_member_tenant_ids()
returns setof uuid language sql stable security definer set search_path = public as $$
  select tenant_id from tenant_members
  where user_id = auth.uid() and status = 'active';
$$;

-- True if the current user may access a given tenant.
create or replace function rox_has_tenant_access(p_tenant_id uuid)
returns boolean language sql stable security definer set search_path = public as $$
  select exists (
    select 1 from tenant_members
    where user_id = auth.uid()
      and tenant_id = p_tenant_id
      and status = 'active'
  );
$$;

-- The current user's role within a tenant (null if no access).
create or replace function rox_role(p_tenant_id uuid)
returns member_role language sql stable security definer set search_path = public as $$
  select role from tenant_members
  where user_id = auth.uid() and tenant_id = p_tenant_id and status = 'active'
  limit 1;
$$;

-- ─── JWT custom access token hook (optimization) ────────────────────
-- Adds the user's primary tenant_id + role into the JWT so the app can
-- read them without a round trip. Configure in Supabase Auth settings.
create or replace function rox_access_token_hook(event jsonb)
returns jsonb language plpgsql stable security definer set search_path = public as $$
declare
  claims jsonb := coalesce(event -> 'claims', '{}'::jsonb);
  membership record;
begin
  select tenant_id, role, default_location_id
    into membership
  from tenant_members
  where user_id = (event ->> 'user_id')::uuid and status = 'active'
  order by created_at asc
  limit 1;

  if found then
    claims := jsonb_set(claims, '{tenant_id}', to_jsonb(membership.tenant_id));
    claims := jsonb_set(claims, '{tenant_role}', to_jsonb(membership.role));
    claims := jsonb_set(claims, '{location_id}',
      to_jsonb(coalesce(membership.default_location_id::text, '')));
  end if;

  return jsonb_set(event, '{claims}', claims);
end;
$$;

-- ─── Conflict detection ─────────────────────────────────────────────
-- Returns conflicting appointment ids for a staff member in a window.
create or replace function rox_check_conflicts(
  p_staff_id uuid,
  p_starts_at timestamptz,
  p_ends_at timestamptz,
  p_exclude_id uuid default null
)
returns setof uuid language sql stable security definer set search_path = public as $$
  select id from appointments
  where staff_id = p_staff_id
    and status <> 'canceled'
    and (p_exclude_id is null or id <> p_exclude_id)
    and tstzrange(starts_at, ends_at) && tstzrange(p_starts_at, p_ends_at);
$$;

-- ─── Available slots for the public booking flow ────────────────────
-- Walks a staff member's weekly schedule for the date range, subtracts
-- existing appointments, time off, and active slot holds, and returns
-- bookable start times at `p_step_min` granularity.
create or replace function rox_available_slots(
  p_tenant_id uuid,
  p_staff_id uuid,
  p_duration_min int,
  p_from date,
  p_to date,
  p_step_min int default 15
)
returns table (slot_start timestamptz, slot_end timestamptz)
language plpgsql stable security definer set search_path = public as $$
declare
  d date;
  sched record;
  loc_tz text;
  cursor_ts timestamptz;
  day_end timestamptz;
  candidate_end timestamptz;
begin
  for d in select generate_series(p_from, p_to, interval '1 day')::date loop
    for sched in
      select ss.start_time, ss.end_time, l.timezone
      from staff_schedules ss
      join locations l on l.id = ss.location_id
      where ss.staff_id = p_staff_id
        and ss.tenant_id = p_tenant_id
        and ss.day_of_week = extract(dow from d)::int
        and ss.effective_from <= d
        and (ss.effective_until is null or ss.effective_until >= d)
    loop
      loc_tz := sched.timezone;
      cursor_ts := (d::text || ' ' || sched.start_time::text)::timestamp at time zone loc_tz;
      day_end   := (d::text || ' ' || sched.end_time::text)::timestamp at time zone loc_tz;

      while cursor_ts + (p_duration_min || ' min')::interval <= day_end loop
        candidate_end := cursor_ts + (p_duration_min || ' min')::interval;

        if cursor_ts > now()
           and not exists (
             select 1 from appointments a
             where a.staff_id = p_staff_id and a.status <> 'canceled'
               and tstzrange(a.starts_at, a.ends_at) && tstzrange(cursor_ts, candidate_end))
           and not exists (
             select 1 from staff_time_off t
             where t.staff_id = p_staff_id
               and tstzrange(t.starts_at, t.ends_at) && tstzrange(cursor_ts, candidate_end))
           and not exists (
             select 1 from slot_holds h
             where h.staff_id = p_staff_id and h.expires_at > now()
               and tstzrange(h.starts_at, h.ends_at) && tstzrange(cursor_ts, candidate_end))
        then
          slot_start := cursor_ts;
          slot_end := candidate_end;
          return next;
        end if;

        cursor_ts := cursor_ts + (p_step_min || ' min')::interval;
      end loop;
    end loop;
  end loop;
end;
$$;

-- ─── Housekeeping: purge expired slot holds ─────────────────────────
create or replace function rox_gc_slot_holds()
returns void language sql security definer set search_path = public as $$
  delete from slot_holds where expires_at < now();
$$;
