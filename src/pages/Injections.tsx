import { useLiveQuery } from 'dexie-react-hooks';
import { shareReport } from '../lib/shareReport';
import { ICS_FILE, injectionDayIcs } from '../lib/calendar';
import { useCallback, useState } from 'react';
import BodyMap from '../components/BodyMap';
import BodyThumb from '../components/BodyThumb';
import BottomSheet from '../components/BottomSheet';
import { JournalHeader, Tape, wobble } from '../components/journal';
import { Button, Field, inputClass } from '../components/ui';
import { db, listInjections, saveInjection, type Injection, type Profile, type Site } from '../db/db';
import { fromLocalInput, shortDate, toLocalInput } from '../lib/dates';
import { formatDrugDose, siteLabel, suggestSite } from '../lib/injections';
import { DRUG_IDS, DRUGS, drugOf, type DrugId } from '../lib/drugs';
import Segmented from '../components/Segmented';
import { nextDose } from '../lib/nextDose';
import { parseNum } from '../lib/units';
import { clearAddParam } from '../lib/route';

export default function Injections({ profile, backHref, startAdding }: { profile: Profile; backHref?: string; startAdding: boolean }) {
  const injections = useLiveQuery(listInjections);
  const [editing, setEditing] = useState<Injection | 'new' | null>(startAdding ? 'new' : null);
  const close = useCallback(() => {
    clearAddParam();
    setEditing(null);
  }, []);
  if (!injections) return null;

  const last = injections[0];
  const next = nextDose(last?.datetime, profile.injectionWeekday);

  return (
    <div className="space-y-5 pt-1">
      <JournalHeader title="Doses" backHref={backHref}><PenDoodle /></JournalHeader>

      <section aria-labelledby="dose-next" className="hand-box -rotate-[0.6deg] bg-tape-butter/40 px-4 py-3">
        <p id="dose-next" className="text-pencil">next injection</p>
        <p className="font-script text-[32px] leading-tight font-bold">
          {next ? (next.daysAway === 0 ? 'Today' : `${shortDate(next.date)} · ${next.label}`) : 'Set your injection day in Profile'}
        </p>
        {last ? (
          <div className="mt-2 flex items-center gap-3 border-t border-dashed border-pencil/50 pt-2">
            <BodyThumb site={last.site} />
            <p className="min-w-0 text-lg leading-snug">
              <span className="text-pencil">last dose </span><span className="font-script text-2xl font-bold">{formatDrugDose(last)}</span>
              <br /><span className="text-pencil">{shortDate(new Date(last.datetime))} · </span>{siteLabel(last.site)}
            </p>
          </div>
        ) : (
          <p className="mt-1 text-pencil">No injections logged yet.</p>
        )}
      </section>

      <button type="button" onClick={() => setEditing('new')} className="min-h-11 w-full bg-pen text-lg text-paper">+ log injection</button>

      <CalendarReminder weekday={profile.injectionWeekday} />

      {injections.length > 0 && (
        <section aria-labelledby="dose-history">
          <Tape colour="rose" tilt={-1.5} id="dose-history">History</Tape>
          <ul className="mt-2">
            {injections.map((inj) => (
              <li key={inj.id}>
                <button className="flex min-h-12 w-full items-baseline gap-3 border-b border-dashed border-dot py-1.5 text-left text-lg" onClick={() => setEditing(inj)}>
                  <span aria-hidden className="w-3.5 shrink-0 font-bold">×</span>
                  <span className="min-w-0 flex-1">
                    <span className="block">{shortDate(new Date(inj.datetime))}</span>
                    <span className="block truncate text-[15px] text-pencil">{siteLabel(inj.site)}{inj.notes ? ` · ${inj.notes}` : ''}</span>
                  </span>
                  <span className="whitespace-nowrap font-script text-2xl font-bold">{formatDrugDose(inj)}</span>
                </button>
              </li>
            ))}
          </ul>
          <p className="mt-1.5 text-[15px] text-pencil">× = injection · tap one to edit it</p>
        </section>
      )}

      {editing && <InjectionSheet key={editing === 'new' ? 'new' : editing.id} initial={editing === 'new' ? undefined : editing} history={injections} defaultDrug={drugOf(profile)} onDone={close} />}
    </div>
  );
}

