import { useLiveQuery } from 'dexie-react-hooks';
import { useState } from 'react';
import GearMenu from '../components/GearMenu';
import { KeyButton, LogLine, LogNote, PencilLabel, Sticky, Tape, Underlined } from '../components/journal';
import WeightForm from '../components/WeightForm';
import MiniGoals from '../components/MiniGoals';
import { CompactNutritionRings } from '../components/NutritionRings';
import WaterTile from '../components/WaterTile';
import VisitCard from '../components/VisitCard';
import { listFoodLogSince, listInjections, listSymptoms, listWaterSince, listWeights, type Injection, type Profile, type WeightEntry, listAppointments } from '../db/db';
import { symptomLabel } from '../lib/symptoms';
import AlertCards from '../components/AlertCards';
import HomeScreenTip from '../components/HomeScreenTip';
import { dayKey, daysBetween, shortDate } from '../lib/dates';
import { dayTotals } from '../lib/nutrition';
import { formatDrugDose } from '../lib/injections';
import { nextDose } from '../lib/nextDose';
import { dailyWeights, latestWeightKg } from '../lib/weight';
import { weighInStatus } from '../lib/weighIn';
import { effectiveTargets } from '../lib/profileTargets';
import { displayWeight, weightUnit, type UnitSystem } from '../lib/units';
import { change, spokenUnit, weekChange, weekLabel } from '../lib/weekChange';
import { proteinQuickG } from '../lib/proteinQuick';

import { useNow } from '../lib/useNow';
import { todayWeighIn } from '../lib/todayWeighIn';

const QUICK_ADD: { label: string; href: string }[] = [
  { label: 'Dose', href: '#/injections?from=home&add=1' },
  { label: 'Weight', href: '#/weight?from=home&add=1' },
  { label: 'Symptom', href: '#/symptoms?from=home&add=1' },
  { label: 'Food', href: '#/food?from=home&add=1' },
];

export default function Home({ profile }: { profile: Profile }) {
  const now = useNow();
  const today = dayKey(now);
  const injections = useLiveQuery(listInjections);
  const weights = useLiveQuery(listWeights);
  const symptoms = useLiveQuery(listSymptoms);
  const food = useLiveQuery(() => listFoodLogSince(today), [today]);
  const water = useLiveQuery(() => listWaterSince(today), [today]);
  const appointments = useLiveQuery(listAppointments);
  if (!injections || !weights || !symptoms || !food || !water) return null;
  const targets = effectiveTargets(profile, latestWeightKg(weights));
  const totals = dayTotals(food.filter((e) => e.date === today));
  const waterMl = water.filter((w) => w.date === today).reduce((s, w) => s + w.ml, 0);
  const lastSymptom = symptoms[0];

  const first = injections.at(-1);
  const week = first ? Math.max(1, Math.floor(daysBetween(new Date(first.datetime), now) / 7) + 1) : undefined;

  return (
    <div className="space-y-6 pt-1">
      <header className="flex items-start justify-between">
        <div>
          <h1 className="font-script text-[40px] leading-none font-bold">{now.toLocaleDateString(undefined, { weekday: 'short', day: 'numeric', month: 'short' })}</h1>
          {injections[0] && <p className="mt-1 text-pencil">Week {week} · {formatDrugDose(injections[0])}</p>}
        </div>
        <span className="flex items-center">
          <KeyButton screen="home" />
          <GearMenu />
        </span>
      </header>

      {!targets ? (
        <Sticky seed="Set up your profile" href="#/profile?from=home">
          <p className="font-script text-[26px] leading-tight font-bold">Set up your profile</p>
          <p className="mt-1">Add your details to see your daily targets and injection day.</p>
        </Sticky>
      ) : (
        <>
          <AlertCards symptoms={symptoms} now={now} mode="popup" />
          <HomeScreenTip firstUse={profile.disclaimerAcceptedAt} now={now} />
          <WeighInCard dayKeys={weights.map((w) => w.date)} now={now} />
          {appointments && <VisitCard appointments={appointments} now={now} />}

          <WeightTile profile={profile} weights={weights} today={today} />

          <section aria-labelledby="todays-log" className="space-y-4">
            <div className="flex items-center justify-between gap-3">
              <Underlined id="todays-log">Today's log</Underlined>
              <LogFoodTask />
            </div>
            <div className="grid grid-cols-2 items-end gap-4">{/* tiles share a bottom line (workflow 32) */}
              <CompactNutritionRings totals={totals} targets={targets} today={today} quickG={proteinQuickG(profile)} />
              <WaterTile ml={waterMl} targetMl={targets.waterMl} units={profile.units} today={today} />
            </div>
            <ul className="space-y-2.5">
              <DoseLines last={injections[0]} weekday={profile.injectionWeekday} now={now} />
              <LogLine mark="done">Calories <u className="underline-offset-3">{Math.round(totals.kcal).toLocaleString()}</u> of {targets.calories.toLocaleString()}</LogLine>
              {lastSymptom && (
                <LogLine mark="symptom"><a href="#/symptoms?from=home" className="text-pen no-underline">{symptomLabel(lastSymptom.type)}, {lastSymptom.severity} of 5 · {relDays(lastSymptom.datetime, now)}</a></LogLine>
              )}
            </ul>
          </section>

          {/* Quick add as one handwritten line (workflow 30). */}
          <nav aria-label="Quick add" className="flex flex-wrap items-center gap-x-1 text-lg">
            <span className="font-script text-2xl font-bold">log:</span>
            {QUICK_ADD.map((q, i) => (
              <span key={q.label} className="flex items-center">
                {i > 0 && <span aria-hidden className="px-0.5 text-pencil">·</span>}
                <a href={q.href} aria-label={`Log ${q.label.toLowerCase()}`} className="inline-flex min-h-11 items-center px-1 text-pen underline underline-offset-4">+ {q.label.toLowerCase()}</a>
              </span>
            ))}
          </nav>
        </>
      )}
    </div>
  );
}

/**
 * Home's weight block (workflow 43): current weight and the change since start, large; this week's change below.
 * Loss is green, gain red; the sign and arrow say it too. The whole block opens the chart on Body.
 */
function WeightTile({ profile, weights, today }: { profile: Profile; weights: WeightEntry[]; today: string }) {
  // "+ log weight" opens the weigh-in form over Home (workflow 55); 'new' or today's entry while open.
  const [editing, setEditing] = useState<WeightEntry | 'new' | null>(null);
  const u = profile.units;
  const unit = weightUnit(u);
  const daily = dailyWeights(weights);
  const latest = daily.at(-1);
  const todays = todayWeighIn(weights, today);
  const form = editing && (
    <WeightForm key={editing === 'new' ? 'new' : editing.id} sheet initial={editing === 'new' ? undefined : editing} profile={profile} focusPhoto={false} onDone={() => setEditing(null)} />
  );
  // The note (or, once today is logged, a quiet "weighed today ✓ · edit") sits outside the chart link.
  const logControl = todays ? (
    <p className="font-script text-2xl leading-none text-pencil">
      weighed today ✓ · <button type="button" onClick={() => setEditing(todays)} aria-label="Edit today's weigh-in" className="min-h-11 px-1 text-ink-blue underline">edit</button>
    </p>
  ) : (
    <LogNote what="weight" onClick={() => setEditing('new')} />
  );
  if (!latest) {
    return (
      <section aria-label="Weight">
        <WeightTape />
        <a href="#/weight?from=home&add=1" className="block">
          {profile.startWeightKg !== undefined && profile.goalWeightKg !== undefined && (
            <>
              <p className="mt-2 font-script text-4xl font-bold">
                {Math.round(displayWeight(profile.startWeightKg, u))} <span aria-label="to">→</span> {Math.round(displayWeight(profile.goalWeightKg, u))}
              </p>
              <p className="text-pencil">{unit} · start → goal</p>
            </>
          )}
          <p className="mt-1 text-ink-blue underline">Log your first weigh-in</p>
        </a>
        <div className="mt-3 flex justify-end pr-2">{logControl}</div>
        {form}
      </section>
    );
  }
  const week = weekChange(daily);
  return (
    <section aria-label="Weight">
      <a href="#/weight?from=home" className="block text-pen no-underline">
        <span aria-hidden><WeightTape /></span>
        <span className="sr-only">{`Weight, ${displayWeight(latest.kg, u)} ${spokenUnit(u)}`}{profile.startWeightKg ? `, ${change(latest.kg - profile.startWeightKg, u).spoken} since start` : ''}{week ? `, ${change(week.diffKg, u).spoken} ${weekLabel(week)}` : ''}. Open chart.</span>
        {/* Since-start change circled in pen beside the weight; it wraps below on narrow phones (workflow 49, option D). */}
        <div aria-hidden className="mt-2 flex flex-wrap items-end gap-x-4 gap-y-3">
          <p className="font-script text-[60px] leading-[0.9] font-bold whitespace-nowrap">{displayWeight(latest.kg, u)} <span className="font-hand text-base font-normal text-pencil">{unit}</span></p>
          {profile.startWeightKg ? <SinceStartCircle diffKg={latest.kg - profile.startWeightKg} units={u} /> : null}
        </div>
      </a>
      {/* "this week" stays a chart link (already read out above); the log note sits beside it (workflow 55, mockup A). */}
      <div className="mt-1 flex flex-wrap items-center justify-between gap-x-3 gap-y-2">
        {week ? (
          <a href="#/weight?from=home" aria-hidden tabIndex={-1} className="block text-pen no-underline">
            <ChangeLine diffKg={week.diffKg} units={u} label={weekLabel(week)} />
          </a>
        ) : <span />}
        <div className="ml-auto pr-2">{logControl}</div>
      </div>
      {!profile.startWeightKg && <a href="#/profile?from=home" className="mt-2 inline-flex min-h-11 items-center text-ink-blue underline">Add your start weight</a>}
      <MiniGoals daily={daily} startKg={profile.startWeightKg} goalKg={profile.goalWeightKg} units={u} />
      {form}
    </section>
  );
}

