-- ════════════════════════════════════════════════════════════════════
-- Rox · local dev seed
-- A demo salon with services, staff, schedule, clients and appointments.
-- Run automatically by `supabase start` / `supabase db reset`.
-- ════════════════════════════════════════════════════════════════════

do $$
declare
  v_tenant   uuid := '11111111-1111-1111-1111-111111111111';
  v_location uuid := '22222222-2222-2222-2222-222222222222';
  v_cat_hair uuid := gen_random_uuid();
  v_svc_cut  uuid := gen_random_uuid();
  v_svc_color uuid := gen_random_uuid();
  v_staff_1  uuid := '33333333-3333-3333-3333-333333333333';
  v_staff_2  uuid := gen_random_uuid();
  v_client_1 uuid := gen_random_uuid();
  v_client_2 uuid := gen_random_uuid();
  d int;
begin
  insert into tenants (id, name, slug, timezone, plan, onboarding_step)
  values (v_tenant, 'Lumen Studio', 'lumen-studio', 'America/New_York', 'growth', 8);

  insert into locations (id, tenant_id, name, timezone, phone, is_primary)
  values (v_location, v_tenant, 'Lumen Studio — Downtown', 'America/New_York', '+12125550100', true);

  insert into service_categories (id, tenant_id, name, sort_order)
  values (v_cat_hair, v_tenant, 'Hair', 0);

  insert into services (id, tenant_id, category_id, name, duration_min, price_cents, deposit_cents, color)
  values
    (v_svc_cut, v_tenant, v_cat_hair, 'Cut & style', 60, 8500, 2000, '#7C5CFF'),
    (v_svc_color, v_tenant, v_cat_hair, 'Balayage', 150, 22000, 5000, '#22A0A0');

  insert into staff_profiles (id, tenant_id, display_name, title, color)
  values
    (v_staff_1, v_tenant, 'Camille Ortega', 'Owner & Master Stylist', '#7C5CFF'),
    (v_staff_2, v_tenant, 'Tasha Brooks', 'Senior Stylist', '#22A0A0');

  -- Mon–Sat 9–18 for both stylists
  for d in 1..6 loop
    insert into staff_schedules (tenant_id, location_id, staff_id, day_of_week, start_time, end_time)
    values
      (v_tenant, v_location, v_staff_1, d, '09:00', '18:00'),
      (v_tenant, v_location, v_staff_2, d, '09:00', '18:00');
  end loop;

  insert into clients (id, tenant_id, location_id, first_name, last_name, email, phone, visit_count, last_visit_at)
  values
    (v_client_1, v_tenant, v_location, 'Maya', 'Rivera', 'maya@example.com', '+12125550111', 6, now() - interval '40 days'),
    (v_client_2, v_tenant, v_location, 'Jordan', 'Park', 'jordan@example.com', '+12125550112', 2, now() - interval '12 days');

  insert into appointments (tenant_id, location_id, client_id, staff_id, starts_at, ends_at, status, source)
  values
    (v_tenant, v_location, v_client_1, v_staff_1,
       date_trunc('day', now()) + interval '10 hours',
       date_trunc('day', now()) + interval '11 hours', 'confirmed', 'online'),
    (v_tenant, v_location, v_client_2, v_staff_2,
       date_trunc('day', now()) + interval '13 hours',
       date_trunc('day', now()) + interval '15 hours 30 minutes', 'booked', 'internal');

  insert into automation_rules (tenant_id, trigger, channel, template_body)
  values
    (v_tenant, 'appointment_booked', 'sms',
       'Hi {{client.first_name}}! Your appointment at {{salon.name}} is booked for {{appointment.time}}. Reply C to confirm.'),
    (v_tenant, 'reminder_24h', 'sms',
       'Reminder: you have {{appointment.service}} tomorrow at {{appointment.time}} with {{salon.name}}. See you soon!'),
    (v_tenant, 'no_show', 'sms',
       'We missed you today, {{client.first_name}}. Tap to rebook anytime: {{booking_link}}');

  insert into booking_pages (tenant_id, slug, blurb, is_published)
  values (v_tenant, 'lumen-studio', 'Modern color & cuts in downtown.', true);
end $$;
