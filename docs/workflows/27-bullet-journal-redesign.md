# Workflow 27 — Bullet-journal redesign (whole app, six parts)
Status: Live (on main; status tidied 2026-12-08 after project review) — was: Approved — built (27a–27f)
Milestone: 27 — owner-requested redesign after the PLAN.md §5 build order (milestones 1–7 are done). It changes looks only.

## Ideas considered
Ideas file: [docs/ideas/27-bullet-journal-redesign.md](../ideas/27-bullet-journal-redesign.md). Chosen: its Approach 1, "foundation first, then screens", now in six separately built, reviewed and published parts (27a to 27f). Rejected: a Settings "Journal look" switch (the `classic` branch is the safety net) and one-screen-at-a-time (shared parts would be reshaped each time).

## Goal
Give every screen and overlay the approved bullet-journal look (Direction B): cream dot-grid page, handwriting fonts, tape labels and ink drawings. Stored data, behaviour and medical wording stay the same.

## In scope
Binding owner decisions:
- Direction B, as in `docs/mockups/27-bullet-journal/` (`Journal.dc.html`, `JournalFood.dc.html`, `JournalBody.dc.html`). Screens without a mockup reuse the same shared parts.
- Food shows a flat "Eaten today" list. There are no meal groups.
- Body gets the tape measure (start to goal) and a monthly calendar that replaces the weigh-in list.
- The calorie plate fills as the day fills: veggie first, then protein, then carb. Past target, extras pile on (thresholds below).
- Hand-drawn wobble kept subtle, with colour slightly outside the lines.
- Caveat and Kalam fonts, with soft ink colour.
- The classic version is saved on branch `classic`.

**Each part is built, reviewed and goes online separately. Before each part goes online, the owner gets a quick screenshot preview (mocked iPhone) of the screens it changes.**

What each part ships:
- **27a, the shared look.** Fonts, colour tokens, dot-grid page and tape-label component. Also the circled-choice and signifier components, the wobble filter (with an off switch), and the bottom nav restyle. A plain sample page shows every part. The page background and tape labels turn on for Home, Food and Body only; other screens are unchanged.
- **27b, Home.** Home restyled to the mockup: weight-first card, shaker, glass, trend line and next-dose card as ink drawings and tape labels (`Home.tsx`, `ProteinShaker`, `WaterGlass`, `WaterTile`, `TrendChart`, `NutritionRings` if shown).
- **27c, Food and Body.** Food (`Food.tsx`) gets the flat "Eaten today" list and the calorie plate. Body (`Weight.tsx`, and `Measurements.tsx` with `BodyMap`/`BodyThumb` where shown there) gets the tape measure and the monthly calendar in place of the weigh-in list.
- **27d, Doses and Symptoms.** `Injections.tsx` with `InjectionWeekChart`; `Symptoms.tsx`, `SymptomDetail.tsx` (with `SymptomMap`, `PatternChart`).
- **27e, Profile, Settings and the rest.** `Profile.tsx`, `Settings.tsx`, `Appointments.tsx` (with `VisitCard`), `DoctorReport.tsx` (the on-screen report page only), `Backup.tsx`, and `Disclaimer.tsx` (the welcome screen).
- **27f, shared overlays.** `BottomSheet` and the sheets built on it (`FoodSheet` for Log food, the Log weight sheet, `SymptomSheet`), `MilestonePopup`, `FillPopup`, `HelpPopup` ("When to get help"), `HelpBox`, `AlertCards`, `HomeScreenTip`, plus `GearMenu`, `UndoChip`, `PhotoViewer` and `BarcodeScanner` chrome. Anything else under `src/components/` that still looks old.

Plate stages, taken from the mockup because the ideas file gives none (share of calorie target):
- Above 0%: veggie.
- 34% and up: protein.
- 67% and up: carb. A full day is one regular plate.
- Above 110%, 125%, 140% and 160%: one extra item each (for example a roll, then a cookie).

## Out of scope
- The generated PDF doctor report (idea I-136). Only the on-screen Doctor report page is restyled.
- A "Journal look" switch or Plain mode in Settings. Only the filter's off switch is built.
- Doodle empty states.
- Any change to data, Dexie schema, stored fields or medical wording. No dose advice (the app only logs doses).
- New network calls.

## Steps
Each part follows the standing review process separately: build, Code Reviewer, screenshot preview to the owner, commit and push, owner check, pull request to `main`.