function WeightTape() {
  return (
    <span className="flex min-h-11 items-center gap-2">
      <Tape>Weight</Tape>
      <span aria-hidden className="font-script text-2xl text-pencil">→</span>
    </span>
  );
}

function ChangeLine({ diffKg, units, label }: { diffKg: number; units: UnitSystem; label: string }) {
  const c = change(diffKg, units);
  if (c.dir === 0) return <p className="mt-1.5 font-script text-[26px] leading-none text-pen">{`no change ${label}`}</p>;
  return <p className={`mt-1.5 font-script text-[26px] leading-none ${changeColour(c.dir)}`}>{c.text} {label}</p>;
}

const changeColour = (dir: number) => (dir < 0 ? 'text-sage-text' : dir > 0 ? 'text-rust' : 'text-pen');

/** The change since start, written in a hand-drawn ring in the change's colour (workflow 49). */
function SinceStartCircle({ diffKg, units }: { diffKg: number; units: UnitSystem }) {
  const c = change(diffKg, units);
  return (
    <p className={`mx-1 -rotate-[4deg] rounded-[46%_54%_50%_48%] border-2 border-current px-4 py-2.5 text-center font-script leading-none whitespace-nowrap ${changeColour(c.dir)}`}>
      {c.dir === 0 ? <span className="text-[30px]">same as start</span> : <><span className="block text-[36px]">{c.text}</span><span className="block text-[22px]">since start</span></>}
    </p>
  );
}

