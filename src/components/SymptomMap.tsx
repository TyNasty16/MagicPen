import { useLiveQuery } from 'dexie-react-hooks';
import { useState } from 'react';
import { getProfile, type Injection, type Symptom } from '../db/db';
import { fromDayKey, dayKey } from '../lib/dates';
import { symptomLabel } from '../lib/symptoms';
import { dailyMaxByType, hiddenNote, MAP_DAYS, RAMP, rampText, timingPhrase, trendFor, visibleSymptoms, windowDays, type Trend } from '../lib/symptomMap';

const TREND: Record<Trend, { text: string; cls: string }> = {
  better: { text: '↓ Better', cls: 'text-[#4f6b3f]' },
  same: { text: '→ Same', cls: 'text-muted' },
  worse: { text: '↑ Worse', cls: 'text-[#9a4a36]' },
  first: { text: 'First logged this week', cls: 'text-muted' },
  'no-earlier': { text: 'No earlier entries', cls: 'text-muted' },
};

/** Overview grid: one row per recent symptom, one column per day, darker = stronger. Rows open the drill-down. */
export default function SymptomMap({ symptoms, injections }: { symptoms: Symptom[]; injections: Injection[] }) {
  const now = new Date();
  const days = windowDays(MAP_DAYS, now);
  const shotDays = new Set(injections.map((i) => dayKey(new Date(i.datetime))));
  const byType = dailyMaxByType(symptoms, now);
  const { shown, hidden } = visibleSymptoms(symptoms, now);
  // Tap a colour in the key to see only that severity (workflow 26); screen state only.
  const [only, setOnly] = useState<number>();
  const profile = useLiveQuery(getProfile);
  // Settings switch (workflow 26), on by default; hidden while the profile loads so switched-off numbers never flash.
  const numbers = profile !== undefined && profile?.showSymptomNumbers !== false;
  const cols = `6.5rem repeat(${MAP_DAYS}, minmax(0, 1fr)) 0.75rem`;

  return (
    <section className="rounded-card bg-surface p-4 shadow-soft" aria-label="Symptom map">
      <h2 className="mb-2 text-xs font-semibold uppercase tracking-[0.07em] text-muted">Last {MAP_DAYS} days</h2>
      {shown.length === 0 ? (
        <p className="py-3 text-sm text-muted">Nothing logged in the last 3 days.</p>
      ) : (
        <>
          <div className="grid items-end gap-1" style={{ gridTemplateColumns: cols }} aria-hidden>
            <span />
            {days.map((d) => {
              const date = fromDayKey(d);
              return (
                <span key={d} className="text-center text-[11px] leading-tight text-muted">
                  {shotDays.has(d) && <b className="block text-[10px] text-accent">💉 shot</b>}
                  {date.toLocaleDateString(undefined, { weekday: 'short' })}
                  <br />
                  {date.getDate()}
                </span>
              );
            })}
            <span />
          </div>
          <ul className="mt-1.5 space-y-1.5">
            {shown.map((type) => {
              const byDay = byType.get(type);
              const trend = TREND[trendFor(byDay, now)];
              const phrase = timingPhrase(byDay, shotDays, now);
              return (
                <li key={type}>
                  <a
                    href={`#/symptoms?detail=${type}`}
                    className="grid min-h-11 items-center gap-1 rounded-xl py-1 transition active:bg-track/60"
                    style={{ gridTemplateColumns: cols }}
                    aria-label={`${symptomLabel(type)}: ${phrase}, ${trend.text.replace(/[↓↑→] /, '')}. ${days
                      .map((d) => `${fromDayKey(d).toLocaleDateString(undefined, { weekday: 'short' })}${shotDays.has(d) ? ' (shot)' : ''} ${byDay?.get(d) ?? 'none'}`)
                      .join(', ')}. Open details.`}
                  >
                    <span className="min-w-0 pr-1 leading-tight">
                      <span className="block text-sm font-semibold">{symptomLabel(type)}</span>
                      <span className="block text-[11px] text-muted">{phrase}</span>
                      <span className={`block text-[11px] font-bold ${trend.cls}`}>{trend.text}</span>
                    </span>
                    {days.map((d) => {
                      const v = byDay?.get(d) ?? 0;
                      return (
                        <span
                          key={d}
                          className={`grid h-9 place-items-center rounded-lg text-[13px] font-bold transition-opacity ${shotDays.has(d) ? 'ring-2 ring-accent ring-offset-1 ring-offset-surface' : v === 0 ? 'border border-line' : ''}`}
                          style={{ background: RAMP[v], color: rampText(v), opacity: only !== undefined && v !== only ? 0.3 : 1 }}
                        >
                          {v > 0 && (numbers || only === v) ? v : ''}
                        </span>
                      );
                    })}
                    <span className="text-muted" aria-hidden>›</span>
                  </a>
                </li>
              );
            })}
          </ul>
        </>
      )}
      {hidden.length > 0 && (
        <p className="mt-2.5 border-l-4 border-accent py-1 pl-3 text-sm text-ink">{hiddenNote(hidden.map(symptomLabel))}</p>
      )}
      {/* The key: tap a colour to see only that severity on the map (workflow 26). */}
      <div className="mt-2 flex flex-wrap items-center gap-x-0.5 text-[11px] text-muted" role="group" aria-label="Severity key">
        <span aria-hidden>None</span>
        {RAMP.map((c, i) => (
          <button
            key={c}
            type="button"
            aria-pressed={only === i}
            aria-label={i === 0 ? 'Show only days with none' : `Show only severity ${i}`}
            onClick={() => setOnly(only === i ? undefined : i)}
            className="grid h-11 w-9 place-items-center"
          >
            <i className={`inline-grid h-3.5 w-5 place-items-center rounded-sm text-[9px] font-bold not-italic ${i === 0 ? 'border border-line' : ''} ${only === i ? 'ring-2 ring-ink ring-offset-1 ring-offset-surface' : ''}`} style={{ background: c, color: rampText(i) }}>{i || ''}</i>
          </button>
        ))}
        <span aria-hidden>Severe</span>
      </div>
      {only !== undefined && (
        <p className="mt-1 text-xs text-muted" aria-live="polite">
          {only === 0 ? 'Showing days with none' : `Showing severity ${only}`} · <button type="button" className="min-h-11 font-semibold text-accent" onClick={() => setOnly(undefined)}>Clear</button>
        </p>
      )}
      <p className="mt-2 text-xs text-muted">
        💉 = injection day. Numbers = highest severity that day (1–5). Trend: these {MAP_DAYS} days vs the {MAP_DAYS} before. Tap a symptom for details.
      </p>
    </section>
  );
}
