# Workflow 59 — Trend lines on Body only
Status: Built (2026-12-12), not yet online
Milestone: Post-plan feature (owner request, not in PLAN.md §5; related to milestone 3, weight charts)

## Ideas considered
[docs/ideas/59-trend-lines-body-only.md](../ideas/59-trend-lines-body-only.md). Chosen: approach 1 (just stop rendering the two lines). Existing code: `trendNotes()` in `src/lib/trend.ts`, called from `src/components/MiniGoals.tsx`.

## Goal
Home no longer shows the pace line ("About −N lb a week") or the 4-week/goal-estimate line. They remain on Body.

## In scope
- `src/components/MiniGoals.tsx`: stop rendering `notes.top` and `notes.bottom`; update the component's doc comment.
- Keep calling `trendNotes` there, since its straight fit gives the next-mini-goal "~date".

## Out of scope
- Any change to Body or `src/lib/trend.ts`.
- Moving the fit out of `trendNotes` (idea approach 2).

## Steps
1. Edit `src/components/MiniGoals.tsx`: remove the two `<p>` lines; rewrite the doc comment.
2. `npx tsc --noEmit -p . && npm test` once.
3. One short scripted check on the production build: Home has no pace or goal-estimate line, Body still has both, Home's next line is still there; no sideways scroll at 320 px. One screenshot.
4. One diff-only code review (sonnet); fix what it finds.

## Acceptance criteria
- Home has no "About … a week" text and no goal-estimate line.
- Home's next-mini-goal line and its "~date" are unchanged from before.
- Body still shows both lines, with the same wording.
- No horizontal scroll at 320 px.
- tsc and tests pass.

## Tests
- Automatic: tsc and the existing test suite (`trendNotes` tests untouched).
- Playwright (run by hand, not committed): Home lacks both lines; Body has both; Home next line and ~date match the pre-change values; 320 px.

## Risks & open questions
- Home still computes text it does not show (small, accepted).
- Open questions: none.

## Review checkpoints
- Token Steward: before start
- Code Reviewer: before commit
- Plain-Language Explainer: summary for owner

## In plain English
- The Home screen stops showing two lines: your weight-loss pace ("About −N lb a week") and the 4-week and goal-date estimate.
- Both lines stay on the Body screen, worded exactly as they are now.
- Home keeps your next mini-goal and its estimated date, unchanged. Home still does the math behind the hidden lines, which is a small, accepted leftover.

## Approval
- [ ] Approved by owner — date:

## Build notes
- `src/components/MiniGoals.tsx` no longer shows the pace line or the goal-estimate line on Home. `trendNotes()` still supplies the straight fit behind the ~date (approach 1). Body is unchanged.
- Code review (sonnet, diff only): no bugs. It suggested calling the straight fit directly; that is approach 2, which was set aside, so it is left as planned.
- Scripted check on the production build: 6/6.
  - Home's next line and ~date are still there.
  - Home has no pace line and no goal-estimate line.
  - No sideways scroll at 320 px.
  - Body still has both lines.
- Screenshot: `docs/ideas/mockups/59-built-home-320.png`. Tests: 563 pass; `tsc` clean.
