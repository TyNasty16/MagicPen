import { useEffect, useState } from 'react';

/** "Added 8 fl oz · Undo" after a water tap (workflow 23): shown for 5 s; a newer tap replaces it. */
export const UNDO_MS = 5000;

/** `onUndo` returns false when there is nothing to undo yet; the line then stays. */
/** `inline` (workflow 31): no reserved line of its own; sits in a spot the caller keeps (Home's water tile), on paper. */
/** `floating` (workflow 68): a dark pill above the bottom bar, taking no space on the page. */
export default function UndoChip({ tap, text, onUndo, inline = false, floating = false }: { tap: number; text: string; onUndo: () => boolean; inline?: boolean; floating?: boolean }) {
  const [shown, setShown] = useState(0);
  useEffect(() => {
    if (!tap) { setShown(0); return; }
    setShown(tap);
    const t = window.setTimeout(() => setShown(0), UNDO_MS);
    return () => clearTimeout(t);
  }, [tap]);
  if (floating)
    return (
      <div role="status" className="pointer-events-none fixed inset-x-0 bottom-[calc(env(safe-area-inset-bottom)+6.5rem)] z-30 flex justify-center px-6">
        {shown ? (
          <div className="pointer-events-auto flex w-full max-w-sm items-center justify-between gap-3 rounded-full bg-pen py-1 pr-3 pl-5 text-[17px] text-paper shadow-lg">
            <span>{text}</span>
            <button type="button" className="min-h-11 px-1 text-tape-butter underline" onClick={() => { if (onUndo()) setShown(0); }}>Undo</button>
          </div>
        ) : null}
      </div>
    );
  // The space is kept so nothing below jumps; the status region stays mounted so the text is announced when it appears.
  return (
    <div className={inline ? 'whitespace-nowrap text-[15px] text-pencil' : 'mt-1.5 flex min-h-11 items-center justify-center text-xs text-muted'}>
      <div role="status" className={`flex items-center gap-1.5 ${inline && shown ? 'bg-paper' : ''}`}>
        {shown ? (
          <>
            {/* In the tight inline spot only the word "undo" shows; the water tile announces the new amount itself. */}
            {!inline && <span>{text}</span>}
            {!inline && <span aria-hidden>·</span>}
            <button type="button" className={`min-h-11 px-1 text-ink-blue underline ${inline ? '-my-3 font-script text-xl' : ''}`} onClick={() => { if (onUndo()) setShown(0); }}>{inline ? 'undo' : 'Undo'}</button>
          </>
        ) : null}
      </div>
    </div>
  );
}
