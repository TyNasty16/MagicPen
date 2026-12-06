# Workflow 45 — minimatch security alert (Dependabot #3)
Status: Live (2026-12-06, PR #55)
Milestone: Maintenance, outside PLAN.md §5 (milestones 1-7 are done); same kind of change as workflow 19

## Ideas considered
[docs/ideas/45-minimatch-alert.md](../ideas/45-minimatch-alert.md). Chosen: approach 1 (refresh the lockfile entry). Rejected: a nested override in `package.json` (npm ignores it while the lock already satisfies it) and waiting for Dependabot (may never open a pull request, since the version comes in through our workflow 19 override).

## Goal
Clear the low-severity Dependabot alert #3 (minimatch 11.0.9, fixed in 11.0.10) without changing anything the app ships.

## In scope
- `package-lock.json` only: minimatch 11.0.9 to 11.0.10.
- Note the new version in the I-100 note in `docs/workflows/19-dependency-overrides.md`.

## Out of scope
- `package.json` changes or new overrides.
- Any app code or user-facing text.
- Optional idea (a warn-only `npm audit` step in the deploy workflow): a new request if wanted.
- Dose advice of any kind. The app only logs.

## Steps
1. Put in the `package-lock.json` already regenerated and checked in a scratch copy (minimatch entry only: version, resolved URL, integrity, plus npm's two `"dev": true` flags). Then run `npm ci --ignore-scripts --legacy-peer-deps` once.
2. Check the lock diff with `git diff -- package-lock.json` (see criteria).
3. Run `npm audit`, `npm test`, `tsc` and the build once, in one chained call; report pass/fail and the precache count (23).
4. In `docs/workflows/19-dependency-overrides.md`, change "minimatch 11.0.9" to "11.0.10" where it is mentioned as current (I-100 note and build notes stay otherwise as written).
5. Code-reviewer (sonnet) on the lock hunk and doc edit only, then commit.

## Acceptance criteria
- Lock diff touches only minimatch 11.0.9 to 11.0.10 (version, resolved URL, integrity) plus two npm `"dev": true` flags.
- `package.json` is unchanged.
- `npm audit` reports 0 vulnerabilities.
- Tests and `tsc` pass; build succeeds; the service-worker precache still lists 23 entries.
- After merge to `main`, Dependabot alert #3 closes.

## Tests
- Automatic: existing suite, `tsc`, build, `npm audit`. No new tests (no code change).
- By hand: none beyond the precache count.

## Risks & open questions
- A future install that rewrites the lock could pull an old version; the range now excludes 11.0.9, so unlikely.
- Build-time only: no product-rule, privacy, medical-wording or cost impact.
- No questions for the owner.

## Review checkpoints
- Token Steward: before start — done 2026-12-06, go with trims (applied: reuse the checked lockfile, one chained check run, no separate lock read, reviewer scoped to the hunk)
- Code Reviewer: before commit
- Plain-Language Explainer: summary for owner

## In plain English
- **What the alert is:** GitHub flagged one of the small add-on code pieces (called "minimatch") as having a weakness. It is rated low severity.
- **What it touches:** Only the tool that builds the app. The app on your phone is not changed, and nothing you see or use changes.
- **What we change:** One version number in the list of exact versions the build uses (the "lockfile") moves from 11.0.9 to 11.0.10, the fixed version. Nothing else in the code changes.
- **How we check it:** We run the existing tests, the type checker, a build, and a security scan, and confirm the app's offline file list still has its 23 entries. Once merged, the alert should close on its own.

Nothing needs your decision.


## Approval
- [x] Approved by owner — date: 2026-12-06
