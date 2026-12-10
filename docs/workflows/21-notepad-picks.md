# Workflow 21 — Three picks from the notepad (I-23, I-69, I-87)
Status: Live (on main; status tidied 2026-12-08 after project review) — was: Built
Milestone: Post-plan add-on (not in PLAN.md §5). Small extras from `docs/ideas/NOTEPAD.md`.

## Ideas considered
Ideas file: [docs/ideas/21-notepad-picks.md](../ideas/21-notepad-picks.md). Chosen: its recommended option for each. I-23 A: read recents from the existing food log (no new table). I-69 A: build date and time only. I-87 A: one muted line under the range toggle on Home and Body.

## Goal
Make re-logging a food one tap, show which build the app is running, and show the weight change for the chosen graph range. Facts only; nothing is advised.

## In scope
- I-23: a "Recent" list at the top of the Log food sheet.
- I-69: one muted "App updated" line at the bottom of Settings.
- I-87: one muted change line under the range toggle on Home and on Body > Weight.

## Out of scope
- A recents table, hiding a recent food, copy-to-clipboard, "Check for update".
- Any colour or wording that judges a change as good or bad. No dose logic.
- Any new network call or stored field; no change to backup or the database version.

## Steps
1. `src/lib/recentFoods.ts` (new, pure): `recentFoods(entries, mine, limit = 8)` takes log rows from the last 60 days, newest first by `createdAt`; keeps one per food (same name ignoring case, plus same kcal, protein, carbs, fat, fiber); drops any that exactly match a My Foods row; returns each food's values plus the servings last used.
2. `src/db/db.ts`: add `listRecentFoodLog(fromDay)` next to `listFoodLogSince` (reuses it; no schema change). Dates use the existing `dayKey` and `addDays` helpers.
3. `src/components/FoodSheet.tsx`: in `FoodSearch`, above "Search foods", show a "Recent" list (hidden while the search box has text, a food is picked, or the list is empty, and not shown when editing). Tapping a row fills name, numbers, serving text and servings through the existing `fill`/`setServings` path; it does not log and does not search. `meal` stays as it is.
4. `vite.config.ts`: add a `define` constant `__BUILD_TIME__` set to `new Date().toISOString()` when the build starts. Add the matching type declaration to `src/vite-env.d.ts` (or the existing global declarations file).
5. `src/lib/buildInfo.ts` (new, pure): `buildLine(iso | undefined, locale)` returns "App updated: 29 Nov 2026, 14:05" in the phone's local time, or "Development build" when the value is missing or not a date.
6. `src/pages/Settings.tsx`: one small muted `<p>` at the very bottom, below Reset, showing `buildLine(__BUILD_TIME__)`.
7. `src/lib/weightChange.ts` (new, pure): `rangeChange(points, range, unit)` returns the sentence from the raw daily weigh-ins in range (not the 7-day average).
8. `src/pages/Home.tsx` (WeightTile) and `src/pages/Weight.tsx`: render the sentence as `<p className="mt-2 text-xs text-muted">` directly under the range toggle, from the same `points` already computed for the chart.
9. Tests, one mocked iPhone pass, code review.

## Exact text
- Recent: heading "Recent". Row: food name, then muted "{protein} g protein · {kcal} kcal". Screen reader: "Recent foods" list.
- Build: "App updated: 29 Nov 2026, 14:05"; in development "Development build".
- Change line, imperial example:
  - 7 / 30 / 90 days: "−2.1 lb over 30 days (first to last weigh-in)"; "+0.6 lb over 7 days (first to last weigh-in)".
  - All: "−12.4 lb since your first weigh-in".
  - Zero: "No change over 30 days (first to last weigh-in)".
  - Fewer than 2 in range: "Not enough weigh-ins in this range".
  - Metric uses "kg". Signs are "−" and "+" (true minus sign).

