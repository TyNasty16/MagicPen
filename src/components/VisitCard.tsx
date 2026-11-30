import { useState } from 'react';
import type { Appointment } from '../db/db';
import { upcomingVisit, VISIT_DISMISS_KEY as DISMISS_KEY } from '../lib/appointments';
import { addDays, dayKey, fromDayKey } from '../lib/dates';

// Visit reminder on Home (workflow 23): the day before and the day of an appointment. Facts only.
const readDismissed = () => { try { return localStorage.getItem(DISMISS_KEY) ?? ''; } catch { return ''; } };

export default function VisitCard({ appointments, now }: { appointments: Appointment[]; now: Date }) {
  const today = dayKey(now);
  const [dismissed, setDismissed] = useState(readDismissed);
  const visit = upcomingVisit(appointments, today, dayKey(addDays(now, 1)));
  if (!visit || dismissed === today) return null;
  const date = fromDayKey(visit.appt.date).toLocaleDateString(undefined, { weekday: 'short', day: 'numeric', month: 'short' });
  const dismiss = () => {
    setDismissed(today);
    try { localStorage.setItem(DISMISS_KEY, today); } catch { /* storage blocked: hidden for this visit only */ }
  };
  return (
    <section className="rounded-card bg-surface p-4 shadow-soft" aria-label="Appointment reminder">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <h2 className="font-serif text-xl font-semibold">{visit.when === 'today' ? 'Appointment today' : 'Appointment tomorrow'}</h2>
          <p className="mt-0.5 text-sm text-muted">{date}{visit.appt.who ? ` · ${visit.appt.who}` : ''}</p>
        </div>
        <button type="button" onClick={dismiss} className="-mt-2 -mr-2 min-h-11 px-2 text-sm text-muted underline">Dismiss</button>
      </div>
      <a href="#/report?from=home" className="mt-3 grid min-h-11 place-items-center rounded-2xl bg-accent font-semibold text-on-accent">Make report for this visit</a>
    </section>
  );
}
