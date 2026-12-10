# Workflow 33 — Pen-style pop-ups
Status: Live (on main; status tidied 2026-12-08 after project review) — was: Approved (owner, 2026-12-02: "Fix the water pouring into the glass")
Milestone: Post-plan polish, look only (follows workflow 31)

## Ideas considered
See [docs/ideas/33-pen-fill-popups.md](../ideas/33-pen-fill-popups.md). Approach A is taken: pass `ink`, then restyle the water extras.

## Goal
The protein shaker and water pop-ups use the same hand-drawn pen look as Home and Food. Motion and wording stay exactly as they are.

## In scope
- `src/components/FillPopup.tsx` passes `ink` to `ProteinShaker` and `WaterGlass`.
- `src/components/WaterGlass.tsx`, ink mode only: the pour stream is an ink-blue outlined ribbon filled with the existing hatch pattern; splash dots are small ink-blue pen circles; ripple rings are ink-blue strokes.

## Out of scope
- The realistic (non-ink) look, which is unchanged.
- Movements (fill, shake, pour, drink, bonus cup), timings, fill memory, Reduce Motion behaviour and wording.
- Removing the now-unused realistic variants (later cleanup).

## Steps
1. Edit `FillPopup.tsx` (pass `ink`) and `WaterGlass.tsx` (ink stream, splashes, ripples).
2. Typecheck, tests and build once, after the edits.
3. Frame screenshots of both pop-ups (protein and water) at phone size.
4. Code review of the diff, one pass.
5. Closing pass (ideas file and notepad).

## Acceptance criteria
- Both pop-ups show the pen-drawn shaker and glass, matching Home and Food.
- The pour stream is an ink-blue outline with hatch fill; splashes and ripples are ink-blue pen marks, visible on the sand background.
- Fill, shake, pour, drink and bonus-cup movements, timings and words look and behave as before; Reduce Motion still shows only the end state.
- The last amount used is still remembered.

## Tests
- Automatic: existing tests pass. No tests for looks.
- By hand: the frame screenshots (step 3).

## Risks & open questions
- The wobble filter stays off while animating (flicker and battery).
- Ink-blue strokes must keep enough contrast on the sand background; check in the screenshots.

## Review checkpoints
- Token Steward: before start
- Code Reviewer: before commit
- Plain-Language Explainer: summary for owner

## In plain English

The pop-ups that appear when you add protein or water will show the same pen-drawn shaker and glass as the Home and Food screens, instead of the old realistic-looking ones. The pouring water, the splashes and the ripples will also be drawn in blue pen. The movements, timing and wording stay exactly the same.

## Approval
- [x] Approved by owner — date: 2026-12-02

## Build notes
- `FillPopup.tsx` passes `ink`; `WaterGlass.tsx` in ink mode draws the pour stream as a pen-outlined ribbon of the water's hatching, with pen splash dots and ink-blue ripple rings. Movements, timings and fill memory unchanged.
- Review fix: the ripple rings were hidden in ink mode; they now show.
