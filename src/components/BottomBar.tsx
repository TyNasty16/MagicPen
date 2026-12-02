import { TABS, type TabRoute } from '../lib/nav';

// The tab bar in the journal look (workflows 27 and 29, design A): handwritten words on paper; home in the middle on a
// strip of washi tape with a little house; the page you are on gets a wavy pen underline (home: a pen outline round the tape).

function House() {
  return (
    <svg width="22" height="22" viewBox="0 0 26 26" aria-hidden>
      <path d="M4 12 L13 4 L22 12" stroke="#4d4740" strokeWidth="1.8" fill="none" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M6.5 11 V21.5 H19.5 V11" fill="#f3d7cc" stroke="#4d4740" strokeWidth="1.6" strokeLinejoin="round" />
      <path d="M11 21.5 V15.5 H15 V21.5" fill="#fbf8f1" stroke="#4d4740" strokeWidth="1.4" />
    </svg>
  );
}

function Squiggle() {
  return (
    <svg width="44" height="8" viewBox="0 0 44 8" aria-hidden className="absolute -bottom-0.5 left-1/2 -translate-x-1/2">
      <path d="M2 5 C10 1 16 7 24 4 S36 2 42 5" stroke="#4d4740" strokeWidth="1.8" fill="none" strokeLinecap="round" />
    </svg>
  );
}

export default function BottomBar({ active }: { active: TabRoute | null }) {
  return (
    <nav className="fixed inset-x-0 bottom-0 border-t-[1.5px] border-pen bg-paper pb-[env(safe-area-inset-bottom)]">
      <ul className="mx-auto flex max-w-md">
        {TABS.map(({ route: r, label }) => {
          const on = active === r;
          return r === 'home' ? (
            <li key={r} className="flex-[1.25]">
              <a href="#/home" aria-current={on ? 'page' : undefined} className="-mt-7 flex min-h-[84px] items-start justify-center">
                <span className={`flex -rotate-3 flex-col items-center bg-tape-butter px-3.5 pt-1.5 pb-1 shadow-[0_1px_0_#d8c070] ${on ? 'outline-[1.5px] outline-offset-[3px] outline-pen outline' : ''}`}>
                  <House />
                  <span className="font-script text-2xl leading-none font-bold text-pen lowercase">{label}</span>
                </span>
              </a>
            </li>
          ) : (
            <li key={r} className="flex-1">
              <a href={`#/${r}`} aria-current={on ? 'page' : undefined} className={`flex min-h-14 items-center justify-center font-script text-[21px] lowercase ${on ? 'font-bold text-pen' : 'text-pencil'}`}>
                <span className="relative pb-1.5">{label}{on && <Squiggle />}</span>
              </a>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
