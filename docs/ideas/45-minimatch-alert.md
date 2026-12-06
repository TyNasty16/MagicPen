# 45 — minimatch security alert (Dependabot #3)

## Opening ideas — 2026-12-06

**The request, restated:** Clear the low-severity Dependabot alert on minimatch 11.0.9 (fixed in 11.0.10) without changing anything the app ships.

Context: build-time only (vite-plugin-pwa > workbox-build > glob@14 > minimatch). Nothing reaches the phone, so no health data or privacy impact.

### Approaches

1. **Refresh the lockfile entry (Recommended).** Delete the `node_modules/minimatch` entry in `package-lock.json` and re-resolve with `npm install --package-lock-only --ignore-scripts --legacy-peer-deps`. Owner sees nothing change in the app. Pros: tested in a scratch copy, minimatch becomes 11.0.10, no other versions move, `npm audit` shows 0. Cons: lockfile-only fix, so a future install that rewrites the lock could pull in an old version again (unlikely, since the range now excludes it). Effort S.
2. **Add a nested override in package.json.** Pros: pins the fix in plain sight. Cons: npm ignored it because the lock already satisfied it, so it does nothing alone and adds clutter. Effort S, no gain.
3. **Wait for Dependabot's own pull request.** Pros: zero work. Cons: the alert stays open, and it may never open one because the version comes in through our override. Effort none.

**Recommended: approach 1**, with the usual build and tests run afterwards to confirm the service worker still builds.

### Watch-outs
- Check that the diff touches only the minimatch entry and the two `"dev": true` flags.
- Run a full build and confirm the generated service worker precache list is unchanged.
- No medical wording, privacy or cost impact.

### Optional idea
- Run `npm audit` as a deploy-workflow step that only warns, so future alerts show up before Dependabot raises them.

## After-build ideas — 6 Dec 2026

- Nothing new. Built as planned: lockfile-only, npm audit 0, 531 tests pass, precache still 23. The two `"dev": true` flags on the @types packages are harmless.
- Still open: the warn-only audit step (I-221) is the follow-up to this alert.
