'use client';

import { motion } from 'framer-motion';

type Appt = {
  time: string;
  client: string;
  service: string;
  top: number;
  height: number;
  status: 'booked' | 'confirmed' | 'completed';
};

const appts: Appt[] = [
  { time: '9:00', client: 'Maya R.', service: 'Balayage', top: 8, height: 92, status: 'completed' },
  { time: '10:30', client: 'Jordan P.', service: 'Cut & style', top: 108, height: 58, status: 'confirmed' },
  { time: '12:00', client: 'Aisha K.', service: 'Color + gloss', top: 174, height: 80, status: 'confirmed' },
  { time: '2:00', client: 'Devon L.', service: 'Consultation', top: 262, height: 44, status: 'booked' },
];

const statusRing: Record<Appt['status'], string> = {
  booked: 'border-l-status-booked',
  confirmed: 'border-l-status-confirmed',
  completed: 'border-l-status-completed',
};

/** A calm, animated mock of the Rox calendar — the homepage hero visual. */
export function HeroVisual() {
  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
      className="relative mx-auto w-full max-w-sm"
    >
      {/* soft glow */}
      <div className="absolute -inset-6 -z-10 rounded-[2rem] bg-brand/20 blur-3xl" />

      <div className="overflow-hidden rounded-[1.75rem] border border-border bg-card shadow-lift">
        {/* phone status bar */}
        <div className="flex items-center justify-between border-b border-border px-5 py-3.5">
          <div>
            <p className="text-sm font-semibold">Today</p>
            <p className="text-xs text-muted-foreground">Tuesday, May 20</p>
          </div>
          <div className="rounded-full bg-success/12 px-2.5 py-1 text-xs font-medium text-success">
            $1,240 booked
          </div>
        </div>

        {/* calendar grid */}
        <div className="relative h-[340px] px-3 py-3">
          {[0, 1, 2, 3, 4].map((i) => (
            <div
              key={i}
              className="absolute left-12 right-3 border-t border-dashed border-border/70"
              style={{ top: 14 + i * 88 }}
            />
          ))}
          {['9 AM', '10', '11', '12', '1 PM'].map((label, i) => (
            <span
              key={label}
              className="absolute left-3 text-[10px] text-muted-foreground"
              style={{ top: 9 + i * 88 }}
            >
              {label}
            </span>
          ))}

          {appts.map((appt, i) => (
            <motion.div
              key={appt.client}
              initial={{ opacity: 0, x: 12 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.35 + i * 0.12, duration: 0.4 }}
              className={`absolute left-12 right-3 rounded-lg border border-border border-l-[3px] bg-card px-3 py-2 shadow-soft ${statusRing[appt.status]}`}
              style={{ top: appt.top, height: appt.height }}
            >
              <p className="text-xs font-semibold leading-tight">{appt.client}</p>
              <p className="text-[11px] text-muted-foreground">{appt.service}</p>
            </motion.div>
          ))}
        </div>

        {/* AI nudge */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 1, duration: 0.45 }}
          className="m-3 mt-0 flex items-start gap-2.5 rounded-xl bg-accent px-3.5 py-3"
        >
          <span className="mt-0.5 grid size-5 shrink-0 place-items-center rounded-full bg-brand text-[10px] font-bold text-brand-foreground">
            AI
          </span>
          <p className="text-xs leading-snug text-accent-foreground">
            <span className="font-medium">2 open slots tomorrow.</span> Want Rox
            to text your waitlist?
          </p>
        </motion.div>
      </div>
    </motion.div>
  );
}
