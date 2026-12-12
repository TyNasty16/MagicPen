# Workflow 58 — Next-shot banner on Home
Status: Built (2026-12-12), not yet online
Milestone: Post-plan feature (owner request, not in PLAN.md §5; related to milestone 2, next-dose card)

## Ideas considered
[docs/ideas/58-next-shot-banner.md](../ideas/58-next-shot-banner.md). Chosen: approach 1 (taped strip, Home only), look A (`docs/ideas/mockups/58-A.png`; states in `58-states.png`). Existing code used: `src/lib/nextDose.ts` for the date, and the "Next shot" line in `DoseLines` in `src/pages/Home.tsx`, which this replaces.

## Goal
Home shows the next shot date on a blue washi-tape strip right under the date header, so it is seen at once. Dates only, no advice.

## In scope
- Strip under Home's date header: full width, slight tilt, arrow at the right. Tapping opens Doses (`#/injections?from=home`).
- Wording, same calm look in every state (no red, no exclamation marks, no advice):
  - Usual: "Next shot Thu, Dec 17" plus small "in 5 days" (or "tomorrow").
  - Shot day: "Shot day: today" plus small date.
  - Overdue: "Shot was due Thu, Dec 10" plus small "2 days ago" (or "1 day ago").
- Shown whenever `nextDose()` returns a date, including before the profile is set up (weekday set). No date: no banner.
- Remove the "Next shot" line from `DoseLines`; keep the last-injection line.
- Screen-reader name of the link reads the full sentence, for example "Next shot Thursday, December 17, in 5 days. Open doses."

## Out of scope
- Other tabs, dismiss or snooze, "Log it" button, dose amount on the strip.
- Reminders or notifications, calendar export.
- Any "missed dose" guidance or advice.
- Changing how `nextDose()` computes the date.

## Steps
Built in the main session; targeted reads only.
1. `src/lib/nextShotBanner.ts` (new): pure helper `nextShotBanner(daysAway, date)` returning `{ main, small, label }`, reusing `nextDose` output. One table-driven test file for usual, 2 days, tomorrow, today, overdue 1 day, overdue N days.
2. `src/components/NextShotBanner.tsx` (new): taped strip link with an `aria-label`, decorative arrow, wraps on narrow phones, at least 44 px tall.
3. `src/pages/Home.tsx`: compute `nextDose(...)` once, render the banner under the header (outside the profile-set-up branch), and drop the "Next shot" line in `DoseLines`, keeping the injection line.
4. One Playwright run on the production build at 390 and 320 px: usual wording, accessible name, tap opens Doses, no old line, no sideways scroll, no banner without injection or weekday. Other wordings are covered by the unit tests. One screenshot.
5. `tsc` and `npm test` once; Code Reviewer (sonnet) once on the diff; fix what it finds.

## Acceptance criteria
- Last shot Thu Dec 10, today Sat Dec 12: strip reads "Next shot Thu, Dec 17" with small "in 5 days".
- Next shot tomorrow: small text "tomorrow". On the day: "Shot day: today" with the date small.
- Next shot Dec 10, today Dec 12: "Shot was due Thu, Dec 10" with small "2 days ago"; 1 day reads "1 day ago". Same colours as the usual state.
- Tapping the strip opens the Doses page.
- Home no longer has a "Next shot" journal line; the last-injection line is still there.
- No injection and no weekday: no banner. Weekday set but no injection and no full profile: banner shows.
- Screen-reader name of the link is the full sentence above.
- At 390 and 320 px: no sideways scroll, text wraps without clipping, the tilted strip stays inside the screen.
- No dose or advice wording anywhere on the strip.

## Tests
- Automatic: unit tests for the banner text helper (five states plus edges); Playwright on the production build for the criteria above at 390 and 320 px, including the link's accessible name.
- By hand (owner): look at Home on the phone against `58-A.png`, including on a shot day if possible.

## Risks & assumptions
- Dates follow the phone's own format, as elsewhere in the app; long dates may wrap to two lines, which is allowed.
- The banner sits first under the date, above the alert pop-ups and weigh-in card (as in the mockup).

## Review checkpoints
- Token Steward: before start
- Code Reviewer: before commit
- Plain-Language Explainer: summary for owner

## In plain English
- Home gets a blue strip, styled like sticky tape, right under the date. It shows your next shot date, for example "Next shot Thu, Dec 17, in 5 days."
- On shot day it says "Shot day: today." If a shot is overdue, it says when it was due and how many days ago. The wording stays calm, with no warnings and no advice.
- Tapping the strip opens your Doses page.
- The old "Next shot" line on Home is removed. The last-shot line stays.
- The strip appears whenever a next date can be worked out, even before your profile is finished. If there is no date, there is no strip.
- Possible issue: on small phones a long date may wrap onto two lines. This is allowed.

You need to decide:
- Approve this plan before building starts (it is still marked Draft).

## Approval
- [ ] Approved by owner — date:

## Build notes
- `src/lib/nextShotBanner.ts` writes the banner's words from `nextDose()`. It is covered by 6 table-driven tests, which also check that no dose or advice words appear.
- `src/components/NextShotBanner.tsx` is the blue tape strip under Home's date. It links to Doses, and its screen-reader name is the full sentence plus "Opens Doses".
- In `src/pages/Home.tsx`, the old "Next shot" line is removed and the last-injection line stays.
- Code review (sonnet): the small text is now ink-dark for contrast on the blue tape. No bugs found.
- Scripted check on the production build: 12/12. It covered:
  - the usual wording
  - the screen-reader name
  - placement right under the date, at least 44 px tall
  - the old line gone
  - a tap opening Doses
  - the overdue wording at 320 px, with no sideways scroll and the strip inside the screen
  - shot day
  - no banner without an injection or a weekday
  - weekday only
- Screenshot: `docs/ideas/mockups/58-built.png`. Tests: 563 pass; `tsc` clean.
