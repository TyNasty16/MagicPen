# 19 Dependency overrides (Dependabot moderate alert)

## Opening ideas — 2026-11-28

**The request, restated:** Clear GitHub's moderate Dependabot alert (glob and minimatch) as its own small change.

**Approaches**

1. **Broad overrides** (glob ^14.0.6, minimatch ^11.0.9 for the whole tree). Owner sees: alert gone, nothing else changes. Pros: tested (audit 0, build and sw.js precache fine, 387 tests pass); smallest edit. Cons: forces ejs > jake > filelist (expects minimatch 5) onto minimatch 11; that path is only used by dev tooling, but it is an untested pairing. Effort: S.
2. **Scoped overrides, nested under workbox-build only** (and a separate, narrower fix for the filelist branch). Pros: each package only gets the version it is checked against; the filelist worry goes away. Cons: more lines in package.json; the filelist branch needs its own entry (a minimatch 5.x patch release, if one exists). Effort: S to M. **Recommended**, if the filelist branch can be pinned to the patched minimatch 5 line; otherwise approach 1 with a note.
3. **Override glob only.** Pros: leaves filelist alone. Cons: the minimatch alert would stay open, so Dependabot stays noisy. Effort: S.
4. **Wait for upstream** (vite-plugin-pwa / workbox-build update). Pros: no workaround to maintain. Cons: alert stays open for an unknown time; npm's own fix downgrades vite-plugin-pwa (breaking), so do not take it. Effort: none.

**Recommended:** approach 2, because it keeps the fix to the packages that need it and removes the one untested pairing. Fall back to 1 if no patched minimatch 5 exists.

**Ideas you may not have thought of (optional)**
- A one-line note in package.json or the docs saying why each override exists and when to delete it.
- A small check that fails if `npm audit --omit=dev` finds anything, so shipped code stays at 0.
- Remove the overrides when vite-plugin-pwa ships a fix (add to the I-77 upgrade pass).

**Watch-outs**
- Dev and build tools only; nothing in the shipped app changes, so no product-rule, privacy or medical-wording impact; cost stays $0.
- Re-run build, check the sw.js precache list and all tests after the change.
- Overrides can hide a real incompatibility later; keep the removal note.

## After-build ideas — 2026-11-28

**What landed:** One scoped override (workbox-build glob ^14.0.6) clears the alert; the filelist branch was outside the advisory range, so it was left alone.

**Follow-ups**
1. **Removal check for I-100 (new I-102).** In each upgrade pass (I-77), delete the override, reinstall, then run `npm audit`, build and tests. If audit stays at 0, leave it deleted. Why: an override nobody revisits can hide a real incompatibility later.
2. **Audit guard (I-101, repeated).** A check that fails if `npm audit --omit=dev` finds anything keeps shipped code at 0 findings.
