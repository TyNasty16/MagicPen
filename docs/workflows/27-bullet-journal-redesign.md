# Workflow 27 — Bullet-journal redesign, stage 1 (Home, Food, Body)
Status: Draft — owner answers 2026-11-30: (1) no classic/journal switch yet, added to the notepad as I-137; (2) every figure handwritten, including small ones (dates, calendar weights, units), at a size that stays readable; (3) empty plate with "Set a target" link: yes; (4) over-target extras in plain ink, no judging words: yes; (5) plain mode later (I-135); keep the wobble easy to switch off.
Milestone: 27 — owner-requested redesign after the PLAN.md §5 build order (milestones 1–7 are done). It changes looks only.

## Ideas considered
Ideas file: [docs/ideas/27-bullet-journal-redesign.md](../ideas/27-bullet-journal-redesign.md). Chosen: its Approach 1, "foundation first, then screens", in three separately built, reviewed and published parts (27a, 27b, 27c). Rejected: a Settings "Journal look" switch (the `classic` branch is the safety net) and one-screen-at-a-time (shared parts would be reshaped each time).

## Goal
Give Home, Food and Body the approved bullet-journal look (Direction B): cream dot-grid page, handwriting fonts, tape labels and ink drawings. Stored data, behaviour and medical wording stay the same.

## In scope
Binding owner decisions:
- Direction B, as in `docs/mockups/27-bullet-journal/` (`Journal.dc.html`, `JournalFood.dc.html`, `JournalBody.dc.html`).
- Food shows a flat "Eaten today" list. There are no meal groups.
- Body gets the tape measure (start to goal) and a monthly calendar that replaces the weigh-in list.
- The calorie plate fills as the day fills: veggie first, then protein, then carb. Past target, extras pile on (thresholds below).
- Hand-drawn wobble kept subtle, with colour slightly outside the lines.
- Caveat and Kalam fonts, with soft ink colour.
- The classic version is saved on branch `classic`.

What each part ships:
- **27a, the shared look.** Fonts, colour tokens, dot-grid page and tape-label component. Also the circled-choice and signifier components, the wobble filter (with an off switch), and the bottom nav restyle. The page background and tape labels turn on for Home, Food and Body only. A plain sample page shows every part. Other screens are unchanged.
- **27b, Home.** Home restyled to the mockup. This covers the weight-first card, shaker, glass, trend line and next-dose card as ink drawings and tape labels.
- **27c, Food and Body.** Food gets the flat "Eaten today" list and the calorie plate. Body gets the tape measure and the monthly calendar in place of the weigh-in list.

Plate stages, taken from the mockup because the ideas file gives none (share of calorie target):
- Above 0%: veggie.
- 34% and up: protein.
- 67% and up: carb. A full day is one regular plate.
- Above 110%, 125%, 140% and 160%: one extra item each (for example a roll, then a cookie).

## Out of scope
- Other screens (Settings, Report, Symptoms, Appointments and so on). They get a later stage.
- A "Journal look" switch or Plain mode in Settings. Only the filter's off switch is built.
- Doctor-report PDF styling and doodle empty states.
- Any change to data, Dexie schema, stored fields or medical wording. No dose advice (the app only logs doses).
- New network calls.

## Steps
Each part follows the standing review process separately: build, Code Reviewer, commit and push, owner check, pull request to `main`.

**27a: the shared look**
1. Record the baseline: run all tests and note the count (441 at the time of the ideas file).
2. Add the Caveat and Kalam woff2 files (Latin subset) under `public/fonts/` or `src/assets/fonts/`, with their SIL OFL licence texts in the repo (`docs/licenses/` or beside the fonts). Add `@font-face` rules in the global CSS in `src/`.
3. Update `vite.config.ts`: add `woff2` to the service-worker precache list. Check the cache size.
4. Check the CSP in `index.html`. Fonts need `font-src 'self'` (or `default-src 'self'` must cover it). Update `src/lib/security11.test.ts` to assert it. Do not loosen it.
5. Add colour tokens (cream `#fbf8f1`, soft ink, muted `#776c5e`) and the dot-grid page background to the global CSS.
6. Add shared components in `src/components/` (names set while building):
   - `TapeLabel`.
   - Circled-choice and signifier components.
   - `RoughFilter`, an SVG filter for static drawings only. It has one switch (a CSS class or a prop) that turns it off.
7. Restyle the bottom nav. Make range buttons at least 44 px tall.
8. Add a plain sample page (dev only, not linked in the nav) showing every part.
9. Update tests that find elements by class name. Run all tests.
10. Mocked-iPhone pass with screenshots: sample page, Home, Food, Body.