## Acceptance criteria
- A food logged yesterday as "Greek yogurt, 17 g protein, 100 kcal, 1.5 servings" appears first in Recent; tapping it fills the sheet with those numbers and 1.5 servings, and nothing is saved until Save.
- The same food logged three times shows once. Names differing only by capital letters count as one; different numbers count as two.
- At most 8 rows, newest first; entries older than 60 days are not shown. A food identical to a My Foods row is not repeated in Recent.
- Typing in the search box hides Recent; clearing it shows it again. Tapping a recent row makes no network call.
- Edit sheet shows no Recent list; empty log shows no heading.
- Settings ends with "App updated: …" in local time; `npm run dev` and tests show "Development build".
- Weights 180.0 lb then 177.9 lb inside 30 days show "−2.1 lb over 30 days (first to last weigh-in)" on both Home and Body, with the same text for the same range.
- One weigh-in in range shows "Not enough weigh-ins in this range". An empty range keeps the existing "No weigh-ins in the last…" message and no change line.
- If the first weigh-in in range is more than 7 days after the range start (for 30 and 90 days), the text says the real span, e.g. "over 12 days"; for 7 days it keeps "7 days".
- Change is rounded to 0.1 in the owner's units; a value that rounds to 0.0 reads "No change". No colour or "good/bad" wording. Existing tests and the build pass.

## Tests
Automatic (Vitest, table-driven, only touched files while iterating):
- `recentFoods`: dedupe by name and numbers (case-insensitive), 8-row cap, 60-day cut, newest first, drops My Foods matches, last servings kept, empty input.
- `buildLine`: valid ISO, missing, invalid string; fixed locale and time zone.
- `rangeChange`: loss, gain, zero, rounds to 0.0, one point, none, "All" wording, late-start span, kg and lb.
By hand: one mocked iPhone pass (390x844) with 2 screenshots: (1) Log food sheet with "Recent"; (2) Home weight tile with the change line on 30 days. Settings build line checked by text. Also check: search hides Recent, Body shows the same line as Home, no network requests, console clean. Real iPhone after deploy: line fits, build time matches the deploy.

## Risks & open questions
- Risk: `__BUILD_TIME__` must be a plain build-time constant. It adds no script or network call, so the CSP is untouched. Checked by the build and a look at the built `index.html`.
- Risk: the build time changes on every deploy, so the service-worker update works as before; the line reads the time the installed copy was built, so an older time means the update has not arrived yet.
- Risk: deleting a log entry removes that food from Recent (accepted; the alternative needs a database upgrade).
- Questions (defaults in brackets):
  1. Tapping a recent food fills the sheet (does not log at once)? (fills)
  2. Servings start at last time's amount? (last time's)
  3. With fewer than 2 weigh-ins, show the quiet note? (note)
  4. Show the build line at the very bottom of Settings in small muted text? (yes)

## Review checkpoints
- Token Steward: done — trims applied (shorter ideas note, two screenshots, duplicate lines removed)
- Code Reviewer: done — 3 small fixes applied
- Plain-Language Explainer: summary for owner

## In plain English

This plan adds three small extras to the app, and each one only shows or repeats information you already have. First, the Log food screen gets a "Recent" list at the top with up to 8 foods you logged in the last 60 days, so you can add one again with a single tap. Tapping a recent food only fills in the form with its numbers and the amount you used last time, and nothing is saved until you press Save. Second, the bottom of Settings shows a small grey line saying when the current version of the app was made, so you can tell whether an update has reached your phone. Third, a small grey line under the 7, 30 and 90 day buttons on Home and on the Weight screen states how much your weight changed over that time, using plain facts with no "good" or "bad" label. Nothing new is sent off your phone, the way your data is stored does not change, and the cost stays at $0 a month. Two things to know: deleting a log entry also removes that food from the Recent list, and the Settings line can show an older time until a new version reaches your phone.

## Approval
- [x] Approved by owner — date: 2026-11-29 (after a mockup). Answers: a recent food fills the form; servings start at last time's; with fewer than 2 weigh-ins the line is simply not shown; build line at the bottom of Settings. After the mockup the owner also approved: no change line on "All" (the tile's "since start" covers it) and at most 5 recent foods.

## Build notes
- Built: `recentFoods.ts` (5 foods, 60 days, My Foods left out), `buildInfo.ts` + `__BUILD_TIME__` define (`src/globals.d.ts`), `weightChange.ts` used by Home and Body.
- Mocked iPhone pass: Recent fills "Greek yogurt, plain" with its numbers; Home 30 days shows "−2.6 lb over 28 days (first to last weigh-in)"; All and 7 days (one weigh-in) show no line; Settings shows "App updated: …". No errors.
- Code review fixes: the change line names the real span between the first and last weigh-in in the range (e.g. "over 28 days" with weekly weigh-ins), not the button's length; 24-hour time can no longer print "24:05"; Recent list keeps list semantics for VoiceOver.
- Known: the dev server also shows a time (harmless). Tests: 424 pass (11 new in `notepad21.test.ts`); build passes.
