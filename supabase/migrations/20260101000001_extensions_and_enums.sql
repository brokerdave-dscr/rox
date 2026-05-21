-- ════════════════════════════════════════════════════════════════════
-- Rox · 0001 · Extensions & enum types
-- ════════════════════════════════════════════════════════════════════

create extension if not exists "uuid-ossp";
create extension if not exists "pgcrypto";
create extension if not exists "btree_gist";   -- exclusion constraints on time ranges
create extension if not exists "pg_trgm";      -- fuzzy client search

-- ─── Enums ──────────────────────────────────────────────────────────
create type member_role        as enum ('owner', 'manager', 'staff', 'front_desk');
create type member_status      as enum ('active', 'invited', 'disabled');
create type plan_tier          as enum ('trial', 'starter', 'growth', 'pro');
create type appointment_status as enum ('booked', 'confirmed', 'checked_in', 'completed', 'no_show', 'canceled');
create type appointment_source as enum ('internal', 'online', 'waitlist');
create type deposit_status     as enum ('none', 'required', 'authorized', 'paid', 'refunded');
create type message_channel    as enum ('sms', 'email');
create type message_direction  as enum ('inbound', 'outbound');
create type message_status     as enum ('queued', 'sent', 'delivered', 'failed', 'received');
create type payment_type       as enum ('deposit', 'service', 'tip', 'refund');
create type payment_status     as enum ('pending', 'succeeded', 'failed', 'refunded');
create type automation_trigger as enum (
  'appointment_booked', 'reminder_24h', 'reminder_2h',
  'no_show', 'rebooking_due', 'inactive_90d'
);
create type waitlist_status    as enum ('active', 'notified', 'booked', 'expired');
