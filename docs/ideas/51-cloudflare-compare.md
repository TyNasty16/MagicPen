# 51 — Cloudflare Pages vs GitHub Pages (comparison only)

## Opening ideas — 2026-12-09

**The request, restated:** The owner asked what Cloudflare would need from Steady, then chose "compare first". Nothing is being moved.

## Side by side

| | GitHub Pages (today) | Cloudflare Pages (free) |
|---|---|---|
| Cost | $0 | $0 on a free `pages.dev` address. A custom domain costs about $10/yr, which breaks the $0 rule. |
| Limits | About 1 GB published site (recommended), about 100 GB/month soft bandwidth. Check GitHub's current page. | 20,000 files per site, 25 MiB per file, 500 builds/month (docs disagree, one says 100). Check the limits page. |
| Steady's fit | ~385 MB of brand-food data, so well under 1 GB. | ~6,400 files and the largest is ~0.7 MB, so well inside the caps. Uploading ~385 MB is slower. |
| Headers | None. CSP is a meta tag from `src/lib/csp.ts`, and `frame-ancestors` is ignored in a meta tag. | A `_headers` file sets real headers, including `frame-ancestors`. This is the only real gain. |
| Repo privacy | Repo must be public. | Can build from a private repo. |
| Address | `tynasty16.github.io/MagicPen/` | `<name>.pages.dev`, at the site root. |
| Base path | `VITE_BASE=/MagicPen/` in the deploy workflow | `/` |
| Dropbox | Current redirect URI works. | The new URI must be added in the Dropbox app console. `backup.ts` builds it from `location.origin` + `BASE_URL`, so the code adapts. `backup.test.ts:114` hard-codes the github.io URI and needs updating. |
| Data | In place | IndexedDB is per address, so the new address opens empty. Back up, install the new one, restore. Keep the old site until checked. |

## Options

**A. Stay on GitHub Pages and do nothing.** Effort: none. It works and costs $0. The CSP gap stays (no `frame-ancestors`).

**B. Stay, and close the CSP gap another way (I-68).** Effort: S. Examples are a frame-busting script, or accepting the gap because nothing sensitive can be framed usefully. Nothing moves, so no data move and no Dropbox change.

**C. Move to Cloudflare Pages on a free `pages.dev` address.** Effort: M–L. It gives real headers and lets the repo go private. It also brings the data move, a Dropbox console change, a new base path, and a different host to document.

**Recommendation: B, or A if the gap is judged minor.** The only thing Cloudflare adds is real headers. Everything else costs the owner a manual move and a risk to their stored data. Revisit C only if the repo needs to go private.

## If C is ever chosen
- **Switch off Cloudflare extras:** Web Analytics, Bot Fight Mode and JS challenges, email obfuscation, Rocket Loader. They inject scripts or third-party calls, which conflicts with "no analytics" and the strict CSP.
- **Deploy method:** The Cloudflare GitHub app is simplest, but it grants repo access and uses the build quota. Wrangler from GitHub Actions, with an API token in GitHub secrets, keeps the current workflow style and skips the build count. Either way the owner must create the token or authorize the app.
- **Privacy wording:** "Steady's own site" is now hosted by GitHub and would become Cloudflare. Update `FOOD_DATA_NOTE` in `brandedFoods.ts` and any privacy text.
- **Product rules:** Update the CLAUDE.md hosting line. The rule that only Open Food Facts and Dropbox are called is unchanged, but Cloudflare as host needs an explicit owner decision.

## Watch-outs
- Owner decision needed on hosting and the product rules. Do not move silently.
- No medical wording is involved.
- Test the Dropbox sign-in on the new address before retiring the old one.

## Owner decisions — 2026-12-09
- Option B: stay on GitHub Pages and add a frame guard (change 51, workflow `docs/workflows/51-frame-guard.md`).
- Link only, no automatic break-out. Note wording as drafted.
- A (do nothing) and C (Cloudflare Pages) not taken; C revisited only if the repo must go private.

## After-build ideas — 2026-12-09

**What landed:** Steady now shows only a calm note and a link when opened inside another page (commit 4df0a81, not yet online).

**Quick wins / follow-ups (max 3):**
1. Lazy-load the app after the check passes, so a framed page never runs startup code. Not needed while startup imports stay side-effect free.
2. If hosting ever moves to Cloudflare, a real `frame-ancestors` header can replace this script check.
3. Owner check on the phone: the installed home-screen app and a normal tab open as before (scripted check only covered tab and iframe).

**Anything that felt off:** Nothing in the result. One limit to remember: the guard works only while scripts run, which is always true for this app.
