-- ════════════════════════════════════════════════════════════════════
-- Rox · 0002 · Core schema (MVP-1)
-- Multi-tenant: every domain table carries tenant_id (+ location_id).
-- Money is always BIGINT cents. Timestamps are timestamptz (UTC).
-- ════════════════════════════════════════════════════════════════════

-- ─── Shared updated_at trigger ──────────────────────────────────────
create or replace function set_updated_at()
returns trigger language plpgsql as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

-- ════════════════════════════════════════════════════════════════════
-- IDENTITY & TENANCY
-- ════════════════════════════════════════════════════════════════════

create table tenants (
  id                 uuid primary key default gen_random_uuid(),
  name               text not null,
  slug               text not null unique,
  timezone           text not null default 'America/New_York',
  plan               plan_tier not null default 'trial',
  trial_ends_at      timestamptz not null default now() + interval '14 days',
  stripe_customer_id text,
  branding           jsonb not null default '{}'::jsonb,
  onboarding_step    int not null default 0,        -- 0..8, 8 = complete
  created_at         timestamptz not null default now(),
  updated_at         timestamptz not null default now()
);

create table locations (
  id         uuid primary key default gen_random_uuid(),
  tenant_id  uuid not null references tenants(id) on delete cascade,
  name       text not null,
  timezone   text not null default 'America/New_York',
  phone      text,
  address    jsonb not null default '{}'::jsonb,
  hours      jsonb not null default '{}'::jsonb,    -- weekly default hours
  is_primary boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index on locations (tenant_id);

-- Mirror of auth.users, kept in sync by a trigger (see 0004_functions.sql)
create table users (
  id         uuid primary key references auth.users(id) on delete cascade,
  email      text,
  full_name  text,
  avatar_url text,
  phone      text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table tenant_members (
  id                  uuid primary key default gen_random_uuid(),
  tenant_id           uuid not null references tenants(id) on delete cascade,
  user_id             uuid not null references users(id) on delete cascade,
  role                member_role not null default 'staff',
  status              member_status not null default 'active',
  default_location_id uuid references locations(id) on delete set null,
  invited_by          uuid references users(id) on delete set null,
  created_at          timestamptz not null default now(),
  updated_at          timestamptz not null default now(),
  unique (tenant_id, user_id)
);
create index on tenant_members (user_id);
create index on tenant_members (tenant_id);

create table invites (
  id         uuid primary key default gen_random_uuid(),
  tenant_id  uuid not null references tenants(id) on delete cascade,
  email      text not null,
  role       member_role not null default 'staff',
  token      text not null unique default encode(gen_random_bytes(24), 'hex'),
  invited_by uuid references users(id) on delete set null,
  expires_at timestamptz not null default now() + interval '7 days',
  accepted_at timestamptz,
  created_at timestamptz not null default now()
);
create index on invites (tenant_id);
create index on invites (token);

-- ════════════════════════════════════════════════════════════════════
-- CATALOG & STAFF
-- ════════════════════════════════════════════════════════════════════

create table service_categories (
  id         uuid primary key default gen_random_uuid(),
  tenant_id  uuid not null references tenants(id) on delete cascade,
  name       text not null,
  sort_order int not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index on service_categories (tenant_id);

create table services (
  id                 uuid primary key default gen_random_uuid(),
  tenant_id          uuid not null references tenants(id) on delete cascade,
  category_id        uuid references service_categories(id) on delete set null,
  name               text not null,
  description        text,
  duration_min       int not null default 60 check (duration_min > 0),
  buffer_before_min  int not null default 0 check (buffer_before_min >= 0),
  buffer_after_min   int not null default 0 check (buffer_after_min >= 0),
  price_cents        bigint not null default 0 check (price_cents >= 0),
  deposit_cents      bigint not null default 0 check (deposit_cents >= 0),
  color              text not null default '#7C5CFF',
  is_active          boolean not null default true,
  online_bookable    boolean not null default true,
  created_at         timestamptz not null default now(),
  updated_at         timestamptz not null default now()
);
create index on services (tenant_id);
create index on services (tenant_id, category_id);

create table staff_profiles (
  id                 uuid primary key default gen_random_uuid(),
  tenant_id          uuid not null references tenants(id) on delete cascade,
  user_id            uuid references users(id) on delete set null,
  display_name       text not null,
  title              text,
  bio                text,
  photo_url          text,
  color              text not null default '#7C5CFF',
  is_bookable        boolean not null default true,
  online_visible     boolean not null default true,
  created_at         timestamptz not null default now(),
  updated_at         timestamptz not null default now()
);
create index on staff_profiles (tenant_id);

-- Per-staff overrides for a service (duration/price). Absent = use defaults.
create table service_staff (
  id                  uuid primary key default gen_random_uuid(),
  tenant_id           uuid not null references tenants(id) on delete cascade,
  service_id          uuid not null references services(id) on delete cascade,
  staff_id            uuid not null references staff_profiles(id) on delete cascade,
  custom_duration_min int check (custom_duration_min > 0),
  custom_price_cents  bigint check (custom_price_cents >= 0),
  unique (service_id, staff_id)
);
create index on service_staff (tenant_id);
create index on service_staff (staff_id);

create table staff_schedules (
  id            uuid primary key default gen_random_uuid(),
  tenant_id     uuid not null references tenants(id) on delete cascade,
  location_id   uuid not null references locations(id) on delete cascade,
  staff_id      uuid not null references staff_profiles(id) on delete cascade,
  day_of_week   int not null check (day_of_week between 0 and 6), -- 0 = Sunday
  start_time    time not null,
  end_time      time not null check (end_time > start_time),
  effective_from date not null default current_date,
  effective_until date,
  created_at    timestamptz not null default now()
);
create index on staff_schedules (tenant_id);
create index on staff_schedules (staff_id, day_of_week);

create table staff_time_off (
  id         uuid primary key default gen_random_uuid(),
  tenant_id  uuid not null references tenants(id) on delete cascade,
  staff_id   uuid not null references staff_profiles(id) on delete cascade,
  starts_at  timestamptz not null,
  ends_at    timestamptz not null check (ends_at > starts_at),
  reason     text,
  created_at timestamptz not null default now()
);
create index on staff_time_off (tenant_id);
create index on staff_time_off (staff_id, starts_at);

-- ════════════════════════════════════════════════════════════════════
-- CLIENTS (CRM)
-- ════════════════════════════════════════════════════════════════════

create table clients (
  id                  uuid primary key default gen_random_uuid(),
  tenant_id           uuid not null references tenants(id) on delete cascade,
  location_id         uuid references locations(id) on delete set null,
  first_name          text not null,
  last_name           text,
  email               text,
  phone               text,                          -- E.164
  birthday            date,
  notes               text,
  allergies           text,
  tags                text[] not null default '{}',
  preferred_staff_id  uuid references staff_profiles(id) on delete set null,
  lifetime_value_cents bigint not null default 0,     -- denormalized
  visit_count         int not null default 0,         -- denormalized
  last_visit_at       timestamptz,
  rebooking_score     numeric(4,1),                   -- 0..100, AI-derived
  opt_in_sms          boolean not null default true,
  opt_in_email        boolean not null default true,
  created_at          timestamptz not null default now(),
  updated_at          timestamptz not null default now()
);
create index on clients (tenant_id);
create index on clients (tenant_id, phone);
create index on clients (tenant_id, last_visit_at);
create index clients_name_trgm on clients using gin ((first_name || ' ' || coalesce(last_name, '')) gin_trgm_ops);

create table client_notes (
  id         uuid primary key default gen_random_uuid(),
  tenant_id  uuid not null references tenants(id) on delete cascade,
  client_id  uuid not null references clients(id) on delete cascade,
  author_id  uuid references users(id) on delete set null,
  body       text not null,
  pinned     boolean not null default false,
  created_at timestamptz not null default now()
);
create index on client_notes (client_id);

create table client_photos (
  id             uuid primary key default gen_random_uuid(),
  tenant_id      uuid not null references tenants(id) on delete cascade,
  client_id      uuid not null references clients(id) on delete cascade,
  url            text not null,
  caption        text,
  appointment_id uuid,
  taken_at       timestamptz not null default now()
);
create index on client_photos (client_id);

-- ════════════════════════════════════════════════════════════════════
-- BOOKING POLICIES & PAGES
-- ════════════════════════════════════════════════════════════════════

create table cancellation_policies (
  id               uuid primary key default gen_random_uuid(),
  tenant_id        uuid not null references tenants(id) on delete cascade,
  name             text not null default 'Standard policy',
  hours_required   int not null default 24,
  fee_cents        bigint not null default 0,
  deposit_required boolean not null default false,
  created_at       timestamptz not null default now(),
  updated_at       timestamptz not null default now()
);
create index on cancellation_policies (tenant_id);

create table booking_pages (
  id              uuid primary key default gen_random_uuid(),
  tenant_id       uuid not null references tenants(id) on delete cascade,
  slug            text not null unique,
  logo_url        text,
  cover_url       text,
  primary_color   text not null default '#1a1a1f',
  accent_color    text not null default '#7C5CFF',
  blurb           text,
  intro_video_url text,
  policy_id       uuid references cancellation_policies(id) on delete set null,
  is_published    boolean not null default false,
  created_at      timestamptz not null default now(),
  updated_at      timestamptz not null default now()
);
create index on booking_pages (tenant_id);

-- ════════════════════════════════════════════════════════════════════
-- CALENDAR & BOOKING
-- ════════════════════════════════════════════════════════════════════

create table appointments (
  id                  uuid primary key default gen_random_uuid(),
  tenant_id           uuid not null references tenants(id) on delete cascade,
  location_id         uuid not null references locations(id) on delete cascade,
  client_id           uuid references clients(id) on delete set null,
  staff_id            uuid not null references staff_profiles(id) on delete restrict,
  starts_at           timestamptz not null,
  ends_at             timestamptz not null check (ends_at > starts_at),
  status              appointment_status not null default 'booked',
  source              appointment_source not null default 'internal',
  deposit_status      deposit_status not null default 'none',
  notes               text,
  cancellation_reason text,
  created_by          uuid references users(id) on delete set null,
  created_at          timestamptz not null default now(),
  updated_at          timestamptz not null default now(),
  -- prevent double-booking a staff member for non-canceled appointments
  constraint no_staff_overlap exclude using gist (
    staff_id with =,
    tstzrange(starts_at, ends_at) with &&
  ) where (status <> 'canceled')
);
create index on appointments (tenant_id, location_id, starts_at);
create index on appointments (staff_id, starts_at);
create index on appointments (client_id);
create index on appointments (tenant_id, status);

create table appointment_services (
  id             uuid primary key default gen_random_uuid(),
  tenant_id      uuid not null references tenants(id) on delete cascade,
  appointment_id uuid not null references appointments(id) on delete cascade,
  service_id     uuid references services(id) on delete set null,
  name           text not null,                 -- snapshot
  duration_min   int not null,                  -- snapshot
  price_cents    bigint not null                -- snapshot
);
create index on appointment_services (appointment_id);

create table waitlist_entries (
  id          uuid primary key default gen_random_uuid(),
  tenant_id   uuid not null references tenants(id) on delete cascade,
  location_id uuid not null references locations(id) on delete cascade,
  client_id   uuid not null references clients(id) on delete cascade,
  service_ids uuid[] not null default '{}',
  staff_id    uuid references staff_profiles(id) on delete set null,
  earliest_at timestamptz,
  latest_at   timestamptz,
  status      waitlist_status not null default 'active',
  notified_at timestamptz,
  created_at  timestamptz not null default now()
);
create index on waitlist_entries (tenant_id, status);

-- Short-lived holds while a guest completes the public booking flow.
create table slot_holds (
  id          uuid primary key default gen_random_uuid(),
  tenant_id   uuid not null references tenants(id) on delete cascade,
  staff_id    uuid not null references staff_profiles(id) on delete cascade,
  starts_at   timestamptz not null,
  ends_at     timestamptz not null,
  expires_at  timestamptz not null default now() + interval '5 minutes',
  created_at  timestamptz not null default now()
);
create index on slot_holds (staff_id, starts_at);
create index on slot_holds (expires_at);

-- ════════════════════════════════════════════════════════════════════
-- PAYMENTS
-- ════════════════════════════════════════════════════════════════════

create table payment_methods (
  id            uuid primary key default gen_random_uuid(),
  tenant_id     uuid not null references tenants(id) on delete cascade,
  client_id     uuid not null references clients(id) on delete cascade,
  stripe_pm_id  text not null,
  brand         text,
  last4         text,
  exp_month     int,
  exp_year      int,
  is_default    boolean not null default false,
  created_at    timestamptz not null default now()
);
create index on payment_methods (client_id);

create table payments (
  id             uuid primary key default gen_random_uuid(),
  tenant_id      uuid not null references tenants(id) on delete cascade,
  client_id      uuid references clients(id) on delete set null,
  appointment_id uuid references appointments(id) on delete set null,
  stripe_pi_id   text,
  type           payment_type not null default 'service',
  amount_cents   bigint not null,
  status         payment_status not null default 'pending',
  created_at     timestamptz not null default now()
);
create index on payments (tenant_id);
create index on payments (appointment_id);

create table refunds (
  id               uuid primary key default gen_random_uuid(),
  tenant_id        uuid not null references tenants(id) on delete cascade,
  payment_id       uuid not null references payments(id) on delete cascade,
  stripe_refund_id text,
  amount_cents     bigint not null,
  reason           text,
  created_at       timestamptz not null default now()
);
create index on refunds (payment_id);

-- ════════════════════════════════════════════════════════════════════
-- MESSAGING & AUTOMATION
-- ════════════════════════════════════════════════════════════════════

create table automation_rules (
  id            uuid primary key default gen_random_uuid(),
  tenant_id     uuid not null references tenants(id) on delete cascade,
  trigger       automation_trigger not null,
  channel       message_channel not null default 'sms',
  template_body text not null,
  is_active     boolean not null default true,
  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now(),
  unique (tenant_id, trigger, channel)
);
create index on automation_rules (tenant_id);

create table messages (
  id                  uuid primary key default gen_random_uuid(),
  tenant_id           uuid not null references tenants(id) on delete cascade,
  client_id           uuid references clients(id) on delete set null,
  channel             message_channel not null default 'sms',
  direction           message_direction not null,
  body                text not null,
  status              message_status not null default 'queued',
  provider_id         text,                          -- twilio sid / gmail id
  related_appointment_id uuid references appointments(id) on delete set null,
  automation_id       uuid references automation_rules(id) on delete set null,
  sent_by_user_id     uuid references users(id) on delete set null,
  created_at          timestamptz not null default now()
);
create index on messages (tenant_id, created_at desc);
create index on messages (client_id, created_at);

create table consent_log (
  id          uuid primary key default gen_random_uuid(),
  tenant_id   uuid not null references tenants(id) on delete cascade,
  client_id   uuid not null references clients(id) on delete cascade,
  channel     message_channel not null,
  opted_in    boolean not null,
  source      text not null,
  occurred_at timestamptz not null default now()
);
create index on consent_log (client_id);

-- ════════════════════════════════════════════════════════════════════
-- AI & SYSTEM
-- ════════════════════════════════════════════════════════════════════

create table ai_runs (
  id            uuid primary key default gen_random_uuid(),
  tenant_id     uuid not null references tenants(id) on delete cascade,
  feature       text not null,                  -- 'smart_reply', 'no_show_recovery', ...
  model         text not null,
  input_tokens  int not null default 0,
  output_tokens int not null default 0,
  cost_cents    numeric(10,4) not null default 0,
  latency_ms    int,
  feedback      int,                            -- -1 / 0 / 1
  created_at    timestamptz not null default now()
);
create index on ai_runs (tenant_id, created_at);

create table audit_log (
  id         uuid primary key default gen_random_uuid(),
  tenant_id  uuid not null references tenants(id) on delete cascade,
  actor_id   uuid references users(id) on delete set null,
  action     text not null,
  entity     text not null,
  entity_id  uuid,
  diff       jsonb,
  ip         text,
  user_agent text,
  created_at timestamptz not null default now()
);
create index on audit_log (tenant_id, created_at desc);

-- Idempotency ledger for all inbound webhooks (Stripe, Twilio, Gmail).
create table webhooks_inbox (
  id           uuid primary key default gen_random_uuid(),
  provider     text not null,
  event_id     text not null,
  payload      jsonb not null,
  processed_at timestamptz,
  created_at   timestamptz not null default now(),
  unique (provider, event_id)
);

-- ─── updated_at triggers ────────────────────────────────────────────
do $$
declare t text;
begin
  foreach t in array array[
    'tenants','locations','users','tenant_members','service_categories',
    'services','staff_profiles','staff_schedules','clients',
    'cancellation_policies','booking_pages','appointments','automation_rules'
  ] loop
    execute format(
      'create trigger trg_%1$s_updated_at before update on %1$s
       for each row execute function set_updated_at()', t);
  end loop;
end $$;
