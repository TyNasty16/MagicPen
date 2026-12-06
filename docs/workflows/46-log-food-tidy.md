# Workflow 46 — Log food sheet tidy
Status: Approved (2026-12-06)
Milestone: Post-plan polish, Food search (follows workflow 44, USDA branded foods)

## Ideas considered
[docs/ideas/46-log-food-tidy.md](../ideas/46-log-food-tidy.md). Mockups: [`46-A-search-first.png`](../ideas/mockups/46-A-search-first.png), [`46-typing-order.png`](../ideas/mockups/46-typing-order.png), [`46-today.png`](../ideas/mockups/46-today.png). Chosen (owner, 2026-12-06): layout A (search first, Recent below), My Foods searchable and loggable in the sheet, order My Foods, Brand, Generic, Restaurant. Rejected: tabs (B), Recent chips (C), no Recent (D), source chips.

## Goal
Make the Log food sheet calmer: search and a small Scan button at the top, one Recent list below, and one clear result order with source tags. Saved My Foods become searchable and loggable here.

## In scope
- Top row: search box with a compact Scan button beside it. Remove the "Search foods" visible label (keep an accessible name).
- One Recent list under it (last 60 days, up to 5, saved My Foods mixed in and tagged Yours), hidden while typing.
- Search order: My Foods, USDA Branded, USDA generic, restaurant. Tags: Yours / Brand / Generic / Restaurant. Open Food Facts unchanged behind "Search online".
- Tidy-ups: privacy line on the sheet cut to one sentence with a "More" link; rename "Built-in results"; no inner scroll box (results flow in the sheet); Fiber in the number grid.
- Full privacy and credit text moves to a "Food data" note in Settings (`src/pages/Settings.tsx`, beside the existing data paragraph). It still says what reaches our own site (typed letters, barcode digits), plus the Open Food Facts and USDA credits.

## Out of scope
- Source chips, tabs, Recent chips, a Hide button for Recent, collapsing search after a pick.
- Changing food data, Open Food Facts behaviour or the barcode order (USDA first, then Open Food Facts).
- Any "suggested" or "healthy" labels. The app only logs; no dose advice.

## Steps
1. `src/lib/foodSearch.ts`: add a pure function that merges My Foods, branded, generic and restaurant rows into the tagged order (dedupe, caps), and builds the Recent list with My Foods mixed in. Reuse the existing Recent query (60 days, 5 items). Add tests in `src/lib/foodSearch.test.ts`.
2. `src/components/FoodSheet.tsx`: new top row (search plus compact Scan); one Recent list shown only when the box is empty; results from the merge function; tags; relabel the results list; drop the inner scroll box; Fiber into the grid. Late brand rows (owner, 2026-12-06): show no results until every source has answered; a single "Searching…" line meanwhile. If brand foods fail or take over about 4 seconds (offline, slow signal), show the rest with "Brand foods need a connection".
3. `src/lib/brandedFoods.ts`: shorten `BRANDED_PRIVACY` to a one-sentence sheet line; keep the full text as a second constant for Settings.
4. `src/pages/Settings.tsx`: add the "Food data" note with the full text; the sheet's "More" link goes to Settings.
5. Run `npm test` and `tsc` once, after the last edit (again only if review changes code). Screenshots for the owner: empty box and typing.
6. Code-reviewer on the diff before commit; fix what it finds.

## Acceptance criteria
- With the box empty, Recent shows up to 5 items, including a saved My Food tagged "Yours"; typing hides it.
- Typing a word that matches a My Food, a brand food and a generic food lists them in that order, tagged Yours, Brand, Generic.
- Tapping a My Foods row fills the form like any other result.
- The sheet has no "Search foods" label and no "Built-in results" wording; there is no inner scroll box; Fiber sits in the number grid.
- The sheet shows one privacy sentence with "More"; Settings holds the full text, which still says typed letters and barcode digits reach our own site (hosted by GitHub).
- "Search online" and the Open Food Facts notice and wait behave as before. No new third party; offline search still works for My Foods and generic.

## Tests
- Automatic: ordering, tagging, dedupe and caps in the merge function; Recent with My Foods mixed in; existing suite and typecheck, run once.
- By hand: two screenshots for the owner (empty, typing); a quick look in airplane mode.

## Risks & open questions
- **Brand rows arrive late.** Decided (owner, 2026-12-06): hold all results until every source has answered, with one "Searching…" line; after about 4 seconds or a failed fetch, show the rest with "Brand foods need a connection". First searches of new letters on a slow signal will feel slower; repeat searches are instant (pieces are kept).
- Result caps: decided (owner, 2026-12-06): 5 Yours, 10 Brand, 10 Generic, 5 Restaurant.
- Saved My Foods matched by name only: decided (owner, 2026-12-06).
- "More" link: decided (owner, 2026-12-06): opens Settings, "Food data" note.

## Review checkpoints
- Token Steward: done 2026-12-06, go with trims (steps merged, no touch guard, no component test, two screenshots, reuse Recent query, More links to Settings, one test run)
- Code Reviewer: before commit
- Plain-Language Explainer: summary for owner

## In plain English

**What changes on screen**
- The search box sits at the top, with a small Scan button beside it. The "Search foods" label goes.
- A short Recent list (up to 5 foods from the last 60 days, including your saved My Foods) sits under the search box. It hides while you type.
- Results come in this order: My Foods, brand foods, generic foods, restaurant foods. Each row is tagged Yours, Brand, Generic, or Restaurant.
- Your saved My Foods can now be searched and logged from this screen.
- The privacy note on the sheet shrinks to one sentence with a "More" link. The full text moves to Settings under "Food data".
- Fiber moves into the number grid. Results no longer sit in their own scroll box.

**What stays the same**
- Still $0 a month.
- No new outside services. "Search online" still uses Open Food Facts, the existing online food database.
- The app still only logs. No dose advice, no "healthy" labels.

**You need to decide**
- Brand results arrive late. Default: show a "Searching brand foods…" line in place until they load. If offline, it says "Brand foods need a connection." Is this fine? (yes/no)
- Result limits. Default: 5 Yours, 10 Brand, 10 Generic, 5 Restaurant. Is this fine? (yes/no)
- My Foods are matched by name only, not brand text. Default: name only. Acceptable? (yes/no)
- "More" link. Default: opens Settings. Or a small pop-up on the sheet? (Settings/pop-up)

## Approval
- [x] Approved by owner — date: 2026-12-06. Answers: layout A; My Foods searchable, name only; order Yours, Brand, Generic, Restaurant; no results until every source answers (about 4 s limit, then "Brand foods need a connection"); caps 5/10/10/5; "More" opens Settings; tidy-ups: privacy line, labels and scroll areas, Fiber in the grid.
