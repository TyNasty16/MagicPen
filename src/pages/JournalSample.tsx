import { useState } from 'react';
import { Circled, LogLine, SignifierKey, Tape, wobble } from '../components/journal';

/** Development only (#/settings?sample=journal): every shared part of the journal look on one page (workflow 27a). */
export default function JournalSample() {
  const [range, setRange] = useState<'7d' | '30d' | '90d' | 'all'>('30d');
  return (
    <div className="journal -mx-4 min-h-dvh space-y-5 px-5 pt-6 pb-10">
      <h1 className="font-script text-[44px] leading-none font-bold">Journal sample</h1>
      <div className="flex flex-wrap gap-3">
        <Tape>Weight</Tape>
        <Tape colour="blue" tilt={1}>Today's log</Tape>
        <Tape colour="sage" tilt={-1}>Symptom tracker</Tape>
        <Tape colour="butter" tilt={1}>Calories</Tape>
      </div>
      <Circled label="Graph range" value={range} onChange={setRange} options={[{ id: '7d', label: '7d' }, { id: '30d', label: '30d' }, { id: '90d', label: '90d' }, { id: 'all', label: 'all' }]} />
      <ul className="space-y-2.5">
        <LogLine mark="injection">Injection · 0.5 mg · left abdomen</LogLine>
        <LogLine mark="done">Calories 590 of 2,366</LogLine>
        <LogLine mark="symptom">Constipation, 2 of 5</LogLine>
        <LogLine mark="upcoming">Next shot Mon, Dec 7</LogLine>
      </ul>
      <SignifierKey />
      <div className="grid grid-cols-3 gap-2.5">
        <div className="hand-box px-2.5 py-2"><p className="text-pencil">now</p><p className="font-script text-4xl leading-none font-bold">272.9</p></div>
        <div className="hand-box px-2.5 py-2"><p className="text-pencil">lost</p><p className="font-script text-4xl leading-none font-bold text-rust">7.1</p></div>
        <div className="hand-box px-2.5 py-2"><p className="text-pencil">to goal</p><p className="font-script text-4xl leading-none font-bold">52.5</p></div>
      </div>
      <svg width="120" height="80" viewBox="0 0 120 80" aria-label="Wobble sample: a hand-drawn circle" role="img">
        <g filter={wobble}><circle cx="60" cy="40" r="32" fill="var(--color-tape-sage)" stroke="var(--color-pen)" strokeWidth="1.8" /></g>
      </svg>
      <button type="button" className="min-h-11 w-full border-[1.5px] border-dashed border-pen text-lg">+ 8 oz water</button>
    </div>
  );
}
