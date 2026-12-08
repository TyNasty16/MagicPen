# Workflow 29 — Food tab, Profile in the menu
Status: Live (on main; status tidied 2026-12-08 after project review) — was: Approved (owner, 2026-12-02, with bottom-bar design A)
Milestone: Post-plan tweak, navigation only (follows workflow 27 bullet-journal redesign; Nutrition is PLAN.md §5 item 5)

## Ideas considered
See [docs/ideas/29-food-tab.md](../ideas/29-food-tab.md). Chosen: approach 1, plain swap with Profile last in the menu before Settings.

## Goal
Make Food one tap away from anywhere by giving it the fifth tab, and move Profile into the ☰ menu on Home.

## In scope
- `src/App.tsx` `TABS`: Food replaces Profile; label "food", same handwritten lowercase style.
- `activeTab`: food highlights Food; profile highlights Home (it opens from Home's menu); report, appointments and backup still highlight Home.
- `src/components/GearMenu.tsx` `ITEMS`: add Profile (`#/profile?from=home`) just before Settings, so it shows a back link.
- Links into Profile get a back link: Home's sticky note (`src/pages/Home.tsx`) uses `?from=home`; the two Profile links in `src/pages/Food.tsx` use `?from=food`.
- Back-link logic in `App.tsx` (`backHref`, currently only `from=home`) also accepts `from=food` giving `#/food`.
- Food opened from the tab shows no back link; Home's links to Food (`?from=home`) keep theirs.
- Old `#/profile` bookmarks keep working.

- Added by the owner (2026-12-02): home moves to the middle of the bar — doses · body · home · symptoms · food — with bullet-journal flair, design A from the mockups: home on a strip of yellow washi tape with a small house doodle, raised above the bar; the current page gets a wavy pen underline (home: a pen outline round the tape).

## Out of scope
- Any change to Profile or Food content, targets, or data.
- Tiny protein number on the tab, name on the menu row, menu on other screens (ideas-file extras).
- Back link on Settings (separate item, I-45).
- Any dose wording or advice.

## Steps
1. Implement "In scope" in one pass.
2. Tests on the pure pieces only (no rendering of `App`): the tab list (Food, no Profile), the menu order (Profile before Settings, `#/profile?from=home`), and the back-link function (`from=food` gives `#/food`; no `from` gives none). Move `backHref` into a small helper so it can be tested.
3. Typecheck, tests and build once, after all edits.
4. One mocked iPhone screenshot of Home with the menu open and the tab bar visible.
5. Code review of the diff only, one pass.

## Acceptance criteria
- The tab bar reads Home, Doses, Body, Symptoms, Food; tapping Food opens Food with no back arrow and Food is highlighted.
- The ☰ menu on Home lists Doctor report, Appointments, Backup, Profile, Settings, in that order.
- Profile opened from the menu shows a back arrow to Home and Home is highlighted.
- Profile opened from Food's "Set a target" shows a back arrow to Food.
- Home's sticky note opens Profile with a back arrow to Home.
- `#/profile` typed or bookmarked still opens Profile.
- Five tabs, no change in label widths; no data, network or wording changes beyond the tab and menu labels.

## Tests
- Automatic: the tests in step 2; existing tests still pass.
- By hand: the one screenshot.

## Risks & open questions
- Profile is now reachable only from Home's menu (and the links above); accepted in the request.
- No owner questions.

## Review checkpoints
- Token Steward: before start
- Code Reviewer: before commit
- Plain-Language Explainer: summary for owner

## In plain English

The bottom bar will show Home, Doses, Body, Symptoms and Food, with Food taking the place of Profile. Tapping Food opens your food page, and that button will be highlighted. Profile moves into the ☰ menu on Home, just above Settings, and opens with a back arrow to return you to Home. The yellow sticky note on Home and the "Set a target" link on Food still open Profile, each with a back arrow to the screen you came from. Nothing else changes.

## Approval
- [x] Approved by owner — date: 2026-12-02 ("Go with A, approved")

## Build notes
- `src/lib/nav.ts` holds the tab list, `activeTabFor` and `backHrefFor` (tested in `nav.test.ts`); `src/components/BottomBar.tsx` draws design A.
- Profile is in the ☰ menu before Settings; Home's sticky note and Food's two Profile links carry `from=` so Profile shows a back arrow.
- Mockups: scratchpad only (`navmock/nav-mockups.png`), sent to the owner.
