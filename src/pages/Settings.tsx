import { HandCheck } from '../components/journal';
import { useState } from 'react';
import { Card, ScreenHeader, inputClass } from '../components/ui';
import BottomSheet from '../components/BottomSheet';
import { useLiveQuery } from 'dexie-react-hooks';
import { getProfile, resetAllData, saveProfile } from '../db/db';
import { revokeForReset } from '../lib/backup/run';
import { buildLine } from '../lib/buildInfo';
import { DISCLAIMER } from '../lib/disclaimer';
import { FOOD_DATA_NOTE } from '../lib/brandedFoods';
import { PROTEIN_QUICK_MAX, PROTEIN_QUICK_MIN, proteinQuickG } from '../lib/proteinQuick';

const CONFIRM_WORD = 'RESET';

export default function Settings() {
  const [open, setOpen] = useState(false);
  const [typed, setTyped] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  const close = () => { if (busy) return; setOpen(false); setTyped(''); setError(''); };
  const confirm = async () => {
    setBusy(true);
    setError('');
    try {
      await revokeForReset(); // best effort: end the Dropbox sign-in first
      await resetAllData();
      location.replace(location.pathname + location.search); // fresh start on Home, not Settings
    } catch {
      setBusy(false);
      setError('Something went wrong and nothing was deleted. Please try again.');
    }
  };

  return (
    <div className="space-y-4">
      <ScreenHeader title="Settings" backHref="#/home" />
      <Card title="About Steady">
        <div className="space-y-2 text-sm leading-relaxed">
          {DISCLAIMER.map((p) => <p key={p}>{p}</p>)}
        </div>
      </Card>
      <p className="px-1 text-sm text-muted">Your data is stored on this device. If you turn on Dropbox backup, an encrypted copy of your entries (not photos) is also saved to your Dropbox.</p>
      <Card title="Food data" minor>
        <div className="space-y-2 text-sm leading-relaxed text-muted">
          {FOOD_DATA_NOTE.map((p) => <p key={p}>{p}</p>)}
        </div>
      </Card>

      <MilestoneSettings />

      <Card title="Reset all data" minor>
        <p className="text-sm leading-relaxed text-muted">Erase everything you have entered and start again from the beginning.</p>
        <button type="button" onClick={() => setOpen(true)}
          className="mt-3 min-h-11 w-full border-[1.5px] border-dashed border-rust px-4 text-lg text-rust">
          Reset all data…
        </button>
      </Card>

      <p className="px-1 text-center text-xs text-muted">{buildLine(typeof __BUILD_TIME__ === 'string' ? __BUILD_TIME__ : undefined)}</p>

      {open && (
        <BottomSheet title="Reset all data" onClose={close}
          footer={
            <button type="button" onClick={confirm} disabled={typed !== CONFIRM_WORD || busy}
              className="min-h-12 w-full bg-rust px-4 text-lg text-paper disabled:opacity-40">
              {busy ? 'Erasing…' : 'Erase everything'}
            </button>
          }>
          <div className="space-y-3 text-sm leading-relaxed">
            <p>This permanently erases:</p>
            <ul className="list-disc space-y-0.5 pl-5">
              <li>Your profile and targets</li>
              <li>All injections</li>
              <li>All weigh-ins and their photos</li>
              <li>All measurements</li>
              <li>All symptoms</li>
              <li>Saved screen preferences</li>
            </ul>
            <p className="font-semibold">This cannot be undone. It also disconnects Dropbox and forgets your backup password on this phone. Backups already in your Dropbox are not deleted.</p>
            <p>The app will restart at the welcome notice and first-time setup.</p>
            <label htmlFor="reset-confirm" className="block pt-1 font-semibold">Type {CONFIRM_WORD} to confirm</label>
            <input id="reset-confirm" value={typed} onChange={(e) => setTyped(e.target.value)}
              autoComplete="off" autoCapitalize="characters" autoCorrect="off" spellCheck={false}
              className="hand-box min-h-11 w-full bg-[#fffdf8] px-3 text-lg tracking-wide" />
            {error && <p role="alert" className="text-danger">{error}</p>}
          </div>
        </BottomSheet>
      )}
    </div>
  );
}

