# Workflow 35 — Journal finishing touches
Status: Live (on main; status tidied 2026-12-08 after project review) — was: Approved (owner, 2026-12-03)
Milestone: Post-plan polish, look only (follows workflow 32 hand-drawn controls)

## Ideas considered
See [docs/ideas/35-journal-finishing-touches.md](../ideas/35-journal-finishing-touches.md); where it differs, the picks below (as in the mockup sent to the owner) are taken: I-139 is a rubber stamp, and I-154 gets doodles.

## Goal
Finish the journal look: a stamped milestone title, handwritten empty-state lines with tiny doodles, and sticky notes and small labels that each look a little different.

## In scope
- I-139 `src/components/MilestonePopup.tsx`: the title (TITLES in `src/lib/milestones.ts`, words unchanged) becomes an inked rust rubber stamp. It is an inline SVG double-bordered rounded rectangle, rotated about -7 degrees, with the title in Caveat bold and a few paper-coloured specks for texture. It is sized to fit the longest title ("NO STOPPING YOU"). The lines below and the confetti are unchanged. "Tap to close" becomes lowercase handwriting. Reduce Motion behaviour is unchanged. The stamp is decoration (`aria-hidden`); the title stays readable text for screen readers.
- I-154: each empty-state line in the ideas file's table becomes a short handwritten pencil line (Caveat) with a tiny inline-SVG doodle. Instructions keep their meaning (Appointments "add one to keep notes and questions for next time", SymptomDetail "Log your injections…", FoodSheet "No match…" stays practical). One shared `EmptyNote` part in `src/components/journal.tsx`. Screen-reader text stays a plain full sentence.
- I-155: sticky notes (Doses next-injection note, Home WeighInCard, VisitCard, Home "Set up your profile" note) get a per-note look from a pure `stickyLook(text)` helper next to `tapeLook` in `src/lib/tapeStyle.ts`: tilt, paper shade (butter / blush / pale), and either a strip of tape on top or a folded corner.
- I-170: small pencil labels (Body stat boxes "now / lost / to goal", sticky-note labels) get a slight tilt and size from a pure `labelLook(text)` helper in the same file. Text colour is fixed for contrast.

## Out of scope
- Any change to data, ranges, safety text or network calls. No dose wording or advice.
- Status lines that stay as they are: "No backup yet.", chart "No entries" screen-reader text.
- Mockup-only ideas not listed above, a dev sample page, a journal-look off switch (I-135).
- New animation on the stamp (the ideas file's ink-ring draw-in was not picked).

## Steps
1. `src/lib/tapeStyle.ts`: add `stickyLook(text)` and `labelLook(text)`, sharing the existing hash (the signed-shift crash from workflow 32 must not return). Add tests in the existing tapeStyle test file.
2. `src/components/journal.tsx`: add `EmptyNote` (Caveat pencil line, small SVG doodle `aria-hidden`, plain sentence for screen readers); add a `Sticky` wrapper or props using `stickyLook` (tape strip or folded corner via CSS or SVG, no `data:` URIs); add a label helper using `labelLook`.
3. Swap each empty-state line (Injections, Food, Measurements, SymptomMap, Appointments, Weight, Home, SymptomDetail, FoodSheet) to `EmptyNote`, from one grep of the ideas table's locations.
4. Apply `stickyLook` to the four sticky notes (Doses, Home WeighInCard, VisitCard, Home profile note).
5. Apply `labelLook` to the Body stat labels and the sticky-note labels.
6. `src/components/MilestonePopup.tsx`: build the stamp SVG, with specks and rotation; check the longest title fits at 320px.
7. Typecheck, tests and build once, after all edits.
8. One screenshot run at phone size: Home, Doses, Body, an empty Food day, Appointments empty, and the milestone pop-up forced via dev or test data.
9. Code review of the diff, one pass.
10. Ideas closing pass.

Token Steward trims: sticky notes take props on their existing components (tape and fold drawn inside, no wrapper); empty-state targets are the files listed in the ideas table, edited in one pass; one phone-size screenshot run (step 8) with the milestone forced by seeding 12 injections in the mocked run; each rule (contrast, stamp fit, no data: images) is stated once, below.

## Acceptance criteria
- The milestone title shows as a tilted rust double-bordered stamp in Caveat bold; "NO STOPPING YOU" fits without clipping at 320px; the lines, confetti and Reduce Motion behaviour are as before; "tap to close" is lowercase handwriting.
- Each empty state shows a short pencil line with a doodle, and instructions still say what to do next. Screen readers read a plain full sentence.
- The four sticky notes differ in tilt, shade and tape or folded corner; the same text always gives the same look.
- Stat and sticky labels show a slight tilt and size variation; all text on every shade keeps contrast of at least 4.5:1; no layout shift and no tap target gets smaller.
- No `data:` URIs; no new network calls; no wording about doses.

## Tests
- Automatic: pure-function tests that `stickyLook` and `labelLook` are stable per text, vary between texts, stay in small ranges, and never return undefined for any string (empty, long, non-ASCII, real headings); existing tests pass. No tests for looks.
- By hand: the one screenshot run (step 8), checking contrast and the stamp fit.

## Risks & open questions
- Stamp SVG text must fit the longest title at 320px and with larger system text.
- Paper shades must not be lighter than today's, so contrast does not drop.
- Folded corner and tape must not cover note text or change the tap area.
- No owner questions at this time.

## Review checkpoints
- Token Steward: before start
- Code Reviewer: before commit
- Plain-Language Explainer: summary for owner

## In plain English

The milestone pop-up's big block-letter title becomes a red rubber stamp pressed on slightly crooked, with the same words and the confetti still in place. The "nothing yet" messages become short handwritten pencil notes with a tiny doodle, and they still tell you what to do next, as they did before. Each sticky note gets its own tilt, paper shade, and either a strip of tape or a folded corner. Small labels like "now", "lost" and "to goal" lean slightly and vary a little in size. This changes only how the screen looks: no data, dose wording or app behaviour changes.

## Approval
- [x] Approved by owner — date: 2026-12-03

## Build notes
- `stickyLook` and `labelLook` in `src/lib/tapeStyle.ts` (tested); `Sticky`, `PencilLabel` and `EmptyNote` in `journal.tsx`.
- Sticky notes: Doses next injection, Home visit, weekly weigh-in and "Set up your profile". Pencil text inside a note is a shade darker (#5f5549) so small labels keep 4.5:1 on every paper; a folded corner sits in extra bottom padding so it never cuts a button.
- Empty lines now handwritten with a doodle: Doses, Food (a day and My Foods), Symptoms map, Symptom detail weeks, Body first weigh-in, Appointments. Instructions kept; Backup, food search and chart screen-reader text unchanged.
- Milestone pop-up: the title is an inked stamp (inline SVG, also in screen-reader text); long titles are squeezed to fit; the slam-in and confetti stay.
- Review fixes: pencil contrast on coloured papers, fold padding, no clipped shadow, stamp font set through style.
