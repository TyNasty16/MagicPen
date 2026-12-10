# Workflow 26 — Symptom map polish
Status: Live (on main; status tidied 2026-12-08 after project review) — was: Built
Milestone: Follow-up to workflows 04c/04d (symptom map and drill-down)

## Ideas considered
See [docs/ideas/26-symptom-map-polish.md](../ideas/26-symptom-map-polish.md). Chosen, all the recommended options: I-02 option 1 (faint band plus 💉), I-03 option 1 (stronger note, no "Show anyway"), I-04 option 1 (fade the other squares, labels untouched), I-05 option 1 (a saved switch, default on), I-06 option 1 (reworded note). Existing code: `SymptomMap.tsx`, `SymptomDetail.tsx`, `InjectionWeekChart.tsx`, `lib/symptomMap.ts`.

## Goal
Five small tidy-ups on the Symptoms screen: shot days stand out on the weekly chart, the tucked-away note is easier to see, tapping a legend colour highlights that level, the numbers in the squares can be turned off, and the 3-day note reads more naturally.

## In scope
- **I-02 (drill-down, "Each injection week" chart):** a faint vertical band behind each dot, and `💉` under that dot's date label. Bands are one soft tint; no new data (each dot already sits on its shot day).
- **I-03 (map):** the tucked-away note gets a left accent bar, `text-sm` in ink colour (not muted), and moves directly under the grid, above the legend. The card stays non-tappable.
- **I-06 (map):** new wording, same place as I-03:
  - Many: `2 symptoms are tucked away because they weren't logged in the last 3 days: Fatigue, Headache.`
  - One: `1 symptom is tucked away because it wasn't logged in the last 3 days: Fatigue.`
  - Empty-state line stays: `Nothing logged in the last 3 days.`
- **I-04 (map legend):** each legend swatch becomes a 44 px button. Tapping level N fades every square not at level N to about 30% and shows `Showing severity N` with a `Clear` link beside the legend. Tapping the same swatch again, or `Clear`, resets. The selected swatch shows a ring and `aria-pressed="true"`. Row labels, numbers and row accessible names are unchanged. Screen state only; resets on leaving the page.
- **I-05 (map):** a switch `Numbers in squares` on the Symptoms map card header, saved on the phone (profile, like `showMilestones`). Default on, so nothing changes today. Off hides the digits only; the squares, colours and accessible labels stay.
- The owner's 3-day hide rule is unchanged.
- Tests, plus one mocked iPhone pass.

## Out of scope
- "Show anyway" on hidden symptoms, per-symptom "last logged" dates, alternating week shading (I-02 option 2), highlight by outline (I-04 option 2).
- Long-press to highlight, tapping a day-square (I-01), fading the row labels.
- Changing the 3-day rule or its tests.
- Doctor report changes (the numbers switch affects the map only).
- Any medical wording, dose wording or advice.

## Steps
1. `src/lib/symptomMap.ts`: add and export `hiddenNote(labels)` returning the I-06 text (one/many).
2. `src/components/SymptomMap.tsx`: move and restyle the note using `hiddenNote`; add highlight state, the 44 px legend buttons and the `Showing severity N` line with `Clear`; fade non-matching squares.
3. `src/db/db.ts`: add `showSymptomNumbers?: boolean` to the profile type (on when unset). `src/pages/Profile.tsx` line 90: add it to the fields left out of the form draft, so saving the profile form cannot overwrite it. `SymptomMap.tsx`: the header switch reads and saves it with the existing profile helper; digits hidden when off.
4. `src/components/InjectionWeekChart.tsx`: add the band behind each dot and `💉` under each date label.
5. Tests (below), typecheck, build.
6. Mocked iPhone pass (2 screenshots), then code review.

