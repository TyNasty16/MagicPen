// The next-shot banner's words on Home (workflow 58). Schedule facts only: never a dose, never advice, and the
// overdue state reads the same calm way as the rest.

export interface ShotBannerText { main: string; small: string; label: string }

/** From `nextDose()`'s days away and date: "Next shot Thu, Dec 17 · in 5 days", "Shot day: today", "Shot was due … · 2 days ago". */
export function nextShotBanner(daysAway: number, date: Date, locale?: string): ShotBannerText {
  const day = date.toLocaleDateString(locale, { weekday: 'short', month: 'short', day: 'numeric' });
  let main: string, small: string;
  if (daysAway === 0) { main = 'Shot day: today'; small = day; }
  else if (daysAway < 0) { main = `Shot was due ${day}`; small = -daysAway === 1 ? '1 day ago' : `${-daysAway} days ago`; }
  else { main = `Next shot ${day}`; small = daysAway === 1 ? 'tomorrow' : `in ${daysAway} days`; }
  return { main, small, label: `${main}, ${small}. Opens Doses.` };
}