/** "Log food" as a task line in a bullet journal, beside the Today's log heading (workflow 43, style H). */
function LogFoodTask() {
  return (
    <a href="#/food?add=1&from=home" aria-label="Log food" className="flex min-h-11 items-center gap-2 text-pen no-underline">
      <svg aria-hidden width="22" height="22" viewBox="0 0 26 26" fill="none" stroke="currentColor" strokeWidth="2" strokeLinejoin="round"><path d="M3 4 L23 3 L22 23 L4 22 Z" /></svg>
      <span className="border-b-2 border-pen font-script text-[26px] leading-tight font-bold">log food</span>
      <svg aria-hidden width="28" height="20" viewBox="0 0 30 20" fill="none" stroke="var(--color-rust)" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"><path d="M2 11 C10 7 18 13 26 10 M20 4 L27 10 L20 16" /></svg>
    </a>
  );
}

/** Weekly weigh-in prompt: shown until this week's weigh-in is logged (weeks run from the first weigh-in). */
function WeighInCard({ dayKeys, now }: { dayKeys: string[]; now: Date }) {
  const s = weighInStatus(dayKeys, now);
  if (s.state === 'done') return null;
  const copy = {
    first: { label: 'Weekly weigh-in', title: 'Start your weekly weigh-ins', body: 'Log your first weigh-in today. Every 7 days after that, this card will remind you.' },
    due: { label: 'Weigh-in day', title: 'Time for your weekly weigh-in', body: 'Once a week, same morning, same scale — this is how you see your real progress.' },
    still: {
      label: 'This week’s weigh-in',
      title: 'Still time this week',
      body: `You missed weigh-in day, but there ${s.daysLeft === 1 ? 'is 1 day' : `are ${s.daysLeft} days`} left this week. Keep your streak going.`,
    },
  }[s.state];
  return (
    <Sticky seed="Weekly weigh-in" label="Weekly weigh-in">
      <p><PencilLabel>{copy.label}</PencilLabel></p>
      <p className="font-script text-[26px] leading-tight font-bold">{copy.title}</p>
      <p className="mt-1 leading-snug">{copy.body}</p>
      {s.weeks.length > 0 && (
        <div className="mt-3 flex items-center gap-1.5">
          {s.weeks.map((done, i) => {
            const isCurrent = i === s.weeks.length - 1;
            return (
              <span key={i} aria-hidden className={`grid size-6 place-items-center rounded-full border-[1.5px] border-pen font-script text-base ${done ? 'bg-tape-sage' : ''}`}>
                {done ? '✓' : isCurrent ? '?' : ''}
              </span>
            );
          })}
          <span className="ml-1.5">{s.streak > 0 ? `${s.streak} week${s.streak === 1 ? '' : 's'} in a row` : 'Start a new streak'}</span>
        </div>
      )}
      <div className="mt-3.5 grid grid-cols-2 gap-2">
        <a href="#/weight?from=home&add=1" className="grid min-h-11 place-items-center bg-pen text-lg text-paper no-underline">log weigh-in</a>
        <a href="#/weight?from=home&add=1&photo=1" className="grid min-h-11 place-items-center border-[1.5px] border-dashed border-pen text-lg text-pen no-underline">+ add photo</a>
      </div>
    </Sticky>
  );
}

function relDays(iso: string, now: Date) {
  const d = daysBetween(new Date(iso), now);
  return d <= 0 ? 'today' : d === 1 ? 'yesterday' : `${d} days ago`;
}

/** The last and next dose as journal lines (workflow 27b): × the last injection, ○ the next one. */
function DoseLines({ last, weekday, now }: { last?: Injection; weekday?: number; now: Date }) {
  const next = nextDose(last?.datetime, weekday, now);
  const day = next && (next.daysAway === 0 ? 'today' : next.daysAway < 0 || next.daysAway > 6 ? shortDate(next.date) : next.date.toLocaleDateString(undefined, { weekday: 'long' }));
  return (
    <>
      {last && <LogLine mark="injection"><a href="#/injections?from=home" className="text-pen no-underline">Injection · {formatDrugDose(last)} · {shortDate(new Date(last.datetime))}</a></LogLine>}
      {next && <LogLine mark="upcoming"><a href="#/injections?from=home" className="text-pen no-underline">Next shot <u className="underline-offset-3">{day}</u>{next.daysAway !== 0 ? ` · ${next.label}` : ''}</a></LogLine>}
    </>
  );
}
