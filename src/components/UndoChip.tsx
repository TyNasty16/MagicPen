import { useEffect, useState } from 'react';

/** "Added 8 fl oz · Undo" after a water tap (workflow 23): shown for 5 s; a newer tap replaces it. */
export const UNDO_MS = 5000;

/** `onUndo` returns false when there is nothing to undo yet; the line then stays. */
export default function UndoChip({ tap, text, onUndo }: { tap: number; text: string; onUndo: () => boolean }) {
  const [shown, setShown] = useState(0);
  useEffect(() => {
    if (!tap) { setShown(0); return; }
    setShown(tap);
    const t = window.setTimeout(() => setShown(0), UNDO_MS);
    return () => clearTimeout(t);
  }, [tap]);
  // The space is kept so nothing below jumps; the status region stays mounted so the text is announced when it appears.
  return (
    <div className="mt-1.5 flex min-h-11 items-center justify-center text-xs text-muted">
      <div role="status" className="flex items-center gap-1.5">
        {shown ? (
          <>
            <span>{text}</span>
            <span aria-hidden>·</span>
            <button type="button" className="min-h-11 px-1 font-semibold text-accent" onClick={() => { if (onUndo()) setShown(0); }}>Undo</button>
          </>
        ) : null}
      </div>
    </div>
  );
}
