# Workflow 43 — Home weight hero
Status: Live (on main; status tidied 2026-12-08 after project review) — was: Approved (2026-12-06)
Milestone: Post-plan polish, Home screen

## Ideas considered
[docs/ideas/43-home-weight-hero.md](../ideas/43-home-weight-hero.md). Chosen: approach 1 (two big numbers, one small "this week" line, whole block is one tap). Rejected: a notebook "ledger" layout (shows the start weight, which was not asked for; more work) and making the lost number bigger than current weight (owner named current weight first).

## Goal
Replace the weight chart on Home with a calm centrepiece: current weight and weight lost since start, plus a small this-week line. Tapping it opens the chart on the Body tab.

## In scope
- Home weight block (`WeightTile` in `src/pages/Home.tsx`): current weight (existing 64px script), "since start" change, and a smaller "this week" line in the hand font.
- Loss in green, gain in red. Sign and arrow carry the meaning, colour is a second cue: "−22 lb ↓", "+3 lb ↑". Screen-reader text, for example "down 22 pounds since start".
- "This week" = latest weigh-in minus the weigh-in closest to 7 days earlier, looking back from the latest weigh-in, inside a 5–9 day window. Otherwise the line is hidden. If the comparison is not exactly 7 days back, say so: "−1.4 lb since Mon".
- No start weight in Profile: hide the since-start number and show a quiet link, "Add your start weight", to Profile.
- Zero change: "same as start" / "no change this week" in pen ink, no colour, no arrow.
- No weigh-in at all: today's start → goal empty state stays as is.
- Whole block is one tap target to `#/weight`, labelled "Weight, open chart".
- Move the green (`SAGE_TEXT` #4f6b3f in `TrendChart`) into `src/index.css` as `--color-sage-text`; `TrendChart` uses the token. Red is the existing `--color-rust`.
- Remove from Home: chart, range picker and its storage key, pace/trend notes, goal text, BMI line, and their now-unused imports and state.
- Small pure helper `src/lib/weekChange.ts` with unit tests `src/lib/weekChange.test.ts`.

## Out of scope
- Any change to the Body tab, chart, BMI or pace/goal there.
- The rest of Home (today's log, dose card, etc.).
- Praise or cheering words, or any text about unintended weight loss. Colour is factual only.
- Optional ideas (weighed-"N days ago" note, crossed-out start number, 7-dot strip).
- Dose advice of any kind. The app only logs.

## Added by the owner after the first mockup (2026-12-06)
- The protein shaker and the water glass are drawn the same height on Home, with their numbers lined up.
- **Protein quick add:** a dashed "+ N g" button under the shaker, like water's "+ 8 fl oz". N is the owner's own amount, set in Settings ("Protein quick add", default 25 g, 1–100 g). One tap logs a food entry "Protein (quick add)" with N g protein and calories counted at 4 kcal per gram (no carbs or fat). Short Undo like water (D-68). Plays the shaker fill as usual.
- **Food quick add (owner's pick, style H "journal task line"):** beside the "Today's log" heading, in its open space on the right: a hand-drawn task box, "log food" underlined (owner's wording), and a rust arrow. Not floating, covers nothing. Opens the Log food sheet (`#/food?add=1&from=home`). At least 44 px tall to tap.
- Extra steps: Profile field `proteinQuickG` (optional, no schema change needed; Dexie stores it on the profile row) and its Settings control; tests for the protein entry values and the setting's limits.
- Mockups sent 2026-12-06: `home43b-sheet.png` (layout), `fab3-sheet.png` (food button, H chosen). Owner turned down floating buttons (they cover text) and styles A–G, I.
- Protein quick add counts 4 kcal per gram (owner chose this).

## Steps
1. `src/lib/weekChange.ts`: pure `weekChange(weights)` returning the kg change and the comparison date, or nothing when under two weigh-ins or none in the 5–9 day window; plus a small label helper ("since Mon" when not 7 days).
2. `src/lib/weekChange.test.ts` (covers the label helper too): exactly 7 days, 5 and 9 day edges, 4 and 10 days (hidden), closest-to-7 wins, one weigh-in, unsorted input, zero change, one month-crossing case.
3. `src/index.css`: add `--color-sage-text`. `src/components/TrendChart.tsx`: use it in place of `SAGE_TEXT`.
4. `src/pages/Home.tsx`: rebuild `WeightTile` as one link to `#/weight` (aria-label "Weight, open chart"; the "Add your start weight" link sits outside it, so links are never nested) with the numbers, signs, arrows, screen-reader text, "Add your start weight" link and empty state as above. Remove the chart, range, notes, BMI and goal code and unused imports (`lazy`, `TrendChart`, `RANGE_KEY`, `Circled`, `TrendNotes`, `body` and `range` helpers) and the `bmiNow` prop.
5. Run `npm test` and `tsc` once, after steps 1–4 are all finished.
6. Code-reviewer (sonnet) on the diff, before commit; fix what it finds.
7. After the build, one composite sheet of mocked iPhone screenshots (weight loss, weight gain, no weigh-in this week) is sent to the owner before anything goes online.

## Acceptance criteria
- Home shows no chart, range picker, BMI, pace or goal text.
- Start 210 lb, now 188 lb: "188 lb" and "−22 lb ↓" in green; screen reader reads "down 22 pounds since start".
- Now above start: "+3 lb ↑" in red.
- Weigh-ins 188.0 today and 189.4 seven days ago: "this week −1.4 lb". Nearest earlier weigh-in is 8 days back: "−1.4 lb since Mon" (weekday of that date). None 5–9 days back: no this-week line.
- Equal weights: neutral "same as start", no arrow or colour.
- No start weight: "Add your start weight" link to Profile; current weight still shown.
- Tapping the block opens `#/weight`; works by keyboard; label is "Weight, open chart".
- Metric users see kg values. Rest of Home is unchanged. Green and red text are readable on the paper background.

## Tests
- Automatic: `weekChange` unit tests; existing suite and typecheck (`npm test`, `tsc`).
- By hand (screenshots): loss, gain, and no weigh-in this week on a mocked iPhone; keyboard focus on the block.

## Risks & open questions
- Green for loss reads as "good". It is your choice; wording stays neutral. OK? (yes/no)
- The Body tab keeps BMI and pace/goal, so they are still one tap away. Fine? (yes/no)
- Start weight is not on Home, only the change since it. Fine? (yes/no)

## Review checkpoints
- Token Steward: before start — done 2026-12-06, go with trims (applied: one composite screenshot sheet, label helper in the same file and tests, single test run after steps 1–4, one month-crossing case)
- Code Reviewer: before commit
- Plain-Language Explainer: summary for owner

## In plain English
- **Home shows two big numbers:** your current weight, and your change since you started. Loss is green with a minus sign and down arrow ("−22 lb ↓"). Gain is red with a plus sign and up arrow ("+3 lb ↑").
- **A small line** shows this week's change, when there is a weigh-in about a week back.
- **Tapping the block** opens your weight chart on the Body tab.
- **Moved off Home:** the chart, range buttons, and the pace, goal and BMI (body-size ratio) notes. All still on the Body tab, one tap away.
- **Edge cases:**
  - No start weight: the change is hidden and an "Add your start weight" link appears.
  - No weigh-in this week: the weekly line is hidden.
  - No change: "same as start" in normal dark text, with no colour or arrow.
- **Stays the same:** the rest of Home and the Body tab. The app still only logs doses; it never advises on them.

**You need to decide (yes or no):**
- Is green for weight loss OK? It can read as "good", but the wording stays neutral.
- Is it fine that BMI and pace/goal appear only on the Body tab?
- Is it fine that your start weight is not shown on Home, only the change since then?

## Approval
- [x] Approved by owner — date: 2026-12-06 (after mockups; food line reads "log food")