## Acceptance criteria
- Two symptoms unlogged for 3+ days: the note reads `2 symptoms are tucked away because they weren't logged in the last 3 days: Fatigue, Headache.`, sits under the grid and above the legend, in ink-coloured `text-sm` with a left bar.
- One such symptom: `1 symptom is tucked away because it wasn't logged in the last 3 days: Fatigue.`
- None hidden: no note. Nothing logged at all: `Nothing logged in the last 3 days.`
- A symptom logged 2 days ago still shows; one last logged 4 days ago is tucked away (rule unchanged).
- Tapping the level 3 swatch fades all squares not at level 3 and shows `Showing severity 3`. Tapping it again, or `Clear`, restores all squares.
- Tapping level 2 while level 3 is selected switches to level 2.
- A level with no squares: the line reads `Showing severity 4` and every square fades; `Clear` restores. (Nothing hidden or lost.)
- Highlighting never removes numbers or changes row accessible names.
- Numbers switch off: no digits in squares, colours and accessible names unchanged. On again: digits return. Choice survives a reload and saving the profile form.
- New install: numbers on.
- "Each injection week" with 4 weeks shows 4 bands and 4 `💉` marks, each under its dot's date. With 1 week: 1 band, 1 mark. With none: the empty state as today.
- No network calls; no medical wording.

## Tests
- Automatic: `hiddenNote` (one, many, label order, apostrophe text); 3-day rule unchanged (existing tests untouched); legend highlight (select, switch level, tap again clears, `Clear`, level with no squares, numbers and labels still present); numbers switch (default on, off hides digits only, saved and re-read, survives profile form save); injection chart renders one band and one `💉` per dot (0, 1, many).
- By hand: one mocked iPhone pass, 2 screenshots: (1) the map with a legend level highlighted and the tucked-away note under the grid; (2) the drill-down "Each injection week" chart with bands and `💉`.

## Risks & open questions
- Faded squares at 30% on the pale colours may look like empty ones; the selected swatch ring and the `Showing severity N` line carry the meaning, not colour alone.
- The profile gains one optional field; older backups lack it and default to on, so backup and restore keep working.
- A header switch plus tappable legend adds touch targets on a small card; all are 44 px.
- Band tint must stay readable in the existing theme; checked in the mocked pass.
- Low risk otherwise: no data, privacy or cost change.
- Owner question (I-02): is a faint band plus `💉` at each dot what you pictured? Default: yes.
- Owner question (I-05): where does the switch live, Settings or the Symptoms screen? Default: on the Symptoms map card.

## Review checkpoints
- Token Steward: done — trims applied (one pass on SymptomMap.tsx, touched tests while building, full suite once, two screenshots)
- Code Reviewer: done — 4 fixes applied
- Plain-Language Explainer: summary for owner

## In plain English

This is a set of small tidy-ups to the Symptoms screen, with no new health information collected and no change to cost or privacy. On the weekly injection chart, each shot day gets a faint shaded stripe behind it and a small syringe icon under its date, so shot days are easier to spot. The note about symptoms hidden from the map (ones you have not logged for 3 days) moves just below the grid, is easier to read, and names the hidden symptoms. Tapping a colour in the map's key fades every square except that severity level, and a "Clear" link turns it back off. A new switch on the map card turns the numbers inside the squares on or off; it is on by default, so nothing looks different until you change it, and your choice is saved on your phone. The 3-day hiding rule, the doctor report and all medical wording stay as they are.


## Approval
- [x] Approved by owner — date: 2026-11-30 (after the I-02 mockup; the numbers switch goes in Settings, not the map card)

## Build notes
- I-02: faint band behind each week's dot and 💉 under each date; every week's date shows (more than 7 weeks: every other date, always the latest).
- I-03/I-06: note under the grid with an accent bar, "2 symptoms are tucked away because they weren't logged in the last 3 days: Fatigue, Headache."
- I-04: key colours are buttons (44 px tall); other squares fade; "Showing severity 2 · Clear".
- I-05: "Numbers in squares" switch in Settings (with the line "Shows the severity number (1–5) inside each square on the Symptoms map. The colours stay either way."); stored on the profile, kept by the Profile form, checked in backups.
- Mocked iPhone: highlight, note and switch-off all as planned; no errors.
- Code review fixes: a merged comment in the profile type split back; numbers no longer flash on while the profile loads; with numbers off, the highlighted level still shows its number; more than 7 weeks shows every other date so labels never overlap.
- Added at the owner's request after build (I-134): tap a dot on "Each injection week" to read "Week of Nov 9 · 0.25 mg / Average 2 of 5 · 4 entries"; it stays until you tap away, as on the weight chart. The weight chart's tap-and-hold logic moved into a shared helper (`usePinnedDetails`) used by both charts; review found it behaviour-identical. The chart's screen-reader summary now includes each week's dose.
- Tests: 441 pass (5 new in `symptom26.test.ts`); build passes.
