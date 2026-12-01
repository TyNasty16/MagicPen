import { useLiveQuery } from 'dexie-react-hooks';
import { useCallback, useState } from 'react';
import AlertCards from '../components/AlertCards';
import HelpPopup from '../components/HelpPopup';
import { JournalHeader, Tape } from '../components/journal';
import SymptomMap from '../components/SymptomMap';
import SymptomSheet from '../components/SymptomSheet';
import { listInjections, listSymptoms, type Symptom } from '../db/db';
import { dayKey, shortDate } from '../lib/dates';
import { clearAddParam } from '../lib/route';
import { symptomLabel, SYMPTOM_TYPES } from '../lib/symptoms';
import SymptomDetail from './SymptomDetail';

export default function Symptoms({ backHref, startAdding, detail }: { backHref?: string; startAdding: boolean; detail?: string }) {
  const symptoms = useLiveQuery(listSymptoms);
  const injections = useLiveQuery(listInjections);
  const [editing, setEditing] = useState<Symptom | 'new' | null>(startAdding ? 'new' : null);
  const [showAll, setShowAll] = useState(false);
  // "When to get help" pops up the first time the screen is opened each day (not over the log panel or a drill-down).
  const [helpOpen, setHelpOpen] = useState(() => !startAdding && !detail && !helpShownToday());
  const closeHelp = useCallback(() => {
    markHelpShown();
    setHelpOpen(false);
  }, []);
  const close = useCallback(() => {
    clearAddParam();
    setEditing(null);
  }, []);
  if (!symptoms || !injections) return null;

  const help = helpOpen && <HelpPopup onClose={closeHelp} />;
  if (detail && SYMPTOM_TYPES.some((t) => t.id === detail)) {
    return (
      <>
        <SymptomDetail type={detail} symptoms={symptoms} injections={injections} onOpenHelp={() => setHelpOpen(true)} />
        {help}
      </>
    );
  }

  const logged = symptoms.filter((s) => s.severity >= 1);
  const time = (iso: string) => new Date(iso).toLocaleTimeString(undefined, { hour: 'numeric', minute: '2-digit' });

  return (
    <div className="space-y-5 pt-1">
      <JournalHeader title="Symptoms" backHref={backHref} />
      {/* Alert cards above Log symptoms; the red help row only when no card is showing (one help entry point at a time). */}
      <AlertCards
        symptoms={symptoms}
        layout={(cards, hasAlerts) => (
          <>
            {cards}
            <button type="button" onClick={() => setEditing('new')} className="min-h-11 w-full bg-pen text-lg text-paper">+ log symptoms</button>
            {!hasAlerts && (
            <button
              type="button"
              onClick={() => setHelpOpen(true)}
              className="hand-box flex min-h-11 w-full items-center gap-2 !border-rust px-3.5 text-left text-lg text-rust"
            >
              <span className="grid size-6 flex-none place-items-center rounded-full border-[1.5px] border-rust font-bold" aria-hidden>!</span>
              When to get help
              <span className="ml-auto text-pencil">read</span>
            </button>
            )}
          </>
        )}
      />

      <SymptomMap symptoms={symptoms} injections={injections} />

      {logged.length > 0 && (
        <section aria-labelledby="sym-recent">
          <Tape colour="sage" tilt={-1} id="sym-recent">Recent</Tape>
          <ul className="mt-2">
            {(showAll ? logged : logged.slice(0, 10)).map((s) => (
              <li key={s.id}>
                <button className="flex min-h-12 w-full items-baseline gap-3 border-b border-dashed border-dot py-1.5 text-left text-lg" onClick={() => setEditing(s)}>
                  <span aria-hidden className="w-3.5 shrink-0 font-bold">−</span>
                  <span className="min-w-0 flex-1">
                    <span className="block">{symptomLabel(s.type)}</span>
                    <span className="block truncate text-[15px] text-pencil">{shortDate(new Date(s.datetime))}, {time(s.datetime)}{s.notes ? ` · ${s.notes}` : ''}</span>
                  </span>
                  <span className="whitespace-nowrap font-script text-2xl font-bold"><span className="sr-only">Severity </span>{s.severity}/5</span>
                </button>
              </li>
            ))}
          </ul>
          {logged.length > 10 && (
            <button type="button" onClick={() => setShowAll(!showAll)} className="mt-1 min-h-11 w-full font-script text-xl text-ink-blue underline">
              {showAll ? 'show fewer' : `show all ${logged.length}`}
            </button>
          )}
          <p className="mt-1 text-[15px] text-pencil">− = symptom · tap one to edit it</p>
        </section>
      )}

      {help}
      {editing && <SymptomSheet key={editing === 'new' ? 'new' : editing.id} initial={editing === 'new' ? undefined : editing} onDone={close} />}
    </div>
  );
}

// Per-device convenience only (not health data): remembers the day the pop-up was last shown.
const HELP_KEY = 'steady.helpShownOn';
function helpShownToday(): boolean {
  try {
    return localStorage.getItem(HELP_KEY) === dayKey(new Date());
  } catch {
    return false;
  }
}
function markHelpShown() {
  try {
    localStorage.setItem(HELP_KEY, dayKey(new Date()));
  } catch {
    /* storage unavailable: the pop-up simply shows again next time */
  }
}
