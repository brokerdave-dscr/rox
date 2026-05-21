'use client';

import { useActionState } from 'react';
import { Loader2, Sparkles } from 'lucide-react';
import { createSalon, type OnboardingResult } from '@/server/actions/onboarding';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';

const TIMEZONES = [
  'America/New_York',
  'America/Chicago',
  'America/Denver',
  'America/Los_Angeles',
  'America/Phoenix',
  'America/Anchorage',
  'Pacific/Honolulu',
];

export function OnboardingForm() {
  const [state, formAction, pending] = useActionState<OnboardingResult, FormData>(
    createSalon,
    undefined,
  );

  return (
    <div className="w-full max-w-md space-y-7">
      <div className="space-y-2">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-accent px-2.5 py-1 text-xs font-medium text-accent-foreground">
          <Sparkles className="size-3" /> Step 1 of 8
        </span>
        <h1 className="text-2xl font-semibold tracking-tight">
          Let’s set up your salon
        </h1>
        <p className="text-sm text-muted-foreground">
          Just the basics — you can change everything later. This takes about a
          minute.
        </p>
      </div>

      <form action={formAction} className="space-y-4">
        <div className="space-y-1.5">
          <Label htmlFor="name">Salon name</Label>
          <Input id="name" name="name" required placeholder="Lumen Studio" />
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="timezone">Time zone</Label>
          <select
            id="timezone"
            name="timezone"
            defaultValue="America/New_York"
            className="flex h-10 w-full rounded-lg border border-input bg-card px-3 text-sm focus-visible:border-ring focus-visible:ring-2 focus-visible:ring-ring/30 focus-visible:outline-none"
          >
            {TIMEZONES.map((tz) => (
              <option key={tz} value={tz}>
                {tz.replace('America/', '').replace('_', ' ')}
              </option>
            ))}
          </select>
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="phone">Salon phone (optional)</Label>
          <Input
            id="phone"
            name="phone"
            type="tel"
            placeholder="+1 (212) 555-0100"
          />
        </div>

        {state?.error && (
          <p className="text-sm text-destructive">{state.error}</p>
        )}

        <Button type="submit" size="lg" className="w-full" disabled={pending}>
          {pending && <Loader2 className="size-4 animate-spin" />}
          Create my salon
        </Button>
      </form>
    </div>
  );
}
