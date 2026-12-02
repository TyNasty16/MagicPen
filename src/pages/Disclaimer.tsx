import { HandCheck } from '../components/journal';
import { useState } from 'react';
import { Button } from '../components/ui';
import { saveProfile } from '../db/db';
import { DISCLAIMER } from '../lib/disclaimer';

export default function Disclaimer() {
  const [checked, setChecked] = useState(false);
  return (
    <main className="mx-auto flex min-h-dvh max-w-md flex-col justify-center gap-5 px-4 py-10">
      <div>
        <p className="font-script text-2xl text-rust">Steady</p>
        <h1 className="font-script text-[40px] leading-tight font-bold">Before you start</h1>
      </div>
      <div className="hand-box space-y-3 bg-[#fffdf8] p-5 text-lg leading-relaxed">
        {DISCLAIMER.map((p) => <p key={p}>{p}</p>)}
      </div>
      <label className="flex min-h-11 items-start gap-3 px-1">
        <HandCheck checked={checked} onChange={(e) => setChecked(e.target.checked)} />
        <span className="text-lg">I understand that Steady is not medical advice.</span>
      </label>
      <Button disabled={!checked} onClick={() => saveProfile({ disclaimerAcceptedAt: new Date().toISOString() })}>
        Continue
      </Button>
    </main>
  );
}
