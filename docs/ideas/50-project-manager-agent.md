# 50 - Project manager agent

## Opening ideas - 2026-12-08

**Request, restated:** Add a project-manager agent that reviews open, started, skipped and closed work, finds efficient ways to handle it, and argues with itself for a few rounds before bringing anything to the owner.

### Part 1 - What it reads and outputs

- **A. Report only, read-only.** Reads NOTEPAD.md once, the workflow doc headers (Status lines only), and HANDOFF.md. Writes one dated report `docs/pm/YYYY-MM-DD.md`: proposed bundles, duplicates to merge, stale items to skip, quick wins, suggested order, and anything stuck in Draft/Approved/Built. Pros: safe, nothing silently changes, cheap to undo. Cons: the owner still has to act on each suggestion. Effort S.
- **B. Report plus edits to NOTEPAD.** Same, but it also moves skipped/merged rows itself. Pros: less owner work. Cons: breaks the idea that the owner reads NOTEPAD as the truth; risks a wrong skip; the pinned page must be republished. Effort M.
- **C. Report plus a "proposed NOTEPAD changes" list** in the report, which the main session applies only after the owner approves through question cards. Pros: the report is the only thing written, and it can be applied in one step. Cons: slightly longer report. Effort S.

### Part 2 - The internal questioning

- **D. Fixed 3 rounds, recorded.** Round 1: draft the proposals. Round 2: challenge each one: in scope? product rules (no dose advice, data on device)? $0 cost? duplicate of another row? Has the owner already decided it (check Skipped and Done)? Round 3: challenge what survived: is the bundle too big for one change, is the order sensible, is the evidence a real row or a guess? Revise after each round. The report ends with a short appendix: the questions asked and what changed. Cons: costs about 3x one pass.
- **E. Stop early.** Same as D, but it ends after round 2 if round 2 changes nothing. Saves tokens, and it still shows the owner how many rounds it took.

### Part 3 - When it runs

- **F. On request only.** Cheapest, and it fits the owner's "check with me" habit.
- **G. Every ~10 changes**, prompted by the main session. Keeps the list from growing past ~200 rows.
- **H. At every closing pass.** Too heavy, because the ideas agent already does this per change.

### Part 4 - Model

Sonnet. The work is judgement across many rows (duplicates, bundling), which Haiku tends to do shallowly. Tools: Read, Grep, Glob, plus Write limited by instruction to `docs/pm/`. It reads NOTEPAD.md once, and it greps workflow Status lines instead of reading whole docs.

### Recommended: A/C + E + F, Sonnet

The agent writes only `docs/pm/YYYY-MM-DD.md`. The report includes a "proposed NOTEPAD changes" list. It does up to 3 questioning rounds and stops early if nothing changes. It runs on request, with a suggestion from the main session roughly every 10 changes. Everything it proposes is a suggestion. Anything built still goes through steps 0-9, and the owner approves through question cards.

### Ideas you may not have thought of

- A "stuck" rule: flag any workflow in Draft over 7 days, or Built but not Live.
- A top-5 shortlist at the top of the report, so you can decide in one sitting.
- A small "effort vs. value" tag on each bundle so you can pick quick wins.
- Group the 185 open rows by screen (Home, Food, Report, Backup) so bundles touch one area at once.

### Watch-outs

- **Product rules:** it must never propose dose advice or move health data off the device. It must reject any such row.
- **Medical wording:** any bundle that needs medical text is marked "needs sourced wording".
- **Cost:** 185+ rows, 3 rounds. Read NOTEPAD once, keep the report under ~600 words, and keep appendix questions to one line each.
- **Authority:** it cannot approve or start work. It must not edit CLAUDE.md, agent files or workflow Status.
- **Overlap:** the ideas agent already suggests ideas and the token-steward reviews cost. The PM agent should only organise existing items, not invent new features.
- **Process:** this change is a new agent, so the CLAUDE.md process list needs one line saying when it runs.

## After-build ideas - 2026-12-08

**What landed:** A project-manager agent (Haiku, report only) with a first trial report, a CLAUDE.md line and a HANDOFF note; commit b5a030b, review fixes b83f804. No app code.

### Owner decisions
- Runs on request; the main session offers a review about every 10 changes.
- Report only: nothing is applied without a yes on its own question card.
- Up to 3 questioning rounds, stopping early if nothing changes.
- Stuck = Draft over 7 days (or Built but not Live).
- Keep every report in `docs/pm/`.
- All 10 first-report proposals approved; the status tidy-up followed.

### Follow-ups (max 4)
- Rerun once with the new length caps (the trial ran 1076 words against a 600 target). (I-248)
- Switch to Sonnet if the bundling in the next report looks weak. (I-249)
- A tiny script that counts NOTEPAD rows so the totals line never drifts. (I-250)

### Anything that felt off
- The trial ran long and flagged about 40 old workflows as stuck because their Status lines were never updated. The caps and the Done-row rule fix this, but only a rerun will prove it.
- The agent type only loads in new sessions, so the trial used the same instructions by hand.
