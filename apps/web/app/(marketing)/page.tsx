import Link from 'next/link';
import {
  ArrowRight,
  CalendarDays,
  Check,
  MessageSquareText,
  Sparkles,
  Star,
  X,
  Zap,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { HeroVisual } from '@/components/marketing/hero-visual';

const features = [
  {
    icon: CalendarDays,
    eyebrow: 'Smart calendar',
    title: 'A calendar that feels like an iPhone, not a spreadsheet',
    body: 'Drag to reschedule, swipe between days, reassign staff with a flick. 60fps interactions, buffer times, waitlist — and it is genuinely fast on your phone.',
    points: ['Drag & drop everything', 'Day, 3-day & week views', 'Live conflict detection'],
  },
  {
    icon: MessageSquareText,
    eyebrow: 'AI texting',
    title: 'AI texts your clients back so you don’t have to',
    body: 'Confirmations, reminders, no-show recovery and rebooking nudges send themselves. When a client replies, Rox drafts the perfect response in one tap.',
    points: ['Two-way SMS inbox', 'Automated reminders', 'AI smart replies'],
  },
  {
    icon: Sparkles,
    eyebrow: 'Online booking',
    title: 'Beautiful booking pages that actually convert',
    body: 'A branded, mobile-first booking flow your clients finish in under a minute. No app, no account — just your colors, your services, your link.',
    points: ['One-minute booking flow', 'Deposits & no-show policies', 'Share straight to Instagram'],
  },
];

const compareRows = [
  { feature: 'Transparent flat pricing', rox: true, others: false },
  { feature: 'Built mobile-first', rox: true, others: false },
  { feature: 'AI texting & rebooking', rox: true, others: false },
  { feature: 'No card processing markup', rox: true, others: false },
  { feature: 'Onboard in under 10 minutes', rox: true, others: false },
  { feature: 'No setup fees or contracts', rox: true, others: false },
];

const plans = [
  {
    name: 'Starter',
    price: 49,
    tagline: 'Solo stylists & booth renters',
    features: ['1 staff member', 'Calendar & online booking', '200 SMS / month', 'Card on file'],
  },
  {
    name: 'Growth',
    price: 99,
    tagline: 'Small salons hitting their stride',
    featured: true,
    features: ['Up to 5 staff', '1,000 SMS / month', 'AI smart replies', 'Branded booking page'],
  },
  {
    name: 'Pro',
    price: 179,
    tagline: 'Busy & multi-location salons',
    features: ['Unlimited staff', '5,000 SMS / month', 'Full AI suite', 'Advanced reports'],
  },
];

const testimonials = [
  {
    quote:
      'I switched from Vagaro on a Sunday and was taking bookings by Monday. My no-shows dropped by half in the first month.',
    name: 'Camille Ortega',
    role: 'Owner, Lumen Studio',
  },
  {
    quote:
      'The texting alone pays for it. Rox rebooks clients I would have completely forgotten about.',
    name: 'Tasha Brooks',
    role: 'Master stylist, The Chair Co.',
  },
  {
    quote:
      'Finally, salon software that does not stress me out. It is quiet, fast, and it just works on my phone.',
    name: 'Priya Nair',
    role: 'Owner, Gloss & Co.',
  },
];

export default function HomePage() {
  return (
    <>
      {/* ─── Hero ─────────────────────────────────────────────── */}
      <section className="relative overflow-hidden">
        <div className="absolute inset-0 -z-10 bg-[radial-gradient(60%_50%_at_50%_0%,oklch(0.95_0.04_290),transparent)]" />
        <div className="mx-auto grid max-w-6xl items-center gap-12 px-5 py-20 lg:grid-cols-2 lg:py-28">
          <div className="space-y-7">
            <Badge variant="brand" className="gap-1.5">
              <Zap className="size-3" /> AI-powered, mobile-first
            </Badge>
            <h1 className="text-4xl font-semibold tracking-tight text-balance sm:text-5xl lg:text-6xl">
              The AI-powered growth platform for modern salons
            </h1>
            <p className="max-w-md text-lg text-muted-foreground text-balance">
              Booking, reminders, payments, and AI automation — built
              mobile-first and priced like a 2026 product. The salon software
              that finally feels calm.
            </p>
            <div className="flex flex-wrap items-center gap-3">
              <Button asChild size="lg" variant="primary">
                <Link href="/signup">
                  Start free trial <ArrowRight className="size-4" />
                </Link>
              </Button>
              <Button asChild size="lg" variant="outline">
                <Link href="/#features">Watch 90s demo</Link>
              </Button>
            </div>
            <p className="text-sm text-muted-foreground">
              14-day free trial · No credit card · Cancel anytime
            </p>
          </div>
          <HeroVisual />
        </div>
      </section>

      {/* ─── Social proof ─────────────────────────────────────── */}
      <section className="border-y border-border bg-secondary/40">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-center gap-x-10 gap-y-3 px-5 py-6 text-sm text-muted-foreground">
          <span className="font-medium text-foreground">
            Trusted by 1,200+ modern salons
          </span>
          <span className="hidden sm:inline">·</span>
          <span>4.9/5 average rating</span>
          <span className="hidden sm:inline">·</span>
          <span>$0 setup fees, ever</span>
        </div>
      </section>

      {/* ─── Features ─────────────────────────────────────────── */}
      <section id="features" className="mx-auto max-w-6xl space-y-20 px-5 py-24">
        <div className="mx-auto max-w-2xl space-y-4 text-center">
          <Badge variant="brand">Features</Badge>
          <h2 className="text-3xl font-semibold tracking-tight text-balance sm:text-4xl">
            Everything you need to grow. Nothing you don’t.
          </h2>
          <p className="text-muted-foreground">
            Every feature answers one question: does it save time or make
            money? If not, we left it out.
          </p>
        </div>

        {features.map((feature, i) => (
          <div
            key={feature.title}
            className={`grid items-center gap-10 lg:grid-cols-2 ${
              i % 2 === 1 ? 'lg:[&>div:first-child]:order-2' : ''
            }`}
          >
            <div className="space-y-5">
              <div className="flex size-12 items-center justify-center rounded-xl bg-accent text-accent-foreground">
                <feature.icon className="size-6" />
              </div>
              <p className="text-sm font-medium uppercase tracking-wide text-brand">
                {feature.eyebrow}
              </p>
              <h3 className="text-2xl font-semibold tracking-tight text-balance">
                {feature.title}
              </h3>
              <p className="text-muted-foreground">{feature.body}</p>
              <ul className="space-y-2">
                {feature.points.map((point) => (
                  <li key={point} className="flex items-center gap-2 text-sm">
                    <Check className="size-4 text-success" />
                    {point}
                  </li>
                ))}
              </ul>
            </div>
            <div className="aspect-[4/3] rounded-2xl border border-border bg-gradient-to-br from-accent to-secondary shadow-soft" />
          </div>
        ))}
      </section>

      {/* ─── Comparison ───────────────────────────────────────── */}
      <section id="compare" className="border-y border-border bg-secondary/40">
        <div className="mx-auto max-w-3xl px-5 py-24">
          <div className="mb-10 space-y-3 text-center">
            <Badge variant="brand">Compare</Badge>
            <h2 className="text-3xl font-semibold tracking-tight">
              Rox vs. the old guard
            </h2>
            <p className="text-muted-foreground">
              Mangomint, Boulevard, Vagaro and Mindbody are powerful — and
              bloated, desktop-first, and expensive. Rox is the modern answer.
            </p>
          </div>
          <div className="overflow-hidden rounded-xl border border-border bg-card">
            <div className="grid grid-cols-[1fr_auto_auto] gap-4 border-b border-border bg-secondary/60 px-5 py-3 text-sm font-medium">
              <span>Feature</span>
              <span className="w-16 text-center text-brand">Rox</span>
              <span className="w-16 text-center text-muted-foreground">Others</span>
            </div>
            {compareRows.map((row) => (
              <div
                key={row.feature}
                className="grid grid-cols-[1fr_auto_auto] items-center gap-4 border-b border-border px-5 py-3.5 text-sm last:border-0"
              >
                <span>{row.feature}</span>
                <span className="flex w-16 justify-center">
                  <Check className="size-5 text-success" />
                </span>
                <span className="flex w-16 justify-center">
                  <X className="size-5 text-muted-foreground" />
                </span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ─── Pricing teaser ───────────────────────────────────── */}
      <section id="pricing" className="mx-auto max-w-6xl px-5 py-24">
        <div className="mb-12 space-y-3 text-center">
          <Badge variant="brand">Pricing</Badge>
          <h2 className="text-3xl font-semibold tracking-tight sm:text-4xl">
            Transparent pricing. No hidden fees.
          </h2>
          <p className="text-muted-foreground">
            Start free for 14 days. No credit card required.
          </p>
        </div>
        <div className="grid gap-6 md:grid-cols-3">
          {plans.map((plan) => (
            <div
              key={plan.name}
              className={`relative flex flex-col rounded-2xl border bg-card p-6 shadow-soft ${
                plan.featured
                  ? 'border-brand ring-1 ring-brand'
                  : 'border-border'
              }`}
            >
              {plan.featured && (
                <Badge variant="brand" className="absolute -top-3 left-6">
                  Most popular
                </Badge>
              )}
              <h3 className="text-lg font-semibold">{plan.name}</h3>
              <p className="text-sm text-muted-foreground">{plan.tagline}</p>
              <p className="mt-4 text-4xl font-semibold tracking-tight">
                ${plan.price}
                <span className="text-base font-normal text-muted-foreground">
                  /mo
                </span>
              </p>
              <ul className="mt-6 flex-1 space-y-2.5">
                {plan.features.map((f) => (
                  <li key={f} className="flex items-center gap-2 text-sm">
                    <Check className="size-4 text-success" />
                    {f}
                  </li>
                ))}
              </ul>
              <Button
                asChild
                variant={plan.featured ? 'brand' : 'outline'}
                className="mt-6 w-full"
              >
                <Link href="/signup">Start free trial</Link>
              </Button>
            </div>
          ))}
        </div>
        <p className="mt-6 text-center text-sm text-muted-foreground">
          SMS overage billed transparently at $0.02/message. Your own Stripe
          rates — we add zero markup.
        </p>
      </section>

      {/* ─── Testimonials ─────────────────────────────────────── */}
      <section className="border-y border-border bg-secondary/40">
        <div className="mx-auto max-w-6xl px-5 py-24">
          <h2 className="mb-10 text-center text-3xl font-semibold tracking-tight">
            Salon owners finally feel calm
          </h2>
          <div className="grid gap-6 md:grid-cols-3">
            {testimonials.map((t) => (
              <figure
                key={t.name}
                className="flex flex-col rounded-2xl border border-border bg-card p-6 shadow-soft"
              >
                <div className="mb-3 flex gap-0.5">
                  {Array.from({ length: 5 }).map((_, i) => (
                    <Star
                      key={i}
                      className="size-4 fill-warning text-warning"
                    />
                  ))}
                </div>
                <blockquote className="flex-1 text-sm leading-relaxed">
                  “{t.quote}”
                </blockquote>
                <figcaption className="mt-4 border-t border-border pt-4">
                  <p className="text-sm font-semibold">{t.name}</p>
                  <p className="text-xs text-muted-foreground">{t.role}</p>
                </figcaption>
              </figure>
            ))}
          </div>
        </div>
      </section>

      {/* ─── Final CTA ────────────────────────────────────────── */}
      <section className="mx-auto max-w-6xl px-5 py-24">
        <div className="relative overflow-hidden rounded-3xl bg-primary px-8 py-16 text-center text-primary-foreground">
          <div className="absolute inset-0 -z-0 bg-[radial-gradient(50%_60%_at_50%_0%,oklch(0.58_0.21_290_/_45%),transparent)]" />
          <div className="relative space-y-5">
            <h2 className="text-3xl font-semibold tracking-tight text-balance sm:text-4xl">
              Your salon, running itself by tomorrow morning
            </h2>
            <p className="mx-auto max-w-md text-primary-foreground/70">
              Set up in under 10 minutes. Take your first online booking today.
            </p>
            <Button asChild size="lg" variant="brand">
              <Link href="/signup">
                Start your free trial <ArrowRight className="size-4" />
              </Link>
            </Button>
          </div>
        </div>
      </section>
    </>
  );
}
