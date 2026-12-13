# Workflow 61 — Food search wait
Status: Live 13 Dec 2026 (PR #69; approved by owner 13 Dec 2026; pause about 0.4 s)
Milestone: Post-plan feature (owner request 13 Dec 2026, notepad rows I-218, I-229, I-227, I-230; not in PLAN.md §5; related to the food log)

## Ideas considered
[docs/ideas/61-food-search-wait.md](../ideas/61-food-search-wait.md). Chosen: approach 2 (pull the wait rule into one small tested function, then add the pause, the offline skip and the Scan fix on top). Approach 3 (longest word) is not needed if the pause lands. Existing code: `src/components/FoodSheet.tsx` and `src/lib/brandedFoods.ts`.

## Goal
Food search downloads fewer large brand-food parts while you type, answers at once when offline, and the Scan button no longer says "Wait…" because of an unrelated search.

## In scope
- One function in `src/lib/brandedFoods.ts` that decides the search state: waiting, gave up, failed, offline.
- A short pause (about 400 ms) after the last keystroke before a brand-food part is fetched.
- Offline and part not saved on the phone: skip the 4 s wait and show rows and the existing "Brand foods need a connection…" line at once.
- Scan ignores the search cooldown.
- Unit tests for the wait rule.

## Out of scope
- Longest-word piece choice (idea approach 3).
- Showing My Foods and generic rows while brand foods are still loading (reverses the workflow 46 decision).
- Data-saver or slow-connection checks, shorter pause after 5+ letters, pre-fetching favourite parts.
- Any change to the online 4 s wait, wording, or which foods are found.

## Steps
1. In `src/lib/brandedFoods.ts`, add a pure helper (for example `brandWaitState`) taking: part cached, fetch status, elapsed time, online flag. It returns waiting / gave up / failed / offline.
2. In one edit pass over `src/components/FoodSheet.tsx` (one read): use the helper (behaviour stays the same online), and add steps 3–5.
3. Add the pause: the part key is fetched only after about 400 ms without typing. Cached parts show at once with no pause. Clearing or editing the box cancels a pending fetch.
4. Offline skip: when `navigator.onLine` is false and the part is not saved, return "offline" immediately. Online keeps the 4 s fallback, since the browser can report online on a dead link.
5. Scan button: stop reading the shared `coolingDown` flag, so it never shows "Wait…" for the search.
6. Add tests in `src/lib/brandedFoods.test.ts`.
7. `npx tsc --noEmit -p . && npm test` once.
8. Build once; one Playwright session on the production build checks: typing quickly makes one part request, not one per letter; offline emulation shows rows with no 4 s wait; Scan is clickable during a search.
9. One diff-only code review (sonnet); fix what it finds, then rerun only `brandedFoods.test.ts`.

## Acceptance criteria
- Typing "chocolate" quickly requests only one brand-food part (for the pause-settled word), not one per letter.
- With the network off and the part not saved, results and the connection line appear in under 1 s, not 4 s.
- With the network on, a slow part still gives up after 4 s as today.
- While a search is waiting, the Scan button shows "Scan", not "Wait…", and works.
- A saved part shows its rows at once with no pause.
- Privacy unchanged: only the first three letters of a word are ever requested.
- tsc and tests pass.

## Tests
- Automatic: step 6. Scripted: step 8 (run by hand, not committed).
- By hand on the owner's iPhone after deploy: airplane mode search feels instant; typing feels no slower.

## Risks & open questions
- The pause adds about 0.4 s before brand foods appear for an uncached part (owner asked on the approval card).
- `navigator.onLine` can be wrong on a dead link, so the 4 s fallback stays online.
- This touches the trickiest search code; the tests are the safety net.

## Review checkpoints
- Token Steward: before start (trims applied)
- Code Reviewer: step 9
- Plain-Language Explainer: summary for owner

## In plain English
- **What you will notice:** When you search for a brand-name food, the app currently fetches a piece of its food list for every letter you type. After this change it waits about 0.4 seconds after your last letter, so typing "chocolate" quickly makes one request, not many.
- **Offline:** If the phone has no connection and that food list isn't saved on it, results and the "Brand foods need a connection" note appear within a second, not after 4 seconds.
- **Online:** A slow connection still gives up after 4 seconds, as today.
- **Scan button:** It stays "Scan" and works during a search, instead of showing "Wait…".
- **Saved lists:** Lists already on the phone show right away, with no pause.
- **Privacy:** Unchanged. Only the first three letters of a word are ever sent.

**Risks:**
- Brand foods not saved on the phone appear about 0.4 seconds later than now.
- A phone can claim to be online when the connection is dead, so the 4-second wait stays for online use.
- This touches the trickiest part of search. Automatic tests are the safety net.

**You need to decide:**
- Approve the plan. Nothing is built until you do.
- Is a pause of about 0.4 seconds after the last letter typed fine?

## Approval
- [x] Approved by owner — date: 13 Dec 2026 (pause: about 0.4 s)

## Build notes
- `brandedFoods.ts`: `brandWaitState` and `brandWaitMs` (4 s online, 0.5 s offline), plus `TYPING_PAUSE_MS` (400 ms), with tests (572 tests pass).
- `FoodSheet.tsx`, online: a brand part is fetched only once typing pauses 400 ms. Offline there is no pause.
- Deviation from the plan: offline is not "give up at once". The brand wait is 0.5 s instead, because a part saved on the phone lives in the offline cache and still answers within that time; one that isn't saved shows the connection note.
- Scan never shows "Wait…". A scan that needs Open Food Facts quietly waits out what is left of the 3 s gap. The online search button keeps its cooldown.
- Known trade-offs (code review, left as is): the online 4 s wait starts at the keystroke, so the fetch gets about 3.6 s. A saved part that takes over 0.5 s to read offline on a slow phone could show the connection note, then the rows appear.
- Browser check (production build, stand-in brand list, since brand data is only built on deploy):
  - Typing "chobani greek" fast fetched only `gre.json`, not the 6 MB `cho`.
  - Offline with a dead link: rows and the connection note in about 0.5 s (was 4 s).
  - Scan reads "Scan" and works during the online-search gap.
- Code review (sonnet): no bugs. Applied: clearer name in the fetch effect; dropped a test line that only restated a constant.
