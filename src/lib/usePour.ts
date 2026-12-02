import { useEffect, useRef, useState } from 'react';
import { onFill, onPour } from './fillEvents';
import type { FillPlan } from './fillPopup';

/**
 * The pour playing in this glass right now (workflow 34), or null when the glass is still. Each new pour replaces the
 * one playing (`n` restarts the animation), so quick taps keep the water coming. `done` returns the glass to still.
 * Between a tap and its pour (about 150 ms) `pending` is true: the glass holds its last level, so it never jumps
 * ahead and back. `active` false (Food showing another day) ignores pours.
 */
export function usePour(active = true): { pour: (FillPlan & { n: number }) | null; pending: boolean; done: () => void } {
  const [pour, setPour] = useState<(FillPlan & { n: number }) | null>(null);
  const [pending, setPending] = useState(false);
  const guard = useRef<number>();
  useEffect(() => {
    if (!active) { setPour(null); setPending(false); return; }
    let n = 0;
    const stopFill = onFill(({ type, kind }) => {
      if (kind !== 'water' || type !== 'go') return;
      setPending(true);
      clearTimeout(guard.current);
      guard.current = window.setTimeout(() => setPending(false), 1000); // never hold for long, whatever happens
    });
    const stopPour = onPour((plan) => {
      clearTimeout(guard.current);
      setPending(false);
      if (plan) setPour({ ...plan, n: ++n });
    });
    return () => { stopFill(); stopPour(); clearTimeout(guard.current); };
  }, [active]);
  return { pour, pending, done: () => setPour(null) };
}

/** The level a still glass shows: the live one, or the last one shown while a pour is on its way. */
export function useHeldLevel(level: number, hold: boolean): number {
  const shown = useRef(level);
  if (!hold) shown.current = level;
  return shown.current;
}
