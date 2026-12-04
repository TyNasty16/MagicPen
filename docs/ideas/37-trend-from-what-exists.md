## Opening ideas — 2026-12-04

**The request, restated:** Owner wants the trend line, pace, 4-week point and goal estimate to appear from the weigh-ins already logged, without waiting 3 weeks.

**Approaches**
1. **Lower the gate** (e.g. 10 days, 4 weigh-ins). Simple, but still a wait; the owner said they shouldn't need to wait. S.
2. **Drop the gate, widen honestly (Recommended).** Show everything as soon as `fitTrend` works (3 weigh-ins over 2+ days), on every range including 7d. Keeps the "a guess" note and adds honesty cues (below). Matches the request exactly. S–M.
3. **Show early, but only a vague line** ("heading down, about X lb a week") until 3 weeks, then the full forecast. Safer, but it hides what the owner asked for. S.
4. **Ranges, not numbers, when short:** early on, show the goal as a wide month range and skip the single "most likely" month. M.

**Recommended details (approach 2)**
- Band: multiply the half-width by max(1, sqrt(14/span)), and by a small extra for few points (e.g. sqrt(6/n) when n < 6). The band is then wide at day 3 and settles as data grows.
- Under 3 weeks, add a short note: "Based on N days of weigh-ins, so treat it loosely."
- Keep the existing "a guess" note.
- Pace wording: `paceText` still needs 7 days. Under that, show the 4-week point and band but no "a week" figure, or drop the 7-day floor and rely on the note. Pick the first (fewer wild numbers).
- 7d range: fit on the last 30 days of weigh-ins (more data, steadier slope), but draw the line over the 7d window. One fit, shown the same on every range, so the pace never changes when the owner flips ranges. Pick this.

**Ideas the owner may not have thought of (optional)**
- Fit with the weigh-in's own recency lightly weighted, so an old plateau doesn't hide a new drop.
- Hide the goal estimate (not the line) while the span is under a week, then show it once.
- A "firming up" label that turns into nothing at 3 weeks.

**Watch-outs**
- Wild early pace from 2–3 noisy weigh-ins (water weight swings). Mitigate: months only, never days; clamp the displayed goal range (e.g. don't show sooner than 1 month away; if the pace is above about 3 lb a week, say "pace too steep to estimate" with sourced-free wording).
- No dose wording anywhere, no "you should" advice. Any "what's a healthy pace" text needs sourced wording; leave it out.
- No new data leaves the device; $0.
- Update tests in `src/lib/trend.ts` callers (`TrendNotes.tsx`, `TrendChart.tsx`) that assume the 21-day gate and the 7d exclusion.

## After the build — 2026-12-04

**What landed:** the trend line, pace, 4-week point and goal estimate now show from the weigh-ins you already have, with no 3-week wait.

**Follow-ups**
1. **Goal date from the trend's value today** (I-184). It counts from your last weigh-in, so an old last weigh-in makes the date a little optimistic. Counting from where the trend stands today fixes it. Found in review.
2. **Check the wide early band on a real phone** (I-185). With only 3 or 4 weigh-ins the band is wide by design. Look at it with real data to see it reads as "loose guess", not as a broken chart.
