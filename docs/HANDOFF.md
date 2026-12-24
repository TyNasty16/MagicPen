# Steady — handoff

Read this first in any new session. It says what the app is, where things live, how changes are made, and what is still open. For full detail, follow the links; this file does not repeat the workflow documents.

Last updated: 2026-12-05, after change 41 (calmer weight chart) went live (PR #50, merged).

## 1. What the app is

Steady is a personal GLP-1 tracker (weekly semaglutide: Wegovy, with Ozempic also loggable). It is an installable web app (PWA).

- Live: https://tynasty16.github.io/MagicPen/ (GitHub Pages, deployed from `main` by `.github/workflows/deploy-pages.yml`).
- Repo: `TyNasty16/MagicPen`, public (made public for Pages, owner decision 2026-11-25).
- Stack: Vite, React 18, TypeScript, Tailwind v4, Dexie (IndexedDB), Recharts, vite-plugin-pwa, Vitest.
- Cost target: $0 a month. No paid services.

## 2. Product rules (never break these)

These come from `CLAUDE.md` and the owner's plan (`docs/PLAN.md`).

1. **The app logs. It never recommends.** No dose advice, no dose increases, no "best" dose. Doses are shown as logged. Dose wording comes only from cited official sources (label text).
2. **Health data stays on the device.** It leaves the phone only as:
   - an encrypted backup, made on the phone with the owner's password, sent to the owner's own Dropbox app folder (never photos, never the password);
   - files the owner chooses to share (for example the doctor report).
   The Dropbox App secret is never used.
3. **No analytics.** No third-party calls except Open Food Facts (food search) and Dropbox (sign-in and backup only).
4. **Style is clinical and calm.** Medical wording is cited. Safety wording (disclaimer, About, When to get help, alert footer, backup and password wording, report-sharing warning) does not change without the owner's say-so.
5. **Cost stays at $0.**

## 3. How to work on this repo (the required process)

Every change follows these steps, in order. Do not skip one without the owner's say-so. Agent definitions are in `.claude/agents/`.

0. **ideas** (opening pass): brainstorm options → `docs/ideas/NN-slug.md`. Words only; mockups only when the owner asks.
1. **workflow-planner**: picks a direction → `docs/workflows/NN-slug.md`, linking the ideas file.
2. **token-steward** reviews the plan; apply its trims.
3. **plain-explainer** fills the plan's "In plain English" section.
4. Send the plan to the owner. **Do not build until the owner approves**; then set `Status: Approved` and tick the approval line.
5. Build on the working branch.
6. **code-reviewer** (model: sonnet) reviews the diff before commit; fix what it finds.
7. Commit and push. **plain-explainer** writes the short completion summary for the owner.
8. **ideas** (closing pass): appends follow-ups to the ideas file and updates `docs/ideas/NOTEPAD.md` (suggested / done / skipped). The owner's pinned notepad page is then republished (see §8).
9. Ask the owner whether to go online (open a pull request to `main`). Only open the PR when asked.

Numbering: workflow and ideas files use the next number (71 is next; 70, say what you ate ("Say it" box at the top of Log food, typed or iPhone keyboard dictation, on-phone parser `src/lib/sayParser.ts` with no AI or network, check screen `SayPanel`, sentence never stored; owner decisions 24 Dec: box at top, discard sentence, keyboard mic for v1), built 24 Dec, not yet online; 69, plate guess with your own key: plan approved 18 Dec, then tabled by the owner 19 Dec before building (doesn't want an API key in the app; plan and mockups kept, CLAUDE.md unchanged); 68, same plate again (Recent plates row in Log food with Undo, Eaten today grouped under meal headings, optional meal photo on the phone only in Dexie v10 `mealPhotos`, never backed up; `plateId` on log entries, in the backup), is live (18 Dec, PR #74); 66, nutrition-label reader (Label button, Tesseract on the phone, check screen, photo discarded), is live (18 Dec, PR #73); 67, plate-guess decision: owner chose cloud with own key (needs its own plan with the rule change), step B (same plate again) planned first as 68; 65, standard portions (everyday sizes first, tidied labels, up to 5 per food; build script only), is live (16 Dec, PR #72); 64, list grows from your foods (`steadyId` on saved My Foods and log entries, in the backup), is live (14 Dec, PR #71); 63, Steady food list with IDs, is live (13 Dec, PR #70); 62, smooth chart grow while scrolling, is live (13 Dec, PR #68); 61, food-search pause, offline wait and Scan fix, is live (13 Dec, PR #69, with the chart flicker fix for 62); 60, Body weight chart grows as you scroll, is live (13 Dec, PR #67); 59, pace and goal-estimate lines off Home (Body only), is live (13 Dec, PR #66); 58, next-shot banner on Home, is live (12 Dec, PR #65); the project-manager review ran at change 60 (13 Dec) and change 70 (24 Dec, `docs/pm/2026-12-24.md`; owner approved skips and merges, iPhone session after 70, not I-221 next; next around 80); 57, next mini goal on Home and all checkpoints on Body's tape, is live (12 Dec, PR #64); 56, mini weight goals on Home, is live (12 Dec, PR #63); 55, log weight on Home, is live (PR #62); 52, 53 and 54 were tabled before building). Notepad IDs: `I-` for suggestions, `D-` for done, `S-` for skipped; the last rows are I-375, D-128 and S-68, and the notepad lists 255 open, 128 done, 68 skipped.

Mockups for the owner: static HTML in a scratchpad, rendered to PNG and sent with `SendUserFile`. Owner preference: plain language, mockups and screenshots, one question at a time with a suggested answer.

### Git and PR rules
- Work on `claude/glp1-tracker-planning-egjfyq`. Push only to this branch.
- After a PR merges, restart the branch from `main`: `git fetch origin main && git checkout -B claude/glp1-tracker-planning-egjfyq origin/main`, then push with `--force-with-lease` if needed.
- Do not create a PR unless the owner asks ("Go online"). Do not poll or sleep on PR activity; use PR subscriptions.
- After merge, check the deploy. Use `gh api "repos/TyNasty16/MagicPen/actions/workflows/deploy-pages.yml/runs?per_page=1"`.
- Commit trailers (end every commit message with these, and no model names elsewhere):
  ```
  Co-Authored-By: <model> <noreply@anthropic.com>
  Claude-Session: https://claude.ai/code/<session>
  ```
- PR bodies end with the "Generated with Claude Code" line and the session URL.
- No `gh` porcelain (`gh pr`, `gh issue`, `gh repo view`) in this environment. Use `gh api` REST. The GitHub MCP is retired for this repo.

### Commands
- `npm test` — Vitest (495 tests at change 40).
- `npx tsc --noEmit -p .` — typecheck. `npm run build` runs typecheck then the production build.
- `npx vite --port 5173` — dev server, used for mocked iPhone screenshots (Playwright, `devices['iPhone 13']`, `deviceScaleFactor` 2 for screenshots the owner will see).
- The app reads data from IndexedDB, so mocked screenshot scripts seed it with `db` from `/src/db/db.ts`.

## 4. Where things live

| Area | Files |
|---|---|
| Pages | `src/pages/`: Home, Injections (doses), Weight (weight & body), Measurements, Symptoms, SymptomDetail, Food, Profile, Settings, Backup, Appointments, DoctorReport, Disclaimer |
| Shared look | `src/components/journal.tsx` (tape, circled "?" keys, underlines, pen fills), `ui.tsx` (Button, Card, Field, Select), `BottomBar.tsx`, `BottomSheet`, `HelpBox`, `AlertCards`, `GearMenu` |
| Charts | `TrendChart.tsx` (weight), `TrendNotes.tsx`, `PatternChart`, `InjectionWeekChart`, `SymptomMap`, `BodyMap` and `bodyFigure.ts` |
| Maths and rules | `src/lib/trend.ts` (curve, straight fit, pace, goal, 4-week point), `nextDose.ts`, `targets.ts`, `nutrition.ts`, `symptomAlerts.ts`, `milestones.ts`, `range.ts` |
| Data | `src/db/db.ts` (Dexie, schema versions), `src/lib/backup/`, `src/lib/appointments.ts` |
| Drugs | `src/lib/drugs.ts` (Wegovy and Ozempic dose strengths, logging only) |
| Food | `src/lib/foodSearch.ts` (built-in USDA list incl. restaurant items), `offSearch.ts`, `offClient.ts` (Open Food Facts) |
| Dropbox | backup and restore flow in `src/lib/backup/` (workflow 10a) |
| Notes and fills | `src/lib/fillEvents.ts`, `fillPopup.ts`, `useFillAnimation.ts` (pop-ups and the water pour) |
| Navigation | `src/lib/nav.ts` (tabs, active tab, back links) |
| Styles | `src/index.css` (journal token remaps inside `.journal`), `src/lib/tapeStyle.ts` |
| Plan and history | `docs/PLAN.md` (approved plan), `docs/workflows/` (one file per change, with "In plain English" and build notes), `docs/ideas/` (ideas per change) and `NOTEPAD.md` |
| Deploy | `.github/workflows/deploy-pages.yml`, `.github/dependabot.yml` |

## 5. Current state of the app

Live features, in brief (see `docs/workflows/` for the detail of each):

- **Home:** weight chart first, with the curved trend (change 40), a quick-add line, the water glass and protein shaker, a "?" key, a ☰ menu (Doctor report, Appointments, Backup, Profile, Settings), and the bottom bar (doses · body · home · symptoms · food).
- **Doses:** log injections (Wegovy and Ozempic), body-map site picker with rotation, next-dose card (label text only), calendar reminder (no dose or medicine in it).
- **Body:** weight log, chart with ranges (7d, 30d, 90d, all), measurements, BMI colours (CDC adult categories, "not a diagnosis"), progress photos.
- **Symptoms:** quick log with severity, symptom map, detail pages, red-flag alerts always visible.
- **Food:** Open Food Facts search, My Foods, recent foods, daily totals against targets, water.
- **Profile, Settings, Backup:** profile and targets, units (lb/in default; kg/cm), fill animations toggle, encrypted Dropbox backup and restore, reset data.
- **Doctor report and appointments:** PDF report with open questions, shared only when the owner chooses.
- **Milestones:** celebrations with a rubber-stamp title.
- **Journal look:** the whole app is styled as a bullet-journal notebook (tape, pen, handwritten labels).

Weight chart (change 40, live; calmer styling in change 41: curve leads, dots and lines quieter, no "you" label): a smooth curve through the weigh-ins, stems to the curve, a lost patch (sage) or a grey "+" label above the chart, day columns along the top, a dotted guess from the curve's end, and a faint band only under 3 weeks of data.

## 6. Decisions the owner has made (do not revisit without asking)

- Weekly injections only; Wegovy is the main medicine, Ozempic is loggable.
- The app never recommends doses or increases; there is no escalation planning.
- No analytics. Data stays on the device except the backup and files the owner shares.
- No 7-day moving average on the weight chart. The owner dropped it (notepad S-38). The curve is a time-weighted fit, not a rolling average.
- The forecast reach follows the chart range: 7 days ahead on 7d; 4 weeks on 30d, 90d and all (capped so the chart stays readable; D-83).
- The chart starts at the first weigh-in in range, and the scale fits the weigh-ins (D-84).
- The trend and guess work from the weigh-ins already logged, with no waiting period (D-82). A very steep early pace shows no dated numbers and no dotted guess.
- Journal style and pen charts; "?" key holds the wording, so the screens stay short.
- Dates for the goal are shown as months with a range, never a single day, and beyond 3 years a plain line.
- Mockups are approved before building; nothing is built before the owner approves the plan.

## 7. Gotchas we hit (avoid repeating)

- **Auto-mode classifier** blocked code edits made before approval, even for a "preview". Use HTML mockups until the plan is approved.
- **CSP** forbids `data:` images. Use inline SVG for small graphics.
- **Signed shifts in index maths** (`>>`) gave negative indexes; use `>>>`.
- **Mockup pages rendering blank** happened when a variable was named `top` (it shadows `window.top`). Use other names.
- **SVG pattern ids with spaces** rendered black. Keep ids plain.
- **Hooks after an early return** (Food.tsx) broke rendering; use a ref or move the return.
- **Recharts ErrorBar and array ranges:** the patch and bands use `[low, high]` arrays in Area data. Keys in mapped dots must be unique (use the index, not the time, when two rows share a time).
- **Time zones:** day keys come from `fromDayKey`/`dayKey` in `src/lib/dates.ts`. Step days by calendar date (`setDate`), not by 24-hour multiples, or daylight saving moves columns by an hour.
- **Screenshot seeding:** a mocked screenshot run writes to IndexedDB, so clear the tables it uses before seeding each new scenario.
- **Mocked screenshot scripts** live in the session scratchpad, not the repo. Recreate them from this file's description if needed (Playwright, iPhone 13 emulation, the Weight page, the range button, `figure` element).
- **Code review** catches real bugs most times (time-zone rounding, steep pace, NaN on long gaps). Do not skip it.
- **The site cannot be fetched from some sessions** (egress proxy). Check the workflow run instead.

## 8. Owner-facing outputs and the pinned notepad

- The pinned notepad page is an artifact: https://claude.ai/artifact/X4yUw8t1ytboZTBGGV3MUL. Publish with its URL from a new session. Its source file is a local HTML page (rebuild it from `docs/ideas/NOTEPAD.md` if the scratchpad is gone). Rows are `["I-xx", title, source, note]` and `["D-xx", …]`; the footer reads "Last updated … (…)".
- Send plans, mockups and summaries to the owner with `SendUserFile`. Keep them short; render images inline.

## 9. Open items

### Change 41 (calmer weight chart)
- Live (PR #50, merged 2026-12-05; deploy succeeded). Closing pass and notepad page done.
- Owner wants to keep focusing on the graph. Follow-ups: I-199 (stronger BMI colours if faint on the phone), I-200 (stronger latest dot), I-124 (pinned-dot size jump).

### Change 42 (restaurant foods)
- About 420 USDA SR Legacy 2018 fast-food and restaurant items added to the built-in list as a separate `restaurant` list in `public/data/usda-foods.json` (`scripts/build-usda-foods.py --restaurants <dir>`), shown with the note "USDA 2018 — menus change". Live (PR #51, merged 2026-12-05; deploy succeeded).
- The owner looked at Food Info (food-info.org) first: its API is server-only (CORS off), needs a key and sits behind a Cloudflare bot check. Not used. The environment allows food-info.org and api.food-info.org since 2026-12-05.

### Change 43 (Home weight hero)
- Home: big current weight; change since start in green (`--color-sage-text`, loss) or rust (gain) with sign and arrow; a "this week" line (`src/lib/weekChange.ts`: weigh-in closest to 7 days back within 5–9 days, else hidden; "since Mon" when not 7). The block links to `#/weight`. The chart, range, BMI and goal notes are off Home (still on Body).
- Shaker and glass are both 128 px tall (`src/lib/homeTiles.ts`). "+ N g" protein quick add under the shaker (`src/lib/proteinQuick.ts`; `profile.proteinQuickG`, 1–100 g, default 25; 4 kcal/g; Undo). Settings → "Protein quick add".
- "log food" task line beside the Today's log heading opens `#/food?add=1&from=home`. Live (PR #52, merged 2026-12-06; deploy succeeded).

### Change 44 (USDA brand foods)
- 436,297 USDA Branded foods (release 2026-10-29). `scripts/build-usda-branded.py <zip> <out> <release>` (checks: `scripts/test_build_usda_branded.py`) writes `data/branded/manifest.json` and `data/branded/<release>/<3 letters>.json` (split `-1`, `-2`…) plus `upc/<3 digits>.json`. Row: name, brand, kcal, protein, carbs, fat, fiber (per 100 g/ml), barcode, serving label, amount, unit.
- Built in `deploy-pages.yml` after `npm run build` (download cached by `USDA_BRANDED_RELEASE`; change that one line for a new USDA release). Never in git, never precached; `vite.config.ts` runtime rules: pieces CacheFirst, manifest NetworkFirst.
- `src/lib/brandedFoods.ts`: smallest piece among typed 3+ letter words; barcode lookups try USDA first (`lookupBranded`), then Open Food Facts. Owner chose: pieces as you search with one plain privacy line (`BRANDED_PRIVACY`), no release-date label, ship whole.
- Measured: 385 MB raw / 105 MB gzipped, 6,389 files, biggest piece "che" 6.4 MB; build 95 s. Live (PR #53, merged 2026-12-06; the first publish took about 3 minutes, 1m41s of it building the pieces).

### Change 45 (minimatch alert)
- Lockfile only: minimatch 11.0.9 → 11.0.10 (build tool, under workbox-build > glob; see workflow 19's override). Dependabot's own PR #54 made the same bump and merged just before PR #55; alert #3 is fixed. Live 2026-12-06.

### Change 46 (Log food tidy)
- `src/lib/foodResults.ts`: `mergeResults` (Yours, Brand, Generic, Restaurant; caps 5/10/10/5; saved names hide same-name rows below), `searchMine` (name only), `SOURCE_TAG`. `recentFoods` keeps saved foods, marked `mine`.
- `FoodSheet.tsx`: search plus compact Scan row; Recent below (hidden while typing); results shown only once every source answers (brand foods up to `BRAND_WAIT_MS` 4 s, per set of letters); loaded pieces kept in state. One-line `BRANDED_PRIVACY_SHORT` with More → `#/settings`; full `FOOD_DATA_NOTE` in a Settings "Food data" card. Fiber in a 3-column number grid. Live (PR #56, merged 2026-12-06).

### Change 47 (Food log note)
- `Food.tsx` `LogNote`: "+ log food" as a taped butter sticky note at the right of the protein shaker row (row wraps on narrow phones), or under the date when there are no targets. The bottom "+ log food" stays beside "my foods" (owner). Live (PR #57, merged 2026-12-06).

### Change 48 (7-day end numbers)
- `src/lib/weekLabels.ts`: `endIndexes` (first and last weigh-in; only the last when under 3 days apart) and `placeLabels` (six spots around the dot, most clearance from everything drawn and the plot edges, above wins a tie). `TrendChart.tsx` draws them in a `WeekNumbers` Recharts `Customized` layer on the 7-day view only; `ValueDot` no longer writes weights. Live (PR #58, merged 2026-12-06).

### Change 49 (Home weight lost ring)
- `Home.tsx` `WeightTile`: the weight (60 px) and `SinceStartCircle` (since-start change in a tilted CSS-oval ring, colour by direction) share one wrapping row; the ring drops below on narrow phones. `ChangeLine` now only draws the small "this week" line. Live (PR #59, merged 2026-12-06).

### Change 50 (project manager agent)
- `.claude/agents/project-manager.md` (Haiku; Sonnet only if reports show weak bundling): reads NOTEPAD once, greps workflow `Status:` lines, 3 self-questioning rounds, writes `docs/pm/YYYY-MM-DD.md` only. Runs on request; offer one about every 10 changes (last run: change 70). "Stuck" = Draft over 7 days, or Built/Approved with no Done row. Its first report (`docs/pm/2026-12-08.md`) found 52 old workflow Status lines never set to Live; the owner approved a tidy-up (all now Live except 06, paused). Owner approved its 10 proposals on 8 Dec (2 skips, 2 marked done, 6 merges, I-14/I-15 unblocked, I-221 warn-only over I-101, Top 5 as the work queue).
- **Work queue (owner, 8 Dec):** 1) I-143 real-iPhone check (owner); 2) I-54 + I-66 + I-122 backup visibility; 3) I-129 + I-130 + I-192 dates on dose labels; 4) I-213 + I-217 + I-218 food-data saving; 5) I-01 tap a symptom day square. Each still goes through steps 0–9 when the owner asks. Main session turns proposals into question cards and applies only approved ones (then republishes the notepad page).

### Change 51 (frame guard; Cloudflare compared)
- Owner compared Cloudflare Pages with GitHub Pages (`docs/ideas/51-cloudflare-compare.md`) and chose to stay. `src/lib/frameGuard.ts` + `main.tsx`: when Steady is inside another site's frame it shows only a note and a link (covers frame-ancestors, which a meta CSP can't). Startup imports must stay side-effect free. Live (PR #60, 10 Dec).

### Known layout limits on the weight chart
- On 90 days, a dose label leaves few column dates on the right.
- A two-week flat spell shows as a shelf, not a dead-flat line (medium bend, by design).
- Helpers `horizonFor` and `rangeChange` are now used only by tests; they can be removed in a tidy-up.

### Open requests and ideas (summary; full list in `docs/ideas/NOTEPAD.md`)
- I-184: work out the goal date from the trend's value today, not from the last weigh-in. Known from review: an old last weigh-in makes the goal date slightly optimistic.
- I-189: a slight pen wobble on the dotted guess (optional; off with Plain mode, I-135).
- I-190: tap the "lost" patch to see the two trend values it measures (optional).
- I-191: a small "curve based on N weigh-ins" note when the chart has under 5 points.
- I-154, I-155, I-156: ideas-file extras that were explicitly left out of change 30.

There are about 140 open items. Ask the owner which to take next; do not start from the notepad without a request.

## 10. Starting a new session

1. Read this file, then `CLAUDE.md`, then `docs/PLAN.md` only if the scope is unclear.
2. Check the branch: `git status -sb`, then `git fetch origin main`. If the working branch has merged, restart it from `origin/main` (§3).
3. Ask the owner what they want. For any change, start at step 0 of the process (§3). Do not build from the notepad without a request.
4. Run `npm test` and `npx tsc --noEmit -p .` before touching code, so you know the baseline.
5. Check the last deploy after any merge.

## Change 52 — plate photo dish guesser (tabled 2026-12-10)
- Owner asked for protein from a plate photo; chose an on-phone dish guesser ($0, photo stays on the phone). Plan approved, then tabled at the licence check: the model is MIT, but Food-101's photos allow only scientific fair use. Nothing built. Revisit options: I-254 (photo with the meal), I-255 (label reader), I-256 (this plan), I-258 (App Store). huggingface.co and data.vision.ee.ethz.ch were added to the environment's allowed hosts for the check.

## Change 53 — own food photo inventory (tabled 2026-12-10)
- Owner asked about a running list of foods and photos that the app learns from. Opening ideas only (`docs/ideas/53-own-food-photo-inventory.md`); owner tabled it at the direction card. Rows I-259 to I-262.

## Change 54 — food by symptom (tabled 2026-12-10)
- Owner asked for food recommendations based on symptoms. Opening ideas only (`docs/ideas/54-food-by-symptom.md`): app-made advice conflicts with logs-only; Wegovy nausea already shows a sourced eating tip (`src/lib/sideEffectText.ts`). Owner tabled it at the direction card. Rows I-263 to I-267.

## Change 55 — log weight from Home (live via PR #62, 12 Dec)
- Committed b23625b. Taped "+ log weight" note beside the Home weight opens the weigh-in sheet over Home; after a weigh-in today it becomes "weighed today ✓ · edit". Workflow `docs/workflows/55-log-weight-on-home.md`, ideas `docs/ideas/55-log-weight-on-home.md`. Rows D-108, D-109 done; new I-272 to I-274. Not yet online (no PR to main).
