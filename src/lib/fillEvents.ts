// Notes to the fill pop-up (workflow 20). They carry no data: the pop-up reads today's totals itself.
// 'hold' keeps the remembered level where it is (a food sheet is open, or water taps are coming);
// 'go' asks the pop-up to compare and show what changed.
import type { FillPlan } from './fillPopup';

export type FillKind = 'protein' | 'water';
export type FillNote = { type: 'hold' | 'go'; kind: FillKind };

const listeners = new Set<(n: FillNote) => void>();
export function onFill(fn: (n: FillNote) => void): () => void {
  listeners.add(fn);
  return () => { listeners.delete(fn); };
}
const send = (n: FillNote) => listeners.forEach((fn) => fn(n));

/** A food sheet opened: protein added while it is open shows as one pop-up when it closes. */
export const holdFill = (kind: FillKind) => send({ type: 'hold', kind });
/** Protein: the food sheet closed. Water: a "+" was tapped (the pop-up waits for the taps to stop). Call before saving. */
export const announceFill = (kind: FillKind) => send({ type: 'go', kind });
/**
 * Undo (workflow 23): call before taking water back out. The pop-up waits again and then compares; if the total is back
 * where it started, nothing shows, and a pop-up still waiting for the undone tap never appears.
 */
export const undoFill = (kind: FillKind) => send({ type: 'go', kind });

// Water pours in place (workflow 34): the host works out the pour and sends it to the glass on screen (Home or Food).
/** `null` means the water changed but nothing pours (an undo, "−", or animations off): the glass just settles. */
const pourListeners = new Set<(plan: FillPlan | null) => void>();
export function onPour(fn: (plan: FillPlan | null) => void): () => void {
  pourListeners.add(fn);
  return () => { pourListeners.delete(fn); };
}
export const sendPour = (plan: FillPlan | null) => pourListeners.forEach((fn) => fn(plan));
