import { useLiveQuery } from 'dexie-react-hooks';
import { lazy, Suspense, useEffect, useState } from 'react';
import { getProfile, storageAvailable } from './db/db';
import Disclaimer from './pages/Disclaimer';
import Food from './pages/Food';
import Appointments from './pages/Appointments';
import DoctorReport from './pages/DoctorReport';
import Backup from './pages/Backup';
import { handleRedirectReturn } from './lib/backup/auth';
import { maybeAutoBackup } from './lib/backup/run';
import { useMilestones } from './lib/useMilestones';
import MilestonePopup from './components/MilestonePopup';
import { InkFilters } from './components/journal';
// Development-only sample of the journal parts (#/settings?sample=journal); dropped from the built app.
import JournalSample from './pages/JournalSample';
import FillPopupHost from './components/FillPopup';
import Home from './pages/Home';
import Injections from './pages/Injections';
import Profile from './pages/Profile';
import Settings from './pages/Settings';

// The chart library is only needed on the Weight screen, so it loads separately.
const Weight = lazy(() => import('./pages/Weight'));
const Symptoms = lazy(() => import('./pages/Symptoms'));

// Tabs appear only once their milestone ships.
const TABS: { route: Route; label: string }[] = [
  { route: 'home', label: 'Home' },
  { route: 'injections', label: 'Doses' },
  { route: 'weight', label: 'Body' },
  { route: 'symptoms', label: 'Symptoms' },
  { route: 'profile', label: 'Profile' },
];
const ROUTES = ['home', 'injections', 'weight', 'symptoms', 'profile', 'settings', 'food', 'appointments', 'report', 'backup'] as const;
type Route = (typeof ROUTES)[number];
// Screens already in the journal look (workflow 27); more join as each part ships.
const JOURNAL_ROUTES = new Set<Route>(['home', 'food', 'weight', 'injections', 'symptoms']);
interface Location { route: Route; params: URLSearchParams }

// Hash routing (#/profile?from=home&section=targets) works on any static host without server config.
function readLocation(): Location {
  const [path, query = ''] = window.location.hash.replace(/^#\/?/, '').split('?');
  const route = (ROUTES as readonly string[]).includes(path) ? (path as Route) : 'home';
  return { route, params: new URLSearchParams(query) };
}

function useLocation(): Location {
  const [loc, setLoc] = useState(readLocation);
  useEffect(() => {
    const onChange = () => {
      setLoc(readLocation());
      window.scrollTo(0, 0);
    };
    window.addEventListener('hashchange', onChange);
    return () => window.removeEventListener('hashchange', onChange);
  }, []);
  return loc;
}

export default function App() {
  const profile = useLiveQuery(getProfile); // undefined while loading, null when none
  const { route, params } = useLocation();
  const [storageOk, setStorageOk] = useState(true);
  useEffect(() => {
    storageAvailable().then(setStorageOk);
  }, []);
  // Dropbox backup (workflow 10a): finish a sign-in that just returned to the app, then back up if it's due —
  // now and whenever the app comes back to the screen. Never blocks or disturbs the app.
  useEffect(() => {
    void handleRedirectReturn().then((r) => {
      if (r !== 'none') location.hash = `#/backup?signin=${r}`; // show how sign-in ended
      void maybeAutoBackup();
    });
    const onVisible = () => document.visibilityState === 'visible' && void maybeAutoBackup();
    document.addEventListener('visibilitychange', onVisible);
    return () => document.removeEventListener('visibilitychange', onVisible);
  }, []);

  const [celebration, closeCelebration] = useMilestones(!!profile?.disclaimerAcceptedAt);

  if (!storageOk) {
    return (
      <main className="mx-auto max-w-md px-4 py-10">
        <h1 className="mb-2 font-serif text-2xl font-semibold">Storage unavailable</h1>
        <p>Steady keeps your data on this device, but this browser is not allowing it (private browsing can cause this). Open Steady in a normal browser window or from your home screen.</p>
      </main>
    );
  }
  if (profile === undefined) return null;
  if (!profile?.disclaimerAcceptedAt) return <Disclaimer />;

  const backHref = params.get('from') === 'home' ? '#/home' : undefined;
  const devSample = import.meta.env.DEV && params.get('sample') === 'journal';
  const startAdding = params.get('add') === '1';
  // Food opens from Home's nutrition tile, so Home stays highlighted there.
  const activeTab = route === 'settings' ? null : route === 'food' || route === 'appointments' || route === 'report' || route === 'backup' ? 'home' : route;

  return (
    <div className={`mx-auto min-h-dvh max-w-md ${JOURNAL_ROUTES.has(route) ? 'journal' : ''}`}>
      <InkFilters />
      {celebration && <MilestonePopup celebration={celebration} onClose={closeCelebration} />}
      <FillPopupHost profile={profile} />
      <main className="px-4 pt-[max(1rem,env(safe-area-inset-top))] pb-40">
        {route === 'home' && <Home profile={profile} />}
        {route === 'injections' && <Injections key={params.toString()} profile={profile} backHref={backHref} startAdding={startAdding} />}
        {route === 'weight' && (
          <Suspense fallback={null}>
            <Weight key={params.toString()} profile={profile} backHref={backHref} startAdding={startAdding} focusPhoto={params.get('photo') === '1'} view={params.get('view') === 'measurements' ? 'measurements' : undefined} />
          </Suspense>
        )}
        {route === 'symptoms' && (
          <Suspense fallback={null}>
            <Symptoms key={params.toString()} backHref={backHref} startAdding={startAdding} detail={params.get('detail') ?? undefined} />
          </Suspense>
        )}
        {route === 'profile' && <Profile key={params.toString()} profile={profile} backHref={backHref} section={params.get('section') ?? undefined} />}
        {route === 'settings' && (devSample ? <JournalSample /> : <Settings />)}
        {route === 'appointments' && <Appointments key={params.toString()} backHref={backHref} startAdding={startAdding} />}
        {route === 'report' && <DoctorReport backHref={backHref} />}
        {route === 'backup' && <Backup key={params.toString()} backHref={backHref ?? '#/home'} signin={params.get('signin') ?? undefined} />}
        {route === 'food' && <Food key={params.toString()} profile={profile} backHref={backHref} startAdding={startAdding} />}
      </main>
      {/* The tab bar in the journal look (workflow 27): handwritten words on paper, the current one underlined. */}
      <nav className="fixed inset-x-0 bottom-0 border-t-[1.5px] border-pen bg-paper pb-[env(safe-area-inset-bottom)]">
        <ul className="mx-auto flex max-w-md">
          {TABS.map(({ route: r, label }) => (
            <li key={r} className="flex-1">
              <a
                href={`#/${r}`}
                aria-current={activeTab === r ? 'page' : undefined}
                className={`flex min-h-14 items-center justify-center font-script text-[21px] lowercase ${activeTab === r ? 'font-bold text-pen underline underline-offset-4' : 'text-pencil'}`}
              >
                {label}
              </a>
            </li>
          ))}
        </ul>
      </nav>
    </div>
  );
}
