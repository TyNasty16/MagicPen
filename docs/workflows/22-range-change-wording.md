# Workflow 22 — Range change wording
Status: Draft
Milestone: Follow-up to milestone 3 (Weight & measurements + charts), after workflow 21

## Ideas considered
See [docs/ideas/22-range-change-wording.md](../ideas/22-range-change-wording.md). Chosen: approach 1, name the option plus the short "(first to last weigh-in)" note.

## Goal
The weight change line names the range option being viewed (7, 30 or 90 days) instead of the real span between weigh-ins, which read "3 days" on every option.

## In scope
- `src/lib/weightChange.ts`: wording only, using the option's day count.
  - "−2.2 lb in the last 30 days (first to last weigh-in)"
  - "+0.6 kg in the last 7 days (first to last weigh-in)"
  - "No change in the last 90 days (first to last weigh-in)"
- Update the cases in `src/lib/notepad21.test.ts`.

## Out of scope
- Any other text change; the "only N days of weigh-ins" hint; showing the real span.
- Changing the maths, or when the line shows.

## Steps
1. In `weightChange.ts`, replace the `over N days` span with `in the last N days` from the range (7, 30, 90). Drop the now-unused `daysBetween` and update the comment.
2. Update `notepad21.test.ts` expectations (drop the "real span is named" case or recast it as "option is named").
3. Run the tests and typecheck.
4. Run the app in the mocked iPhone and read the line on Home and Weight.
5. Code review.

## Acceptance criteria
- 30d, 90 kg to 89 kg, imperial shows "−2.2 lb in the last 30 days (first to last weigh-in)".
- 7d gain shows "+0.6 kg in the last 7 days (first to last weigh-in)"; no change shows "No change in the last 90 days (first to last weigh-in)" on 90d.
- The line stays hidden on All and with fewer than 2 weigh-ins in the range.
- The days named never depend on the dates of the weigh-ins.

## Tests
- Automatic: updated `notepad21.test.ts` cases, including hidden cases.
- By hand: one check in the mocked iPhone that the line text is right on Home and Weight.

## Risks & open questions
- Keep "(first to last weigh-in)" on every line? Default: yes.
- Low risk: wording only, no data, privacy or cost impact. The screen-reader label uses the same string.

## Review checkpoints
- Token Steward: done — trims applied (text check instead of a full iPhone run; example numbers made consistent)
- Code Reviewer: before commit
- Plain-Language Explainer: summary for owner

## In plain English

The weight change line will name the time option you picked (7, 30 or 90 days) instead of the real gap between your weigh-ins, which showed "3 days" no matter which option you chose. For example, the 30-day view will read "−2.2 lb in the last 30 days (first to last weigh-in)." The line stays hidden on the All option or when there are fewer than two weigh-ins, and the numbers themselves do not change. This is wording only, so there is no cost, no change to stored data, and nothing for you to decide.

## Approval
- [ ] Approved by owner — date:
