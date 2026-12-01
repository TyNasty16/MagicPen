import { forwardRef, type ButtonHTMLAttributes, type ReactNode } from 'react';
import { ChevronIcon } from './icons';
import { JournalHeader, Tape, type TapeColour } from './journal';

// Section tapes vary by title, so a page of cards looks hand-made rather than stamped out (same title, same tape).
const TAPES: TapeColour[] = ['rose', 'blue', 'sage', 'butter'];
const hash = (t: string) => [...t].reduce((h, c) => (h * 31 + c.charCodeAt(0)) >>> 0, 7);
const tapeFor = (t: string) => TAPES[hash(t) % 4];
const tiltFor = (t: string) => [-1.5, 1, -1, 1.5][(hash(t) >> 3) % 4];

export const Button = forwardRef<HTMLButtonElement, ButtonHTMLAttributes<HTMLButtonElement> & { variant?: 'primary' | 'quiet' }>(function Button(
  { variant = 'primary', className = '', ...props },
  ref,
) {
  const styles =
    variant === 'primary'
      ? 'bg-pen text-paper active:brightness-110'
      : 'bg-transparent text-ink-blue underline underline-offset-2';
  return <button ref={ref} className={`min-h-11 px-5 text-lg transition disabled:opacity-50 ${styles} ${className}`} {...props} />;
});

export function Card({ title, children, id }: { title?: string; children: ReactNode; id?: string }) {
  return (
    <section id={id} className="scroll-mt-20">
      {title && <div className="mb-2"><Tape colour={tapeFor(title)} tilt={tiltFor(title)}>{title}</Tape></div>}
      {children}
    </section>
  );
}

/** Dashboard tile. With `href` the whole tile is a link with a chevron; without, it is static. */
export function Tile({ title, href, children, className = '' }: { title: string; href?: string; children: ReactNode; className?: string }) {
  const body = (
    <>
      <div className="mb-3 flex items-center justify-between text-xs font-semibold uppercase tracking-[0.07em] text-muted">
        <span>{title}</span>
        {href && <ChevronIcon width={18} height={18} />}
      </div>
      {children}
    </>
  );
  const cls = `block rounded-card bg-surface p-4 shadow-soft ${className}`;
  return href ? (
    <a href={href} className={`${cls} transition active:scale-[0.98]`}>{body}</a>
  ) : (
    <section className={cls}>{body}</section>
  );
}

/** Page title in script (journal look); with `backHref`, a back link that stays in reach while scrolling. */
export function ScreenHeader({ title, backHref }: { title: string; backHref?: string }) {
  return <div className="mb-4"><JournalHeader title={title} backHref={backHref} size={40} /></div>;
}

/** Labelled form row. `htmlFor` must match the id of the input it describes. */
export function Field({ label, htmlFor, hint, error, children }: { label: string; htmlFor: string; hint?: string; error?: string; children: ReactNode }) {
  return (
    <div>
      <label htmlFor={htmlFor} className="mb-1 block text-pencil">{label}</label>
      {children}
      {error ? <p role="alert" className="mt-1 text-sm text-danger">{error}</p> : hint && <p className="mt-1 text-sm text-muted">{hint}</p>}
    </div>
  );
}

export const inputClass =
  'hand-box min-h-11 w-full bg-[#fffdf8] px-3 text-lg text-pen focus:!border-ink-blue focus:outline-none focus:ring-2 focus:ring-ink-blue';

export function Banner({ tone = 'info', children }: { tone?: 'info' | 'warn'; children: ReactNode }) {
  const styles = tone === 'warn' ? 'border-rust' : 'border-tape-butter';
  return <div className={`border-l-4 py-1 pl-3 ${styles}`}>{children}</div>;
}
