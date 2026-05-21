-- ════════════════════════════════════════════════════════════════════
-- Rox · 0004 · Row-level security
-- Default-deny everywhere. Tenant isolation via rox_member_tenant_ids().
-- Fine-grained role checks are enforced in Server Actions (requireRole).
-- Public booking reads go through SECURITY DEFINER RPCs, not table grants.
-- ════════════════════════════════════════════════════════════════════

-- ─── Standard tenant-isolated tables ────────────────────────────────
do $$
declare t text;
begin
  foreach t in array array[
    'locations','service_categories','services','staff_profiles',
    'service_staff','staff_schedules','staff_time_off','clients',
    'client_notes','client_photos','cancellation_policies','appointments',
    'appointment_services','waitlist_entries','slot_holds','payment_methods',
    'payments','refunds','automation_rules','messages','consent_log',
    'ai_runs','audit_log','invites'
  ] loop
    execute format('alter table %I enable row level security', t);
    execute format($f$
      create policy tenant_isolation on %1$I
        for all
        using (tenant_id in (select rox_member_tenant_ids()))
        with check (tenant_id in (select rox_member_tenant_ids()))
    $f$, t);
  end loop;
end $$;

-- ─── tenants ────────────────────────────────────────────────────────
alter table tenants enable row level security;

create policy tenants_member_read on tenants
  for select using (rox_has_tenant_access(id));

create policy tenants_owner_update on tenants
  for update using (rox_role(id) in ('owner', 'manager'))
  with check (rox_role(id) in ('owner', 'manager'));

-- ─── users ──────────────────────────────────────────────────────────
alter table users enable row level security;

-- See yourself, plus anyone sharing one of your tenants.
create policy users_visible on users
  for select using (
    id = auth.uid()
    or exists (
      select 1
      from tenant_members m_self
      join tenant_members m_other on m_other.tenant_id = m_self.tenant_id
      where m_self.user_id = auth.uid()
        and m_self.status = 'active'
        and m_other.user_id = users.id
    )
  );

create policy users_self_update on users
  for update using (id = auth.uid())
  with check (id = auth.uid());

-- ─── tenant_members ─────────────────────────────────────────────────
alter table tenant_members enable row level security;

create policy members_read on tenant_members
  for select using (
    user_id = auth.uid()
    or tenant_id in (select rox_member_tenant_ids())
  );

create policy members_manage on tenant_members
  for all
  using (rox_role(tenant_id) in ('owner', 'manager'))
  with check (rox_role(tenant_id) in ('owner', 'manager'));

-- ─── booking_pages: tenant-managed + public read when published ─────
alter table booking_pages enable row level security;

create policy booking_pages_tenant on booking_pages
  for all
  using (tenant_id in (select rox_member_tenant_ids()))
  with check (tenant_id in (select rox_member_tenant_ids()));

create policy booking_pages_public_read on booking_pages
  for select
  to anon
  using (is_published = true);

-- ─── webhooks_inbox: service-role only (RLS on, no policies) ────────
alter table webhooks_inbox enable row level security;