/** Milestone celebration switches (workflow 12). Missing = on. Turning one off still records milestones silently. */
function MilestoneSettings() {
  const profile = useLiveQuery(getProfile);
  if (!profile) return null;
  const all = profile.showMilestones !== false;
  const weight = profile.showWeightMilestones !== false;
  return (
    <Card title="Milestones" minor>
      <div className="space-y-4 text-sm">
        <div>
          <label className="flex min-h-11 items-center justify-between gap-3 font-medium">
            Show milestones
            <HandCheck role="switch" checked={all} onChange={(e) => void saveProfile({ showMilestones: e.target.checked })} />
          </label>
          <p className="leading-relaxed text-muted">A short pop-up at round numbers, such as 12 injections logged. Nothing leaves your phone.</p>
        </div>
        <div className={all ? '' : 'opacity-50'}>
          <label className="flex min-h-11 items-center justify-between gap-3 font-medium">
            Show weight milestones
            <HandCheck role="switch" disabled={!all} checked={weight} onChange={(e) => void saveProfile({ showWeightMilestones: e.target.checked })} />
          </label>
          <p className="leading-relaxed text-muted">{all ? 'Includes weight lost since your starting weight. Turn this off to hide only those.' : 'Turn on Show milestones first.'}</p>
        </div>
        <div>
          <label className="flex min-h-11 items-center justify-between gap-3 font-medium">
            Fill animations
            <HandCheck role="switch" checked={profile.showFillPopups !== false} onChange={(e) => void saveProfile({ showFillPopups: e.target.checked })} />
          </label>
          <p className="leading-relaxed text-muted">Water pours into the glass and protein fills the shaker when you add some. Nothing leaves your phone.</p>
        </div>
        <ProteinQuickSetting grams={proteinQuickG(profile)} />
        <div>
          <label className="flex min-h-11 items-center justify-between gap-3 font-medium">
            Numbers in squares
            <HandCheck role="switch" checked={profile.showSymptomNumbers !== false} onChange={(e) => void saveProfile({ showSymptomNumbers: e.target.checked })} />
          </label>
          <p className="leading-relaxed text-muted">Severity numbers (1–5) in the Symptoms map squares.</p>
        </div>
      </div>
    </Card>
  );
}

/** Home's "+ N g" protein button (workflow 43): the owner's own amount, 1–100 g. Saved when the box is left. */
function ProteinQuickSetting({ grams }: { grams: number }) {
  const [text, setText] = useState(String(grams));
  const save = () => {
    const n = Number(text.trim());
    const g = text.trim() !== '' && Number.isFinite(n) ? proteinQuickG({ proteinQuickG: n }) : grams;
    setText(String(g));
    if (g !== grams) void saveProfile({ proteinQuickG: g });
  };
  return (
    <div>
      <label htmlFor="protein-quick" className="flex min-h-11 items-center justify-between gap-3 font-medium">
        Protein quick add
        <span className="flex items-center gap-1.5 font-normal">
          <span className="w-20"><input id="protein-quick" className={`${inputClass} text-right`} inputMode="numeric" value={text} onChange={(e) => { setText(e.target.value); const n = Number(e.target.value); if (/^\d+$/.test(e.target.value.trim()) && n >= PROTEIN_QUICK_MIN && n <= PROTEIN_QUICK_MAX && n !== grams) void saveProfile({ proteinQuickG: n }); }} onBlur={save} onKeyDown={(e) => { if (e.key === 'Enter') e.currentTarget.blur(); }} /></span>
          g
        </span>
      </label>
      <p className="leading-relaxed text-muted">{`The “+” under the shaker on Home adds this much protein, counted at 4 kcal per gram. ${PROTEIN_QUICK_MIN}–${PROTEIN_QUICK_MAX} g.`}</p>
    </div>
  );
}
