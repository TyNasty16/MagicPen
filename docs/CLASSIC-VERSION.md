# Classic version (saved before the redesign)

**Saved:** 30 Nov 2026, at the owner's request, before the bullet-journal redesign.

**What is saved:** the whole app exactly as it was live on https://tynasty16.github.io/MagicPen/ on 30 Nov 2026 — code, look and behaviour — as of commit `a180ece` (the merge of pull request #30).

**Where:** the branch **`classic`** on GitHub. Nothing is ever built on it, so it stays exactly as it was. (A tag was also planned, but this environment cannot push tags; the owner can add one in GitHub under Releases → "Draft a new release" → tag `classic-2026-11-30`, target `classic`, if wanted.)

**Your data:** entries live on the phone, not in the design. The redesign must not change how data is stored, so going back keeps every weigh-in, dose, food and symptom. Run a Dropbox backup the day before any big switch, to be safe.

## How to go back to the classic version
1. Tell Claude: "Go back to classic."
2. Claude opens one pull request that puts the `classic` version back on `main`, keeping any data-safety fixes made since if needed, and explains anything that would be lost.
3. Merge it. The live site switches back in about a minute; reopen the app on the phone (twice if needed).

The redesign stays in the history, so it can be brought back the same way.
