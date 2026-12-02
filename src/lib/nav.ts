// Bottom-bar tabs and back links (workflow 29): home sits in the middle; Food has its own tab; Profile lives in Home's menu.

export const ROUTES = ['home', 'injections', 'weight', 'symptoms', 'profile', 'settings', 'food', 'appointments', 'report', 'backup'] as const;
export type Route = (typeof ROUTES)[number];
export type TabRoute = 'injections' | 'weight' | 'home' | 'symptoms' | 'food';

export const TABS: { route: TabRoute; label: string }[] = [
  { route: 'injections', label: 'Doses' },
  { route: 'weight', label: 'Body' },
  { route: 'home', label: 'Home' },
  { route: 'symptoms', label: 'Symptoms' },
  { route: 'food', label: 'Food' },
];

/** Which tab is underlined. Screens opened from Home's menu (Profile, report, appointments, backup) keep Home; Settings none. */
export function activeTabFor(route: Route): TabRoute | null {
  if (route === 'settings') return null;
  if (route === 'profile' || route === 'appointments' || route === 'report' || route === 'backup') return 'home';
  return route;
}

/** Where a screen's back arrow goes, from its `from=` parameter; none when opened from a tab. */
export function backHrefFor(from: string | null): string | undefined {
  return from === 'home' ? '#/home' : from === 'food' ? '#/food' : undefined;
}