**27a: the shared look**
1. Record the baseline: run all tests and note the count (441 at the time of the ideas file).
2. Add the Caveat and Kalam woff2 files (Latin subset) under `public/fonts/` or `src/assets/fonts/`, with their SIL OFL licence texts in the repo (`docs/licenses/` or beside the fonts). Add `@font-face` rules in the global CSS in `src/`.
3. Update `vite.config.ts`: add `woff2` to the service-worker precache list. Check the cache size.
4. Check the CSP in `index.html`. Fonts need `font-src 'self'` (or `default-src 'self'` must cover it). Update `src/lib/security11.test.ts` to assert it. Do not loosen it.
5. Add colour tokens (cream `#fbf8f1`, soft ink, muted `#776c5e`) and the dot-grid page background to the global CSS.
6. Add shared components in `src/components/` (names set while building): `TapeLabel`; circled-choice and signifier components; `RoughFilter`, an SVG filter for static drawings only, with one switch (a CSS class or a prop) that turns it off.
7. Restyle the bottom nav. Make range buttons at least 44 px tall.
8. Add a plain sample page (dev only, not linked in the nav) showing every part.
9. Update tests that find elements by class name. Run all tests.
10. Mocked-iPhone pass with screenshots: sample page, Home, Food, Body.

**27b: Home**
1. Restyle Home and its card components with tape labels and ink drawings. Use classes, not raw `style=""` HTML attributes.
2. Keep exact heading text and all medical wording.
3. Give the drawings (shaker, glass) text equivalents for screen readers. Mark decoration as hidden.
4. Keep animated parts (fill pop-up) out of the filter.
5. Update class-name-based tests. Run all tests.
6. Mocked-iPhone pass with screenshots.

**27c: Food and Body**
1. Food: replace the meal groups with one flat "Eaten today" list. Keep add, edit, delete and undo behaviour as it is.
2. Add a `CaloriePlate` drawing driven by existing daily totals and the stages above. Its text equivalent reads like "Plate: 62% of 2,000 kcal". With no target it shows an empty plate and a "Set a target" link.
3. Past target, extras show neutrally in ink. There is no red and no wording about overeating.
4. Body: add a `TapeMeasure` (start, current "you" marker, goal; facts only) with a text equivalent.
5. Body: replace the weigh-in list with a monthly calendar. Weigh-in days are circled; all figures, small ones too, are handwritten (owner, 2026-11-30), sized to stay readable. Tapping a day reaches the same edit and delete actions the list had.
6. Restyle Measurements to match, with no change to what it stores.
7. Update class-name-based tests and add tests for plate stages, tape-measure position and the calendar. Run all tests.
8. Mocked-iPhone pass with screenshots.

**27d: Doses and Symptoms**
1. Turn the page background and tape labels on for `Injections.tsx`, `Symptoms.tsx` and `SymptomDetail.tsx`, using the 27a parts.
2. Restyle `InjectionWeekChart` as an ink drawing with a text equivalent (for example "Dose logged Thursday"). Restyle the symptom body map and pattern chart the same way, keeping their meaning independent of colour.
3. Keep all dose and symptom wording as it is. The app only logs doses.
4. Update class-name-based tests. Mocked-iPhone screenshots of Doses, Symptoms and Symptom detail.

**27e: Profile, Settings and the rest**
1. Turn the new look on for Profile, Settings, Appointments, the Doctor report screen, Backup and the Disclaimer/welcome screen.
2. Restyle form fields, toggles and buttons with the circled-choice parts. Keep form labels, the disclaimer text, backup and password wording exactly.
3. Doctor report: restyle the on-screen page only. Do not touch PDF generation.
4. Update class-name-based tests. Mocked-iPhone screenshots of each screen, including first-run Disclaimer.

**27f: shared overlays**
1. Restyle `BottomSheet` once so Log food, Log weight and the symptom sheet inherit it. Check each sheet.
2. Restyle `MilestonePopup`, `FillPopup`, `HelpPopup` ("When to get help"), `AlertCards` and `HomeScreenTip`. Keep animations out of the wobble filter. Keep "When to get help" wording exact.
3. Sweep `src/components/` and `src/pages/` for leftover old styling. List any found in the PR.
4. Remove the dev-only sample page only if the owner asks; otherwise leave it.
5. Update tests. Run the full suite. Mocked-iPhone screenshots of each overlay open.

## Acceptance criteria
- Every screen and overlay in `src/pages` and `src/components` shows the cream dot-grid page or the shared sheet look, tape labels, and Caveat or Kalam text (Caveat for big numbers) once its part is online.
- Each part goes online on its own, after the owner has seen its screenshot preview.
- All screens work offline after one visit, with fonts loaded (woff2 is in the precache).
- Plate stages:
  - 590 of 2,366 kcal shows veggie only.
  - 1,200 of 2,400 shows veggie and protein.
  - 2,400 of 2,400 shows the full plate.
  - 4,080 of 2,400 (170%) shows the full plate plus all four extras.