function InjectionSheet({ initial, history, defaultDrug, onDone }: { initial?: Injection; history: Injection[]; defaultDrug: DrugId; onDone: () => void }) {
  // Rotation ignores the entry being edited.
  const others = history.filter((h) => h.id !== initial?.id);
  const suggested = suggestSite(others);
  const lastUsed = new Map<Site, string>();
  for (const h of others) if (!lastUsed.has(h.site) || h.datetime > lastUsed.get(h.site)!) lastUsed.set(h.site, h.datetime);

  const startDose = initial?.doseMg; // never pre-filled for a new entry: the owner always chooses the dose
  // New entries use the profile's medicine; an edited entry keeps its own. Changing it here affects this entry only.
  const [drug, setDrug] = useState<DrugId>(initial ? drugOf(initial) : defaultDrug);
  const doses = DRUGS[drug].dosesMg;
  const isPreset = startDose !== undefined && doses.includes(startDose);
  const [when, setWhen] = useState(toLocalInput(initial?.datetime ?? new Date().toISOString()));
  const [dose, setDose] = useState<number | 'other' | undefined>(startDose === undefined ? undefined : isPreset ? startDose : 'other');
  const [otherText, setOtherText] = useState(!isPreset && startDose !== undefined ? String(startDose) : '');
  const [site, setSite] = useState<Site>(initial?.site ?? suggested);
  const [notes, setNotes] = useState(initial?.notes ?? '');
  const [error, setError] = useState<string>();

  const save = async () => {
    const doseMg = dose === 'other' ? parseNum(otherText) : dose;
    if (!when) return setError('Choose a date and time.');
    if (new Date(when).getTime() > Date.now() + 60_000) return setError('The date and time can’t be in the future.');
    if (doseMg === undefined || doseMg <= 0 || doseMg > 20) return setError('Choose a dose, or enter a dose between 0 and 20 mg.');
    await saveInjection({
      ...(initial?.id ? { id: initial.id } : {}),
      datetime: initial && when === toLocalInput(initial.datetime) ? initial.datetime : fromLocalInput(when),
      doseMg,
      site,
      notes: notes.trim() || undefined,
      drug,
    });
    onDone();
  };

  const remove = async () => {
    if (initial?.id && window.confirm('Delete this injection?')) {
      await db.injections.delete(initial.id);
      onDone();
    }
  };

  return (
    <BottomSheet
      title={initial ? 'Edit injection' : 'Log injection'}
      onClose={onDone}
      footer={
        <>
          {error && <p role="alert" className="mb-2 text-sm text-danger">{error}</p>}
          <Button className="w-full" onClick={save}>Save injection</Button>
        </>
      }
    >
      <div className="space-y-4">
        <Field label="When" htmlFor="when">
          <input id="when" type="datetime-local" className={inputClass} max={toLocalInput(new Date().toISOString())} value={when} onChange={(e) => setWhen(e.target.value)} />
        </Field>
        <div>
          <p className="mb-1 text-sm font-medium">Medicine</p>
          <Segmented
            label="Medicine"
            value={drug}
            options={DRUG_IDS.map((id) => ({ id, label: DRUGS[id].name }))}
            onChange={(d) => {
              setDrug(d);
              // A dose button the other medicine doesn't have (e.g. 2.4 for Ozempic) moves to "Other" with its number kept;
              // an "Other" number that is a button for the new medicine goes back to that button.
              if (typeof dose === 'number' && !DRUGS[d].dosesMg.includes(dose)) {
                setOtherText(String(dose));
                setDose('other');
              } else if (dose === 'other') {
                const n = parseNum(otherText);
                if (n !== undefined && DRUGS[d].dosesMg.includes(n)) setDose(n);
              }
            }}
          />
        </div>
        <div>
          <p className="mb-1 text-sm font-medium" id="dose-label">Dose taken (mg)</p>
          <div className="flex gap-0.5 rounded-xl border border-line bg-bg p-1" role="group" aria-labelledby="dose-label">
            {[...doses, 'other' as const].map((d) => (
              <button
                key={d}
                type="button"
                aria-pressed={dose === d}
                aria-label={d === 'other' ? 'Other dose' : `${d} mg`}
                onClick={() => setDose(d)}
                className={`h-11 flex-1 rounded-lg text-sm font-semibold transition ${dose === d ? 'bg-accent text-on-accent shadow-[0_2px_6px_rgb(168_85_64/0.35)]' : 'text-muted'}`}
              >
                {d === 'other' ? 'Other' : d}
              </button>
            ))}
          </div>
          {dose === 'other' && (
            <div className="mt-2 flex items-center gap-2">
              <input aria-label="Other dose in mg" className={inputClass} inputMode="decimal" value={otherText} onChange={(e) => setOtherText(e.target.value)} />
              <span className="text-muted">mg</span>
            </div>
          )}
        </div>
        <div>
          <p className="mb-1 text-sm font-medium">Site</p>
          <BodyMap value={site} suggested={suggested} lastUsed={lastUsed} onChange={setSite} drug={drug} />
        </div>
        <Field label="Notes (optional)" htmlFor="notes">
          <textarea id="notes" rows={2} className={`${inputClass} py-2`} value={notes} onChange={(e) => setNotes(e.target.value)} />
        </Field>
        {initial && <button type="button" onClick={remove} className="min-h-11 w-full text-sm font-medium text-danger">Delete injection</button>}
      </div>
    </BottomSheet>
  );
}

