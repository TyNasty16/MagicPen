import { useState } from 'react';
import InjectionWeekChart from '../components/InjectionWeekChart';
import PatternChart from '../components/PatternChart';
import SymptomSheet from '../components/SymptomSheet';
import { JournalHeader, Tape } from '../components/journal';
import type { Injection, Symptom } from '../db/db';
import { shortDate } from '../lib/dates';
import { tipFor } from '../lib/sideEffectText';
import { useDrug } from '../lib/useDrug';
import { injectionWeekAverages, recentCount, weeklyTrend } from '../lib/symptomMap';
import { patternByDay, symptomLabel } from '../lib/symptoms';

/** Drill-down for one symptom (Workflow 04c). */
export default function SymptomDetail({ type, symptoms, injections, onOpenHelp }: { type: string; symptoms: Symptom[]; injections: Injection[]; onOpenHelp: () => void }) {
  const drug = useDrug();
  const [editing, setEditing] = useState<Symptom>();
  const [tipOpen, setTipOpen] = useState(false);
  const [showAll, setShowAll] = useState(false);
  const label = symptomLabel(type);
  const entries = symptoms.filter((s) => s.type === type && s.severity >= 1);
  const buckets = patternByDay(symptoms, injections, type);
  const peak = buckets.reduce<(typeof buckets)[number] | undefined>((best, b) => (b.average !== undefined && (!best || b.average > best.average!) ? b : best), undefined);
  const weeks = injectionWeekAverages(symptoms, type, injections);
  const trend = weeklyTrend(weeks);
  const tip = tipFor(type, drug);
  const time = (iso: string) => new Date(iso).toLocaleTimeString(undefined, { hour: 'numeric', minute: '2-digit' });

  return (
    <div className="space-y-5 pt-1">
      <JournalHeader title={label} backHref="#/symptoms" size={40} />
      <div className="grid grid-cols-3 gap-2">
        <Stat value={String(recentCount(symptoms, type))} label="entries · 8 wks" />
        <Stat value={peak ? `Day ${peak.day}` : '—'} label={peak ? 'usual peak' : 'not enough data'} />
        <Stat
          value={`${trend === 'milder lately' ? '↓ ' : trend === 'stronger lately' ? '↑ ' : trend === 'about the same' ? '→ ' : ''}${trend}`}
          label="last 2 injection weeks"
          small
          tone={trend === 'stronger lately' ? 'text-rust' : ''}
        />
      </div>

      <section className="space-y-2" aria-labelledby="sd-days">
        <Tape colour="rose" tilt={-1.5} id="sd-days">Days after injection</Tape>
        {injections.length === 0 || !peak ? (
          <p className="text-pencil">Log your injections to see which days {label.toLowerCase()} tends to show up.</p>
        ) : (
          <PatternChart buckets={buckets} label={label} />
        )}
      </section>

      <section className="space-y-2" aria-labelledby="sd-weeks">
        <Tape colour="blue" tilt={1} id="sd-weeks">Each injection week</Tape>
        {weeks.length === 0 ? (
          <p className="text-pencil">No injections logged in the last 8 weeks.</p>
        ) : (
          <>
            <InjectionWeekChart weeks={weeks} label={label} />
            <p className="mt-1 text-[15px] leading-snug text-pencil">Average severity per week · dashed line = dose change · the trend above compares your last 2 injection weeks with the 2 before</p>
          </>
        )}
      </section>

      <section className="space-y-2" aria-labelledby="sd-tips">
        <Tape colour="butter" tilt={-1} id="sd-tips">Tips</Tape>
        <div className="border-l-4 border-tape-butter pl-3 text-lg leading-snug">
          <p className={tipOpen ? '' : 'line-clamp-2'}>{tip.text}</p>
          <button type="button" onClick={() => setTipOpen(!tipOpen)} className="min-h-11 min-w-11 pr-2 font-script text-xl text-ink-blue underline">{tipOpen ? 'less' : 'more'}</button>
          {tipOpen && <p className="text-[15px] text-pencil">Source: {tip.source}</p>}
          {tip.seeHelp && <button type="button" onClick={onOpenHelp} className="block min-h-11 text-rust underline">See “When to get help”</button>}
        </div>
      </section>

      <section className="space-y-2" aria-labelledby="sd-entries">
        <Tape colour="sage" tilt={1} id="sd-entries">Entries</Tape>
        <ul>
          {(showAll ? entries : entries.slice(0, 10)).map((s) => (
            <li key={s.id}>
              <button className="flex min-h-12 w-full items-baseline gap-3 border-b border-dashed border-dot py-1.5 text-left text-lg" onClick={() => setEditing(s)}>
                <span aria-hidden className="w-3.5 shrink-0 font-bold">−</span>
                <span className="min-w-0 flex-1">
                  <span className="block">{shortDate(new Date(s.datetime))} · {time(s.datetime)}</span>
                  {s.notes && <span className="block truncate text-[15px] text-pencil">{s.notes}</span>}
                </span>
                <span className="whitespace-nowrap font-script text-2xl font-bold"><span className="sr-only">Severity </span>{s.severity}/5</span>
              </button>
            </li>
          ))}
        </ul>
        {entries.length > 10 && (
          <button type="button" onClick={() => setShowAll(!showAll)} className="mt-1 min-h-11 w-full font-script text-xl text-ink-blue underline">
            {showAll ? 'show fewer' : `show all ${entries.length}`}
          </button>
        )}
      </section>
      {editing && <SymptomSheet key={editing.id} initial={editing} onDone={() => setEditing(undefined)} />}
    </div>
  );
}

function Stat({ value, label, tone = '', small = false }: { value: string; label: string; tone?: string; small?: boolean }) {
  return (
    <div className="hand-box px-2.5 py-2">
      <p className={`font-script font-bold ${small ? 'text-xl leading-tight' : 'text-[30px] leading-none'} ${tone}`}>{value}</p>
      <p className="text-[15px] leading-snug text-pencil">{label}</p>
    </div>
  );
}
