import type { Metadata } from 'next';
import Link from 'next/link';
import { Check } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';

export const metadata: Metadata = {
  title: 'Pricing',
  description:
    'Transparent flat pricing for modern salons. Start free for 14 days — no credit card, no setup fees, no contracts.',
};

const plans = [
  {
    name: 'Starter',
    price: 49,
    tagline: 'Solo stylists & booth renters',
    features: [
      '1 staff member',
      'Smart calendar',
      'Online booking page',
      '200 SMS / month',
      'Card on file',
      'Email reminders',
    ],
  },
  {
    name: 'Growth',
    price: 99,
    tagline: 'Small salons hitting their stride',
    featured: true,
    features: [
      'Up to 5 staff',
      'Everything in Starter',
      '1,000 SMS / month',
      'AI smart replies',
      'Automation rules',
      'Branded booking page',
    ],
  },
  {
    name: 'Pro',
    price: 179,
    tagline: 'Busy & multi-location salons',
    features: [
      'Unlimited staff',
      'Everything in Growth',
      '5,000 SMS / month',
      'Full AI suite',
      'Multi-location',
      'Advanced reports & priority support',
    ],
  },
];

const faqs = [
  {
    q: 'Is there really no setup fee?',
    a: 'Correct. No setup fees, no onboarding fees, no contracts. Start free for 14 days and cancel anytime.',
  },
  {
    q: 'Do you mark up card processing?',
    a: 'Never. You connect your own Stripe account and pay Stripe’s standard rates. Rox adds zero markup.',
  },
  {
    q: 'What happens if I go over my SMS allowance?',
    a: 'Overage is billed transparently at $0.02 per message — no surprise tiers or hidden fees.',
  },
];

export default function PricingPage() {
  return (
    <>
      <section className="mx-auto max-w-6xl px-5 py-20 text-center">
        <Badge variant="brand">Pricing</Badge>
        <h1 className="mt-4 text-4xl font-semibold tracking-tight text-balance sm:text-5xl">
          Transparent pricing. No hidden fees.
        </h1>
        <p className="mx-auto mt-4 max-w-md text-muted-foreground">
          Priced like a 2026 product — not a 2010 one. Start free for 14 days,
          no credit card required.
        </p>
      </section>

      <section className="mx-auto grid max-w-6xl gap-6 px-5 pb-20 md:grid-cols-3">
        {plans.map((plan) => (
          <div
            key={plan.name}
            className={`relative flex flex-col rounded-2xl border bg-card p-6 shadow-soft ${
              plan.featured ? 'border-brand ring-1 ring-brand' : 'border-border'
            }`}
          >
            {plan.featured && (
              <Badge variant="brand" className="absolute -top-3 left-6">
                Most popular
              </Badge>
            )}
            <h2 className="text-lg font-semibold">{plan.name}</h2>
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
                  <Check className="size-4 shrink-0 text-success" />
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
      </section>

      <section className="border-t border-border bg-secondary/40">
        <div className="mx-auto max-w-3xl px-5 py-20">
          <h2 className="mb-8 text-center text-2xl font-semibold tracking-tight">
            Frequently asked
          </h2>
          <div className="space-y-4">
            {faqs.map((faq) => (
              <div
                key={faq.q}
                className="rounded-xl border border-border bg-card p-5"
              >
                <h3 className="text-sm font-semibold">{faq.q}</h3>
                <p className="mt-1.5 text-sm text-muted-foreground">{faq.a}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
