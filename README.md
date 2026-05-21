# Rox

**The AI-powered growth platform for modern salons.**

A cloud-native salon operating system — booking, calendar, CRM, SMS and AI
automation — built mobile-first. See the full architecture in
[`.claude/plans/`](.) and the section breakdown below.

## Stack

Next.js 15 (App Router) · TypeScript · Tailwind v4 · shadcn-style UI ·
Supabase (Postgres + Auth + RLS + Realtime) · Stripe · Twilio · Anthropic
Claude · Inngest · Turborepo + pnpm.

## Monorepo layout

```
apps/web            Next.js application (marketing + app + booking)
packages/config     Shared TypeScript config
supabase/           SQL migrations, RLS, functions, seed
```

## Getting started

```bash
pnpm install

# 1. Provision the database (local Supabase)
supabase start                 # applies supabase/migrations + seed.sql

# 2. Configure environment
cp .env.example apps/web/.env.local   # fill in Supabase keys (+ Stripe/Twilio later)

# 3. Regenerate typed DB bindings (after the schema is live)
supabase gen types typescript --local \
  > apps/web/lib/supabase/database.types.ts

# 4. Run
pnpm dev                       # http://localhost:3000
```

## What's built (MVP-1 foundation)

- **Marketing site** — homepage + pricing, mobile-first, dark-mode aware.
- **Auth** — Google OAuth + email/password, session middleware, route guards.
- **Multi-tenant core** — full Postgres schema with RLS tenant isolation,
  JWT claims hook, conflict detection and slot-availability functions.
- **App shell** — responsive sidebar / mobile tab bar, tenant context.
- **Dashboard** — revenue, appointments, no-shows and AI-insights snapshot.
- **Onboarding** — salon bootstrap flow (step 1 of 8).

Calendar, CRM, booking flow, SMS and billing follow the 10-week roadmap in
the plan document.

## Scripts

| Command           | Description                       |
| ----------------- | --------------------------------- |
| `pnpm dev`        | Run the web app in dev mode       |
| `pnpm build`      | Production build                  |
| `pnpm typecheck`  | Type-check all packages           |
| `pnpm lint`       | Lint all packages                 |