- The plate, tape measure and injection-week chart each have a text equivalent. For example "Plate: 62% of 2,000 kcal".
- Food shows a flat "Eaten today" list with no meal group headings.
- Body shows the tape measure, start to goal, and a monthly calendar. The weigh-in list is gone, and weigh-ins can still be edited and deleted.
- The generated PDF doctor report is unchanged.
- Muted text meets 4.5:1 (`#776c5e` on `#fbf8f1` is 4.84:1).
- Range buttons are at least 44 px.
- The wobble filter is applied only to static drawings. It can be turned off in one place.
- No Dexie schema or stored-field change. Export and import files are unchanged.
- No medical wording changes. No "on track" or "too much" language. No dose advice.
- Fonts' OFL licences are in the repo. No new network calls.

## Tests
Automatic:
- All existing tests pass, with class-name-based tests updated rather than deleted.
- `security11.test.ts` asserts the font rule, not loosened.
- New unit tests cover plate stages (including the no-target case), tape-measure position and calendar day mapping.

By hand, on a mocked iPhone with screenshots, once per part (sent to the owner before the part goes online):
- Legibility of small handwriting.
- Dot grid faint behind text.
- Wobble stays subtle.
- Offline fonts.
- Smooth scrolling and animation with the filter on.
- A real-phone check after each part goes online.

## Risks & open questions
- CSP and `style`: React's `style` prop sets styles through the DOM, which `style-src 'self'` does not block. Raw HTML `style=""` attributes, as the mockups use, are the risk. Build with classes or React `style` props.
- SVG turbulence filters can be slow. They go on static drawings only, never the animated shaker or fill pop-up.
- Handwriting is hard to read when small. Keep key numbers large, especially in forms and the Doctor report screen.
- Circles and chart marks must not carry meaning by colour alone.
- Between parts, the app mixes old and new looks. This is accepted for staging.
- The ideas file gave no plate stages, so the mockup's are used. Say if you want them changed.
- Only Home, Food and Body have mockups. Is it fine to design the other screens from the same parts, with the screenshot preview as your check? Default: yes.
- Is `Measurements` part of Body (27c) as assumed here? Default: yes.

Earlier questions (1 to 5) are answered on the Status line.

## Review checkpoints
- Token Steward: re-checked for six parts — while building: plate stages, CSP/font check and the "animations stay out of the wobble filter" rule are followed from their one place in Acceptance/27a; the screenshot checklist lives once in Tests (each part: screenshot only the screens it changed); the 27f leftover-styling sweep is one grep for old class names, not a file read; touched test files while iterating. Kept (main session): a full test run before each part goes online, since each part ships separately.
- Code Reviewer: before commit
- Plain-Language Explainer: summary for owner

## In plain English

The whole app gets the new hand-drawn notebook look: cream paper with faint dots, handwriting-style fonts, label strips and sketched drawings. Your saved data, how the app works, and the medical wording all stay the same. It is done in six parts. First the shared look (27a), then Home (27b), Food and Body (27c), Doses and Symptoms (27d), Profile, Settings, Appointments, the Doctor report screen, Backup and the welcome screen (27e), and finally the pop-ups and sheets such as Log food, Log weight, milestones and "When to get help" (27f). Each part goes online on its own, and before that you get a quick screenshot preview to look at. Food gets one simple "Eaten today" list and a calorie plate that fills up through the day, with extra items in plain ink if you go over, never warning colours. Body gets a tape measure from start to goal and a monthly calendar in place of the weigh-in list, and you can still edit or delete any weigh-in. The PDF doctor report that you share is not changed in this work (idea I-136). The old look stays saved on a "classic" branch in case you want to go back.

## Approval
- [x] Approved by owner — date: 2026-11-30 (whole app, six parts; every figure handwritten; plate empty with "Set a target"; extras in plain ink; plain mode later; switch later as I-137)

## Build notes
### 27a (shared look)
- Fonts: @fontsource Caveat (500, 700) and Kalam (400, 700), Latin only, SIL OFL; woff2 precached; no outside requests (checked in a mocked iPhone: none).
- Tokens: paper, dot, pen (8.6:1), pencil (4.8:1), rust, ink blue, four tape colours (pen on tape 5.9–6.9:1); fonts `--font-script`, `--font-hand`.
- `.journal` page class (dot grid, handwriting), on for Home, Food and Body; other screens join in 27d–27f.
- `src/components/journal.tsx`: Tape, Circled (radio group, 44×44 targets), LogLine + signifiers, InkFilters/`wobble` with an off switch (`WOBBLE_ON`).
- Tab bar: handwritten lowercase words on paper, current one underlined; icons removed (as in the mockup); names unchanged.
- Dev-only sample at `#/settings?sample=journal`; not in the built app (checked).
- Code review fixes: Circled as a radio group with 44 px width; one dev-sample check; no sideways scroll from tilted tape.
- Tests: 443 pass (2 new: no outside font hosts in the CSP; the agreed signifiers); build passes.

