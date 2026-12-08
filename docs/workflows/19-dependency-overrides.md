# Workflow 19 — Dependency override (Dependabot alert)
Status: Live (on main; status tidied 2026-12-08 after project review) — was: Built
Milestone: Maintenance, outside PLAN.md §5 (milestones 1-7 are done); same kind of change as workflow 13

## Ideas considered
See [docs/ideas/19-dependency-overrides.md](../ideas/19-dependency-overrides.md). Chosen: approach 2 (scoped override). Testing showed the filelist branch (minimatch 5.1.9) is outside the advisory range (7.0.0-11.0.0), so it needs no change.

## Goal
Clear the moderate Dependabot alert (glob 11.1.0, GHSA-3g3m-2fjr-6pw4; minimatch 10.2.6, GHSA-g3hv-75wg-m249) without touching the shipped app.

## In scope
- One override in `package.json`: `"overrides": {"workbox-build": {"glob": "^14.0.6"}}` (pulled in minimatch 11.0.9; moved to 11.0.10 in workflow 45 for a later low alert).
- Lockfile update (`package-lock.json`).

## Out of scope
- npm's suggested fix (vite-plugin-pwa 1.1.0): a breaking downgrade, rejected.
- I-101.
- Any app code or user-facing text.

## Steps
1. Add the override to `package.json`; run `npm install --package-lock-only --legacy-peer-deps --ignore-scripts`, then `npm ci --ignore-scripts --legacy-peer-deps`.
2. Run the build and tests once, then `npm audit`.
3. One offline-load check in preview (not repeated unless the diff changes).
4. Code review, then commit.

I-100 note (lives here because package.json can't hold comments): the override exists because the alert comes from build-time-only glob/minimatch under vite-plugin-pwa > workbox-build; remove it once vite-plugin-pwa/workbox-build ships patched versions (check in the I-77 upgrade pass).

## Tests and acceptance
- `npm audit` 0; build still generates `sw.js` and workbox files; all 387 tests pass; filelist still on minimatch 5.1.9; app loads offline in preview. No new tests (no code change).

## Risks & open questions
- Overrides can hide a real incompatibility later; the I-100 note covers removal.
- Dev and build tools only: no product-rule, privacy, medical-wording or cost impact.
- Approve? (Default: yes.)

## Review checkpoints
- Token Steward: done — trims applied (lockfile-only install, single check list, one preview pass)
- Code Reviewer: done — no issues
- Plain-Language Explainer: summary for owner

## In plain English

GitHub, the site that hosts the app's code, flagged two small pieces of borrowed code (called dependencies) as having a moderate security weakness. Both pieces only run while the app is being built, so they are not part of what you see or use on your phone. The fix is a narrow instruction telling the build process to use a patched, newer version of one of them, with no change to the app's screens, wording, or your data. The one risk is that this kind of workaround can hide a future conflict between parts, so a reminder is recorded to remove it once the upstream tool is fixed. It costs nothing and does not touch health records or privacy.

## Approval
- [x] Approved by owner — date: 2026-11-28

## Build notes
- Done as planned: `npm audit` 0, build ok (sw.js + workbox), 387 tests pass, filelist still on minimatch 5.1.9, app loads offline in preview. CI uses Node 22 (minimatch 11 needs 20+).
- Code review: no issues; lockfile changes limited to the glob subtree, all dev-only, npm registry URLs with integrity hashes.