**27b: Home**
1. Restyle Home (`src/` Home screen and its card components) with tape labels and ink drawings. Use classes, not raw `style=""` HTML attributes.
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
6. Update class-name-based tests and add tests for plate stages, tape-measure position and the calendar. Run all tests.
7. Mocked-iPhone pass with screenshots.

## Acceptance criteria
- Home, Food and Body show the cream dot-grid page, tape labels, and Caveat or Kalam text (Caveat for big numbers).
- All three work offline after one visit, with fonts loaded (woff2 is in the precache).
- Plate stages:
  - 590 of 2,366 kcal shows veggie only.
  - 1,200 of 2,400 shows veggie and protein.
  - 2,400 of 2,400 shows the full plate.
  - 4,080 of 2,400 (170%) shows the full plate plus all four extras.
- The plate and tape measure each have a text equivalent. For example "Plate: 62% of 2,000 kcal".
- Food shows a flat "Eaten today" list with no meal group headings.
- Body shows the tape measure, start to goal, and a monthly calendar. The weigh-in list is gone, and weigh-ins can still be edited and deleted.
- Muted text meets 4.5:1 (`#776c5e` on `#fbf8f1` is 4.84:1).
- Range buttons are at least 44 px.
- The wobble filter is applied only to static drawings. It can be turned off in one place.
- No Dexie schema or stored-field change. Export and import files are unchanged.
- No medical wording changes. No "on track" or "too much" language.
- Fonts' OFL licences are in the repo. No new network calls.

## Tests
Automatic:
- All existing tests pass, with class-name-based tests updated rather than deleted.
- `security11.test.ts` asserts the font rule, not loosened.
- New unit tests cover plate stages (including the no-target case), tape-measure position and calendar day mapping.

By hand, on a mocked iPhone with screenshots, once per part:
- Legibility of small handwriting.
- Dot grid faint behind text.
- Wobble stays subtle.
- Offline fonts.
- Smooth scrolling and animation with the filter on.
- A real-phone check after each part goes online.

## Risks & open questions
- CSP and `style`: React's `style` prop sets styles through the DOM, which `style-src 'self'` does not block. The app already uses `style` props. The ideas file's inline-style risk therefore applies only to raw HTML `style=""` attributes, such as the mockups use. Build with classes or React `style` props, not copied markup.
- SVG turbulence filters can be slow. They go on static drawings only, never the animated shaker or fill pop-up.
- Handwriting is hard to read when small. Keep key numbers large.
- The plate and calendar circles must not carry meaning by colour alone.
- Part 27a leaves other screens in the old look for a while. This is accepted for staging.
- The ideas file gave no plate stages, so the mockup's are used above. Say if you want them changed.

Questions for the owner (the defaults apply if you say nothing):
1. Switch back to the classic look? Default: no. The `classic` branch is the safety net.
2. Handwriting for all numbers? Default: Caveat for big numbers, a plain readable face for small figures in tables and the calendar.
3. Plate with no target set? Default: empty plate with a "Set a target" link.
4. Over-target extras? Default: shown neutrally in ink, no red, no wording about overeating.
5. Plain mode (no wobble, no tape) in stage 1? Default: later. The filter is built so it can be turned off.

## Review checkpoints
- Token Steward: done — trims to follow while building: screenshot only the screens each part changes (27b Home, 27c Food and Body); run only touched test files while iterating and the full suite once per part; the plate stages, CSP/font check and plate/calendar tests are stated once (Acceptance) and not repeated; read only Approach 1 of the ideas file.
- Code Reviewer: before commit
- Plain-Language Explainer: summary for owner

## In plain English

The Home, Food and Body screens will get a hand-drawn notebook look, with a cream paper background, faint dots, handwriting-style fonts, label strips and sketched drawings. Your saved data, how the app works, and the medical wording all stay the same. On the Food screen, the separate meal groups become one simple "Eaten today" list. A calorie plate fills up as the day goes on, first with vegetables, then protein, then carbs, and extra items appear only if you go over your target, shown in plain ink rather than warning colours. The Body screen gets a tape measure showing where you started, where you are now, and your goal. A monthly calendar replaces the weigh-in list, and you can still edit or delete any weigh-in. The work is built in three parts, and you check each one before the next begins. The old look stays saved on a separate "classic" branch in case you want to go back, and the other screens keep their current look for now.

## Approval
- [ ] Approved by owner — date:
