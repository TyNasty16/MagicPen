# Workflow 28 — Body figure in pen-outline style
Status: Live (on main; status tidied 2026-12-08 after project review) — was: Approved (owner, 2026-12-02: "start I-138")
Milestone: Post-plan tweak (I-138), follow-up to workflow 27 (bullet-journal redesign) and the injection-site sheet

## Ideas considered
See [docs/ideas/28-body-figure-ink.md](../ideas/28-body-figure-ink.md). Chosen: approach 1, restyle only, with the optional light navel and spine marks from approach 3. Rejected: redrawing the outline (approach 2), which would put site positions at risk. Existing code: `src/components/BodyMap.tsx`, `src/components/journal.tsx` (wobble filter).

## Goal
Make the body figure on the Log injection sheet (and the BodyMap wherever it appears) look like the rest of the journal: pen outline, paper fill, colour slightly off the lines. Looks only.

## In scope
- Outline in pen colour (about 1.6 px) with the existing wobble filter; paper-tone fill drawn as a slightly offset copy.
- Zone states restyled in ink but keeping non-colour differences: recent = hatch lines, rested = light wash, suggested = dashed ring, chosen = thicker double ring.
- The navel mark (front) and spine and shoulder-blade lines (back) already exist; they are redrawn in light pencil.
- Legend swatches updated to match the new look.
- Update any tests that look for the old classes.
- One mocked iPhone pass (two screenshots).

## Out of scope
- New outline path, extra sketch strokes, handwritten captions, last-used dates beside zones (all ideas-file extras).
- Changing `BODY_PATH`, `ZONES` geometry, the 44 px tap areas, injection sites or rotation logic.
- Any wording change, "best site" advice or dose wording.

## Steps
1. `src/components/BodyMap.tsx`, one edit pass: outline and fill (pen stroke, wobble filter, offset paper-tone copy; filter on outlines only, never on tap areas), zone states (hatch, wash, dashed ring, double ring), the legend swatches, and the existing navel and spine marks in pencil.
2. `src/components/bodyFigure.ts`: touch only if the shared outline needs a style hook.
3. Run BodyMap and injection-sheet tests while building; full typecheck, tests and build once at the end.
4. Two mocked iPhone screenshots of the Log injection sheet: front and back, each showing a suggested and a chosen site (this also covers the thumbnail).
5. Code review of the diff only, one pass. No need to re-read `docs/PLAN.md`.

## Acceptance criteria
- Figure shows a pen outline with slight wobble and paper fill on the injection sheet, front and back.
- Recent, rested, suggested and chosen sites are each distinguishable without colour (hatch, wash, dashed ring, double ring) and still match the text grid below.
- Tapping each zone selects the same site as before; tap areas are still 44 px.
- `BODY_PATH` and `ZONES` are unchanged in the diff.
- Site names, legend and sheet wording are unchanged.
- No network calls; no new fonts.

## Tests
- Automatic: existing BodyMap and injection-sheet tests pass (updated only where they relied on old classes); a check that each zone still selects its site.
- By hand: two mocked iPhone screenshots (front and back, suggested and chosen together) checked for readable states and zones sitting on the abdomen, thigh and upper arm.

## Risks & open questions
- Wobble could make a zone look shifted; it is applied to outlines only, and the screenshots check it.
- Hatch plus wash must stay readable with larger text; checked in the same screenshot pass.
- Low risk otherwise: no data, privacy or cost change.

## Review checkpoints
- Token Steward: before start
- Code Reviewer: before commit
- Plain-Language Explainer: summary for owner

## In plain English

The body drawing on the Log injection screen will look like the hand-drawn pen pages of the rest of the journal, with a pen-style outline, a paper-coloured fill, and a slight wobble. Each injection spot keeps its place, its tap target, its name and all the wording on the screen. The spot states are told apart by pattern, not just colour: recent spots get hatching (close parallel pen lines), rested spots get a light wash, suggested spots get a dashed ring, and the chosen spot gets a thicker double ring. The small key beside the drawing is redrawn to match these patterns. The small navel mark on the front and the spine lines on the back, which are already there, are redrawn in light pencil.

## Approval
- [x] Approved by owner — date: 2026-12-02

## Build notes
- `BodyMap.tsx` only: pen outline under the wobble filter with a skin-tone copy a little off the lines; navel and spine marks in pencil; used recently = rust hatching, rested = sage wash, suggested = dashed ink-blue ring, chosen = rust fill with an outer ring; legend redrawn to match.
- `BODY_PATH`, `ZONES`, tap areas and wording unchanged. Pattern id from `useId`.
- Review: no bugs; renamed the pattern id variable so it no longer shadows the grid's loop variable.
