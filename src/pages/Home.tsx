import { horizonFor } from '../lib/trend';
import { TrendNotes } from '../components/TrendNotes';
import { useLiveQuery } from 'dexie-react-hooks';
import { lazy, Suspense, useState } from 'react';
import GearMenu from '../components/GearMenu';
import { Circled, KeyButton, LogLine, PencilLabel, Sticky, Tape, Underlined } from '../components/journal';
import { CompactNutritionRings } from '../components/NutritionRings';
import WaterTile from '../components/WaterTile';
import VisitCard from '../components/VisitCard';
import { listFoodLogSince, listInjections, listSymptoms, listWaterSince, listWeights, type Injection, type Profile, listAppointments } from '../db/db';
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
import { displayWeight, round1, weightUnit } from '../lib/units';
import { BMI_HINT, bmiCategory, bmiChart, bmiColourStatus, bmiCat, bmiColour, bmiColoursOn, currentBmi, plausibleBmi } from '../lib/body';
import { doseChanges, doseMarkLabel, filterRange, rangeStart, RANGES, type Range } from '../lib/range';
import { rangeChange } from '../lib/weightChange';

// The chart library loads only when the chart is drawn, so Home opens fast.
const TrendChart = lazy(() => import('../components/TrendChart'));
const RANGE_KEY = 'steady.homeRange';
const readRange = (): Range => { try { const v = localStorage.getItem(RANGE_KEY); return RANGES.some((r) => r.id === v) ? (v as Range) : '90d'; } catch { return '90d'; } };
import { useNow } from '../lib/useNow';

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
  const bmiNow = currentBmi(profile, weights);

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

          <WeightTile profile={profile} weights={weights} injections={injections} bmiNow={bmiNow} />

          <section aria-labelledby="todays-log" className="space-y-4">
            <Underlined id="todays-log">Today's log</Underlined>
            <div className="grid grid-cols-2 items-end gap-4">{/* tiles share a bottom line (workflow 32) */}
              <a href="#/food?from=home" className="block text-pen no-underline">
                <CompactNutritionRings totals={totals} targets={targets} today={today} />
              </a>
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

/** The weight chart, first on Home (workflow 15): line colours follow BMI category; a choice of 7, 30, 90 days or All. */
function WeightTile({ profile, weights, injections, bmiNow }: { profile: Profile; weights: { date: string; weightKg: number }[]; injections: Injection[]; bmiNow?: number }) {
  const [range, setRangeState] = useState<Range>(readRange);
  const setRange = (r: Range) => {
    setRangeState(r);
    try { localStorage.setItem(RANGE_KEY, r); } catch { /* storage blocked: kept for this visit */ }
  };
  const u = profile.units;
  const unit = weightUnit(u);
  const daily = dailyWeights(weights);
  const latest = daily.at(-1);
  const status = bmiColourStatus(profile);
  const all = daily.map((d) => ({ date: d.date, value: displayWeight(d.kg, u) }));
  const points = filterRange(all, range);
  // The trend uses at least the last 30 days, so a 7-day view still has a steady pace (workflow 37).
  const fitPoints = range === '7d' ? filterRange(all, '30d') : undefined;
  const horizonDays = horizonFor(range); // 7 days ahead on 7d, else 4 weeks (workflow 38)
  const from = rangeStart(range);
  const changeLine = rangeChange(daily, range, u);
  const fns = status === 'ok' ? bmiChart(profile.heightCm!, u) : undefined;
  // The coloured category shows only when the chart below shows colours too (with the CDC note).
  const showBmi = bmiNow !== undefined && plausibleBmi(bmiNow) && bmiColoursOn(points.map((p) => p.value), fns?.toBmi);
  return (
    <section aria-label="Weight">
      <a href="#/weight?from=home" className="flex min-h-11 items-center gap-2 text-pen no-underline">
        <Tape>Weight</Tape>
        <span aria-hidden className="font-script text-2xl text-pencil">→</span>
      </a>
      {latest ? (
        <>
          <div className="mt-2 flex flex-wrap items-end justify-between gap-x-3">
            <p className="font-script text-[64px] leading-[0.9] font-bold whitespace-nowrap">{displayWeight(latest.kg, u)} <span className="font-hand text-base font-normal text-pencil">{unit}</span></p>
            <div className="ml-auto text-right">
              {profile.startWeightKg && <p className="font-script text-2xl text-rust">{changeText(latest.kg - profile.startWeightKg, u)}</p>}
              {bmiNow !== undefined && (
                <p className="text-pencil">
                  {showBmi && <span aria-hidden className="mr-1.5 inline-block size-2 rounded-full" style={{ background: bmiColour(bmiCat(bmiNow)) }} />}
                  BMI {round1(bmiNow).toFixed(1)}{showBmi ? ` · ${bmiCategory(bmiNow)}` : ''}
                </p>
              )}
            </div>
          </div>
          {daily.length > 1 && (
            <div className="mt-3">
              <Circled label="Graph range" value={range} onChange={setRange} options={RANGES.map((r) => ({ id: r.id, label: r.id === 'all' ? 'all' : r.id, aria: r.label }))} />
              <TrendNotes changeLine={changeLine} points={points} fitPoints={fitPoints} horizonDays={horizonDays} unit={unit} goal={profile.goalWeightKg === undefined ? undefined : displayWeight(profile.goalWeightKg, u)} />
            </div>
          )}
          <div className="mt-3">
            {points.length === 0 ? (
              <p className="py-6 text-center text-pencil">No weigh-ins in the last {range === '7d' ? '7' : range === '30d' ? '30' : '90'} days. Choose “all” to see earlier ones.</p>
            ) : (
              <Suspense fallback={<div className="min-h-[18.5rem]" />}>
                <TrendChart
                  points={points}
                  seriesLabel="Weigh-ins"
                  trend={{ forecast: true, minHalf: u === 'imperial' ? 0.5 : 0.25, fitPoints, horizonDays }}
                  pointLabel="Weigh-in"
                  unit={unit}
                  goal={profile.goalWeightKg === undefined ? undefined : displayWeight(profile.goalWeightKg, u)}
                  goalNearWithin={u === 'imperial' ? 15 : 7}
                  window={from ? [from, dayKey(new Date())] : undefined}
                  doseMarks={doseChanges(injections).map((c) => ({ date: c.date, label: doseMarkLabel(c) }))}
                  bmi={fns}
                />
              </Suspense>
            )}
            {points.length > 1 && BMI_HINT[status] && <p className="mt-2 text-[15px] text-pencil">{BMI_HINT[status]}</p>}
          </div>
        </>
      ) : (
        <a href="#/weight?from=home&add=1" className="block">
          <p className="mt-2 font-script text-4xl font-bold">
            {Math.round(displayWeight(profile.startWeightKg!, u))} <span aria-label="to">→</span> {Math.round(displayWeight(profile.goalWeightKg!, u))}
          </p>
          <p className="text-pencil">{unit} · start → goal</p>
          <p className="mt-1 text-ink-blue underline">Log your first weigh-in</p>
        </a>
      )}
    </section>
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

function changeText(diffKg: number, units: Profile['units']) {
  const v = displayWeight(Math.abs(diffKg), units);
  if (v === 0) return 'same as start';
  return `${diffKg < 0 ? '−' : '+'}${v} ${weightUnit(units)} since start`;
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
