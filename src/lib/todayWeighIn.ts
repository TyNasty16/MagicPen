/** Today's weigh-in for Home's "weighed today ✓ · edit" line (workflow 55): the latest one logged today, or undefined. */
export function todayWeighIn<T extends { id?: number; date: string }>(entries: readonly T[], today: string): T | undefined {
  let latest: T | undefined;
  for (const e of entries) {
    if (e.date !== today) continue;
    if (!latest || (e.id ?? 0) > (latest.id ?? 0)) latest = e;
  }
  return latest;
}