### 27b (Home)
- Header: handwritten date and "Week N · dose" (weeks from the first injection, at least 1). The greeting is gone, as in the mockup.
- Weight: Tape heading (links to Body), big handwritten weight, change in rust, BMI line, circled ranges (screen readers hear "7 days" etc.), change line, chart.
- "Today's log": ink shaker (links to Food) and ink glass with the + water button and Undo; journal lines for the last injection (×), the next shot (○), calories (•) and the last symptom (−); the signifier key. The next-dose card became these two lines.
- Weigh-in card and visit card are yellow sticky notes; Quick add is four dashed handwritten links.
- Shaker and glass gain an `ink` look (pen outline, hatched fill spilling a little past the lines, gentle wobble when still). Their default look is unchanged; the fill pop-up switches in 27f.
- Mocked iPhone: header, weight, log, quick add as in the mockup; no errors.
- Code review fixes: the protein summary is read out inside the Food link; week never shows 0; the default drawings are unchanged; range choices read as "7 days" etc.; empty-state text matches "all".
- Not in 27b (from the mockup): the symptom grid on Home — the last symptom is a log line; the grid stays on Symptoms.
- Tests: 443 pass; build passes.

### 27c (Food and Body)
- Food: ink shaker for protein, a top-down calorie plate that piles on food (veg, then protein, then a carb; extras past the target, no judging words), colour-in rows for carbs, fat and fiber, ink water glass, one flat "Eaten today" list (no meal groups). No targets → "Set a target" link and plain grams.
- Body: hand-box stats, tape measure from start to goal, handwritten trend, and a month calendar in place of the weigh-in list. A day with one weigh-in opens it; a day with more than one, or with a photo, lists its weigh-ins below with "see photo". Months run from the first weigh-in to the last (or today).
- Measurements restyled with the shared parts.
- Pure helpers in `src/lib/journalFood.ts`, tested in `journal27c.test.ts`.
- Review fixes: several weigh-ins per day, month bounds, photo route, grams without targets, unique tape pattern id.

### 27d (Doses and Symptoms)
- Doses: script header with a pen doodle; "next injection" on a sticky note with the last dose and an ink body figure marking the site; "+ log injection"; dashed calendar-reminder button (wording unchanged); History as × log lines (date, site, dose).
- Symptoms: "+ log symptoms", "When to get help" in a rust hand-drawn box, the 7-day map with tape heading and hand-drawn squares (numbers and 💉 still carry the meaning), Recent as − log lines.
- Symptom detail: hand-box stats, tape sections, ink-coloured charts with handwritten labels, tips with a tape edge, entries as − log lines.
- Shared `JournalHeader` (sticky back link) and an `id` prop on `Tape`.
- Review fixes: sticky header, shared header part, Tape id, screen-reader "Severity" text instead of aria-label on a span.
- Not changed: the log sheets (27f), AlertCards (27f), all dose and symptom wording.

### 27e (Profile, Settings and the rest)
- The shared parts now draw in the journal look: Button (pen fill or ink-blue link), Card (tape title, no box), ScreenHeader (script title, sticky back link), Field and inputs (hand-drawn boxes), Banner (side rule), Segmented (circled choice).
- Inside `.journal` the older colour tokens map to the notebook colours (pencil, pen, ink blue, paper), so anything left over reads as part of the page. Shadows are off there.
- Every screen is now a journal page, the first-run welcome screen included.
- Page touches: Profile units circled, dashed secondary buttons on Backup, Settings and Appointments, rust reset buttons, report preview as a hand-drawn sheet with script section titles. PDF generation untouched. All wording unchanged.
- Review fixes: visible focus on inputs, chosen backup marked with ✓ and aria-pressed, report switches in pen.
- Overlays (sheets and pop-ups) already pick up the new colours and fonts; their own polish is 27f.

### 27f (pop-ups and sheets)
- Sheets slide up as a page of dot-grid paper with a script title and an ink-blue "Cancel".
- Pop-ups (When to get help, Take a closer look, milestone, fill, home-screen tip) are hand-drawn boxes on paper; the help box keeps its red edge.
- Choice chips (symptoms, food filters, injection sites, doses): chosen = pen border, butter fill and bold; unchosen = a soft pencil border (3:1 or better).
- Menu, undo line, barcode and food-search buttons, chart tooltips and the injection guide match.
- Removed unused old parts: the large nutrition rings and the dashboard tile.
- Review fixes: dose buttons show their pen border, chip borders meet 3:1, the last old buttons and the injection guide restyled, the chosen measurement box shows its pen border.
- Not shot: the milestone pop-up (needs a round number); it uses the same box as the others.
