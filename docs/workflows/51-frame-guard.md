# Workflow 51 — Frame guard (clickjacking)
Status: Live (on main via PR #60, 2026-12-10)
Milestone: Post-plan security (owner request, not in PLAN.md §5)

## Ideas considered
[docs/ideas/51-cloudflare-compare.md](../ideas/51-cloudflare-compare.md). Owner request (8 Dec 2026): "I'd like to add cloudflare can you go over its requirements for Steady". Chosen by the owner (9 Dec): option B, stay on GitHub Pages and close the gap another way. Rejected: A (do nothing), C (move to Cloudflare Pages: data move, Dropbox console change, risk to stored data). Approach picked here: a small script check, not a redirect (see Risks).

## Goal
Stop another website from showing Steady inside a frame (clickjacking), because `frame-ancestors` is ignored in a meta-tag CSP and GitHub Pages cannot send headers.

## In scope
- New pure helper `isFramed(win)` in `src/lib/frameGuard.ts`: true when `win.top !== win.self`, and also true if reading `top` throws.
- `src/main.tsx`: check first, before `registerSW`, `askToKeepData` and rendering. If framed, render nothing of the app. Show a short calm note with a link that opens Steady in its own tab (`target="_blank"`, `rel="noopener"`, own address from `window.location.href`).
- Note styling is plain DOM text set from `main.tsx` (no inline script, no inline style attribute; CSP stays `script-src 'self'; style-src 'self'`). Wording, e.g.: "For your safety, Steady does not open inside another page. Open Steady on its own."
- `src/lib/csp.ts`: header comment updated to say the frame guard in `main.tsx` covers frame-ancestors.
- Unit test `src/lib/frameGuard.test.ts`.

## Out of scope
- Moving hosting, Cloudflare, or any change to the CSP string itself.
- Automatic break-out by replacing `top.location` (cross-origin, usually blocked).
- Real security headers (not possible on GitHub Pages).
- Any change to Dropbox, storage or backups.

## Steps
1. Add `src/lib/frameGuard.ts` (`isFramed`) and `src/lib/frameGuard.test.ts`.
2. `src/main.tsx`: if `isFramed(window)`, fill `#root` with the note and link, then stop (no service worker, no tip, no React render).
3. Update the `csp.ts` header comment.
4. Run `tsc` and `npm test` once, after the last edit (only `frameGuard.test.ts` while working).
5. One scripted Playwright check on the production build: a page that frames it shows the note and no app. The installed home-screen app stays an owner check.
6. Code-reviewer on the diff of the four touched files only; fix what it finds. Do not re-read the ideas file during the build.

## Acceptance criteria
- Opened normally in a browser tab, Steady looks and works exactly as before.
- Loaded inside an iframe, no Steady screen or data appears; only the note and link show.
- The link opens Steady in a new tab, working normally.
- The installed home-screen app opens normally.
- Reading `top` throwing an error counts as framed (tested).
- The CSP string is unchanged; the build still passes.

## Tests
- Unit test: not framed (`top === self`), framed (different `top`), and `top` access throws. Scripted once: a local page with an iframe pointing at the production build shows the note.

## Risks & open questions
- The check is script-based: it protects only while scripts run (they do, the app is all scripts). A framed page could in theory use the iframe `sandbox` attribute to block scripts, but then the app shows nothing anyway.
- The dev server and Playwright screenshots are not framed, so they are unaffected. An installed PWA is never framed.
- Trying to break out by replacing `top.location` was dropped: it is blocked across sites and would flash or surprise. Question: link only is fine, or also try the auto break-out first? (link only / try both)
- Does the note's wording suit you? (yes / change)

## Review checkpoints
- Token Steward: done 2026-12-09, go with trims (scripted framed check instead of by hand, one test run, diff-only review, no re-reading the ideas file)
- Code Reviewer: done 2026-12-09, no bugs; 2 small fixes applied
- Plain-Language Explainer: summary for owner

## In plain English

- **Decision made:** Steady stays on GitHub Pages. We are not moving to Cloudflare, so your data does not move and nothing changes in Dropbox.
- **The gap:** another website could show Steady inside its own page and try to trick your taps.
- **The fix:** Steady will refuse to appear inside another page. Instead it shows a short, calm note with a link that opens Steady in its own tab.
- **What stays the same:** normal use, the home-screen app, the $0 cost, and nothing leaving your phone.

**You need to decide:**
- Just the link, or also try to break out of the other page automatically first? (link only / try both)
- Does the note's wording suit you? (yes / change)

## Approval
- [x] Approved by owner — date: 2026-12-09. Link only; note wording as drafted.

## Build notes
- `src/lib/frameGuard.ts` (`isFramed`, note and link text) with 3 tests; `main.tsx` checks first and, when framed, shows only the note and a link (own address without query or hash, new tab) — no service worker, no tip, no app. `csp.ts` comment updated.
- Scripted check on the production build: a normal tab shows the app; inside another site's iframe only the note and link appear (`docs/ideas/mockups/51-framed.png`).
- Code review: no bugs. Applied: link drops query and hash; a comment that startup imports must stay free of side effects. Not done: lazy-loading the app after the check (imports are side-effect free today).
- Checks: `tsc` clean, 544 tests pass.