/** "Add weekly injection reminder to Calendar" (workflow 10b): a repeating all-day event, made on the phone. */
function CalendarReminder({ weekday }: { weekday?: number }) {
  const [msg, setMsg] = useState<string>();
  const add = async () => {
    if (weekday === undefined) return;
    const r = await shareReport(new TextEncoder().encode(injectionDayIcs(weekday, new Date())), ICS_FILE, 'Injection day reminder', 'text/calendar');
    setMsg(r === 'downloaded' ? 'Sharing isn’t available here. The calendar file was downloaded instead.' : r === 'blocked' ? 'Tap the button again to add it to Calendar.' : undefined);
  };
  return (
    <div>
      <button type="button" disabled={weekday === undefined} onClick={() => void add()} className="min-h-11 w-full border-[1.5px] border-dashed border-pen px-3 text-lg disabled:opacity-50">
        Add weekly injection reminder to Calendar
      </button>
      <p className="mt-1 px-1 text-[15px] leading-snug text-pencil">
        {weekday === undefined
          ? 'Choose your injection day in Profile first.'
          : 'Makes a repeating all-day event on your injection day. It has no dose or medicine in it. Tapping again adds another copy, and changing your injection day later does not change the event already in your Calendar.'}
      </p>
      <div aria-live="polite">{msg && <p className="mt-1 px-1">{msg}</p>}</div>
    </div>
  );
}

/** A small dosing-pen doodle for the Doses heading (no dose or numbers on it). */
function PenDoodle() {
  return (
    <svg width="58" height="30" viewBox="0 0 58 30" aria-hidden className="-rotate-12">
      <g filter={wobble} strokeLinecap="round">
        <path d="M6 10 H40 V20 H6 Z" fill="#c9d6e3" opacity=".7" transform="translate(1.4 -1.2)" />
        <path d="M6 10 H40 V20 H6 Z" fill="#c9d6e3" stroke="#776c5e" strokeWidth="1.5" />
        <path d="M18 12.5 H30 V17.5 H18 Z" fill="#fffdf8" stroke="#776c5e" strokeWidth="1" />
        <path d="M40 11.5 H48 V18.5 H40" fill="#e8d9c5" stroke="#776c5e" strokeWidth="1.4" />
        <path d="M48 15 H54" stroke="#776c5e" strokeWidth="1.2" />
        <path d="M2 12 V18 M2 15 H6" stroke="#9a3f27" strokeWidth="1.6" />
      </g>
    </svg>
  );
}
