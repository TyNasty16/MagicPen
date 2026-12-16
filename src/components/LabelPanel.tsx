import { useEffect, useState } from 'react';
import { caloriesAddUp, type LabelRead, type LabelValues } from '../lib/labelParser';

/** One label photo being read or checked (workflow 66). The photo is an in-memory link only: never saved, never sent. */
export type LabelState = {
  url: string;
  state: 'loading' | 'reading' | 'done' | 'unread' | 'offline';
  read?: LabelRead;
  per?: 'serving' | '100';
};

const READY_KEY = 'steady-label-reader-ready'; // set after the first read, so the one-time download note shows only once

const chip = (on: boolean) => `min-h-11 rounded-full border px-4 text-sm font-semibold ${on ? 'border-pen bg-tape-butter font-bold text-pen' : 'border-[#c9bfae] bg-[#fffdf8] text-pencil'}`;

/** Photo of the label above the form, with the reading status, the serving choice and the calorie check. */
export default function LabelPanel({ label, values, onPer, onClose }: { label: LabelState; values: LabelValues; onPer: (per: 'serving' | '100') => void; onClose: () => void }) {
  const [zoom, setZoom] = useState(false);
  const busy = label.state === 'loading' || label.state === 'reading';
  const firstTime = (() => { try { return !localStorage.getItem(READY_KEY); } catch { return false; } })();
  useEffect(() => {
    if (label.state === 'done') try { localStorage.setItem(READY_KEY, '1'); } catch { /* private mode: the note just shows again */ }
  }, [label.state]);
  const r = label.read;

  return (
    <section aria-label="Nutrition label" className="space-y-2">
      <div className="relative">
        <button type="button" onClick={() => setZoom(!zoom)} aria-label={zoom ? 'Show the label photo smaller' : 'Show the label photo larger'} className="block w-full">
          <img src={label.url} alt="Your nutrition label photo" className={`w-full border-[1.5px] border-[#7a6a5c] object-contain ${zoom ? 'max-h-none' : 'max-h-44'} bg-[#efe8de]`} />
          {!busy && <span className="absolute right-1.5 bottom-1.5 border border-[#7a6a5c] bg-[#fffdf8] px-1.5 text-xs">{zoom ? 'smaller' : 'tap to zoom'}</span>}
        </button>
      </div>
      {busy && (
        <p role="status" className="text-center">
          {label.state === 'loading' && firstTime ? 'Getting the label reader (about 3.5 MB, once)…' : 'Reading the label…'}
          <span className="block text-sm text-pencil">On this phone. Nothing is sent.</span>
        </p>
      )}
      {(label.state === 'unread' || label.state === 'offline') && (
        <p role="status" className="text-sm">
          {label.state === 'offline' ? 'The label reader needs a connection the first time. Type the numbers from the photo, or try again online.' : "Couldn't read this label. Type the numbers from the photo."}
        </p>
      )}
      {label.state === 'done' && r && (
        <>
          {r.servingG !== undefined && r.servingText && (
            <div className="flex flex-wrap gap-1.5" role="group" aria-label="Numbers per">
              <button type="button" aria-pressed={label.per !== '100'} onClick={() => onPer('serving')} className={chip(label.per !== '100')}>{r.servingText}</button>
              <button type="button" aria-pressed={label.per === '100'} onClick={() => onPer('100')} className={chip(label.per === '100')}>100 {r.servingUnit ?? 'g'}</button>
            </div>
          )}
          {!caloriesAddUp(values) && (
            <p role="status" className="border-l-[3px] border-[#b8742a] bg-[#fbf1dc] px-2 py-1.5 text-sm">These numbers don't quite add up. Please check them against the label.</p>
          )}
        </>
      )}
      {!busy && <button type="button" onClick={onClose} className="min-h-11 text-sm text-pencil underline">Remove photo</button>}
    </section>
  );
}
