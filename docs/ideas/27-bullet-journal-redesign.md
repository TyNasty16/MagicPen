# 27 — Bullet-journal redesign, stage 1 (Home, Food, Body)

## Opening ideas — 2026-11-30

**The request, restated:** Give the app the approved bullet-journal look (cream dot-grid page, handwriting fonts, tape labels, ink drawings) on Home, Food and Body first, without touching stored data, and carry the other screens over in later stages.

### Approaches (how to stage it)

1. **Foundation first, then screens (3 changes).** 27a: fonts, colour tokens, dot-grid page, tape label, hand-drawn filter, circled-choice and signifier components, plus a plain sample page. 27b: Home. 27c: Food and Body.
   - Owner sees: a small first change (the page and tape labels appear everywhere at once), then each screen flipping over.
   - Pros: shared look is reviewed once; small diffs; easy to stop and look.
   - Cons: after 27a the app looks half-changed (new page, old cards). Effort M + M + L.

2. **One screen at a time, building shared parts as needed (Home, then Food, then Body).** Each change brings the parts it needs.
   - Pros: always something finished to look at; fastest to first visible result.
   - Cons: shared parts get reshaped as the next screen arrives; Home carries the font and filter work, so it is big. Effort L + L + M.

3. **Look behind a switch in Settings ("Journal look" on/off), whole stage 1 together.**
   - Pros: classic look stays one tap away; safe if something feels wrong on the real phone.
   - Cons: two looks to test in every later stage; drawings (shaker, glass, plate) need two versions; against the owner's choice of B. Effort L+.

**Recommended: Approach 1.** The fonts, CSP, offline and accessibility risks all live in the shared layer, so prove them once before building screens. To avoid the "half-changed" look, 27a can turn on the page background and tape labels only on the three stage-1 screens.

### Ideas you may not have thought of (optional)
- A "Reduce wobble / Plain mode" switch that removes the hand-drawn filter (pairs with I-80).
- Drawn doodle empty states ("Nothing eaten yet" with an empty plate outline).
- Same ink look on the doctor-report PDF later, so printed pages match the app.
- A quick still screenshot set of every screen before and after (I-81).

### Risks
- **Fonts and CSP:** `style-src 'self'` and `img-src 'self' blob:` are set; fonts need a matching `font-src 'self'` (check the `default-src` fallback). Self-host Caveat and Kalam as woff2 (subset to Latin to keep the files small). The mockups use inline `style=""` attributes, which that CSP blocks; build with classes, not copied markup. The security test in `src/lib/security11.test.ts` should be updated, not loosened.
- **Offline:** the service-worker file list (`vite.config.ts`) does not include `woff2`, so fonts would fail offline. Add it, and check cache size.
- **Hand-drawn filter cost:** SVG turbulence filters can be slow on large or animated areas (the shaker and fill pop-up animate). Use it on static drawings, keep animated parts un-filtered, test on the real phone (I-59 list).
- **Readability:** `#776c5e` muted on `#fbf8f1` is borderline for small text (check 4.5:1); handwriting at small sizes is hard to read, so keep numbers and key facts large. The dot grid must stay faint behind text. 44 px targets: mockup range buttons are 36 px high.
- **Colour only:** BMI line and symptom squares already need words; circled/crossed signifiers help, but tape colours must not carry meaning alone.
- **Screen readers:** drawings (plate, tape measure, calendar circles) need text equivalents ("Plate: 62% of 2,000 kcal"), and decorative parts hidden from readers.
- **Tests:** component tests that find elements by old class names will break; run all 441 before and after. No Dexie or stored-field changes; the plate, shaker and calendar are views of existing data.
- **Medical wording:** none should change; tape labels must keep exact approved heading text. The tape measure and "you" marker show facts only, no "on track" language.
- **Cost/privacy:** nothing new; no network calls. Font licences (both open, SIL OFL) should be noted in the repo.

### Questions for the owner
1. **Switch back to the classic look?** Suggested: no switch; the `classic` branch is the safety net (keeps work small).
2. **Handwriting for all numbers, or only big ones?** Suggested: Caveat for big numbers, but a plain readable face for small figures in tables and the calendar.
3. **Calorie plate at the target:** what happens when no target is set? Suggested: empty plate with "Set a target" link, no guess.
4. **Over-target extras (roll, cookie):** facts only, never "too much". Suggested: show them neutrally in ink, no red, no wording about overeating.
5. **Do you want "Plain mode" (no wobble, no tape) added in stage 1 or later?** Suggested: later (I-80), but build the filter so it can be turned off.

## After the build — 2026-12-01

**What landed:** the whole app is now a journal page (27a–27f): shared look, Home, Food and Body, Doses and Symptoms, Profile and Settings, then sheets and pop-ups. No data or wording changed.

Follow-ups (take or leave; nothing is built without a new request):
1. **Hand-drawn body figure.** The figure in the injection sheet and the BodyMap are still the older flat drawing, so they stand out next to the ink figure on Doses. Redraw them in the same pen outline.
2. **Hand-drawn stamp on the milestone pop-up.** A rubber-stamp or ink-circle mark around the title would suit it. The pop-up was never shot in the build (it needs a round number), so a real look is still owed.
3. **Chart tooltips as small notes.** Tooltips match the colours now; they could be a tiny sticky note with a hand-drawn tail. Facts only.
4. **Symptom grid on Home.** The mockup had it; 27b left it out and shows only the last symptom as a log line. Add it back if Home feels thin on symptoms.
5. **Meal tags on the flat "Eaten today" list.** The meal groups are gone; a small handwritten tag (breakfast, lunch...) would keep the meal without the old headings.
6. **Real-phone look check.** Photograph every screen, sheet and pop-up on the iPhone: offline fonts, filter smoothness on animated parts, the milestone pop-up. Joins the I-59 list.

**Felt off:** the older flat figures (1) are the one visible mismatch; the milestone pop-up is the one unseen part. Wording and colour contrast looked consistent in the build notes.
