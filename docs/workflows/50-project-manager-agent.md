# Workflow 50 — Project manager agent
Status: Live (on main via PR #60, 2026-12-10)
Milestone: Post-plan process change (owner request, not in PLAN.md §5), tooling only, no app change

## Ideas considered
[docs/ideas/50-project-manager-agent.md](../ideas/50-project-manager-agent.md). Chosen: the recommended direction, A/C + E + F (model: Haiku, per Token Steward) (report only, with a "proposed NOTEPAD changes" list; up to 3 questioning rounds, stopping early; on request). Rejected: B (it edits NOTEPAD itself), G and H as automatic triggers (the main session only offers a review about every 10 changes). Owner request (8 Dec 2026): "create a project manager agent. Its role is to review open, started, skipped and closed tasks and find ways to efficiently handle these tasks. I want it to go through a few rounds of internal questioning before bringing anything to me for approval."

## Goal
Add a project-manager agent that reviews open, started, skipped and closed work, proposes efficient bundles and an order, and challenges its own proposals before the owner sees them.

## In scope
- New `.claude/agents/project-manager.md` (frontmatter like `token-steward.md`; tools Read, Grep, Glob, Write; model Haiku, moving to Sonnet only if the trial shows weak bundling). Write is limited by instruction to `docs/pm/`.
- It reads `docs/ideas/NOTEPAD.md` once, in full, and keeps it in mind (no re-reading per round); workflow `Status:` lines by grep only (no opening workflow docs); only the current-status part of `docs/HANDOFF.md`.
- Output: one dated report `docs/pm/YYYY-MM-DD.md`, under about 600 words: top-5 shortlist, bundles (tagged effort and value, grouped by screen), duplicates to merge, stale items to skip, workflows stuck (Draft over 7 days, or Built but not Live), suggested order, and a "proposed NOTEPAD changes" list.
- 3 internal rounds: draft, challenge (in scope? product rules? $0? duplicate? already decided in Skipped or Done?), revise. Rounds 2 and 3 challenge only the shortlist and bundles, not every row. It stops early if a round changes nothing, and writes the report once, at the end (no draft files). The report ends with a short appendix of the questions asked, one line each.
- Runs on request. The main session offers a review about every 10 changes.
- It only organises existing items. It does not invent features, and it rejects any row giving dose advice or moving health data off the device. Medical wording is marked "needs sourced wording".
- One line in `CLAUDE.md` (when it runs; anything it proposes to build still goes through steps 0-9).
- A short note in `docs/HANDOFF.md`.
- A first trial run producing the first report for the owner.

## Out of scope
- Editing NOTEPAD, code, `CLAUDE.md`, other agent files or workflow `Status:` lines (the main session applies approved proposals).
- Approving or starting any work.
- Automatic runs on a schedule or at every closing pass.
- Republishing the pinned notepad page (the main session does that after any approved NOTEPAD change).

## Steps
1. Create `.claude/agents/project-manager.md` with the role, inputs, three-round procedure, report layout, limits above, and a "report only" rule.
2. Add one line to the process list in `CLAUDE.md`.
3. Add a short note to `docs/HANDOFF.md`.
4. Trial run: the agent writes the first `docs/pm/2026-12-08.md`.
5. Main session sends the proposals to the owner as question cards (up to 4 per card set, each proposal its own question); nothing is applied without a yes.
6. Code-reviewer on the diff only (one pass); fix what it finds.

## Acceptance criteria
- The agent file lists only Read, Grep, Glob, Write, and says Write is for `docs/pm/` only.
- `CLAUDE.md` has one new line: runs on request, offered about every 10 changes, building still goes through steps 0-9.
- The trial report exists at `docs/pm/2026-12-08.md`, is under about 600 words plus the appendix, and shows how many rounds ran.
- The report contains no dose advice and no off-device data proposal.
- No file other than the four above (agent, `CLAUDE.md`, HANDOFF, report) is changed by the trial.
- Each proposal reaches the owner as its own question card.

## Tests
- None to run (no code); the files and the trial report are checked by eye.

## Risks & open questions
- Cost per run: NOTEPAD is about 340 rows. Mitigated by Haiku, one read, later rounds on the shortlist only, and the early stop.
- Overlap with the ideas agent (suggests) and the token-steward (cost): the PM only organises existing rows.
- Question for the owner: should the "stuck" rule use 7 days for Draft? (yes / other number)
- Question for the owner: should reports in `docs/pm/` be kept, or only the latest? (keep / latest)

## Review checkpoints
- Token Steward: done 2026-12-08, go with trims (Haiku, read NOTEPAD and HANDOFF once, grep status lines, rounds 2-3 on the shortlist only, report written once, proposals batched up to 4 per card set)
- Code Reviewer: done 2026-12-08; all 8 findings applied (stuck rule uses Done rows, hard length caps, exact HANDOFF greps, split rounds, write-scope refusal, run anchor)
- Plain-Language Explainer: summary for owner

## In plain English

- **What it does:** a new helper that looks over your open, started, skipped and finished tasks and suggests how to handle them more efficiently. It only organises what is already on the list.
- **How it checks itself:** it drafts a plan, questions it (in scope? follows the rules? costs money? duplicate? already decided?), then revises. Up to 3 rounds, stopping early if nothing changes.
- **What you get:** one short dated report with a top-5 list, grouped bundles, duplicates to merge, old items to skip, stuck work, a suggested order, and proposed list changes. Each proposal reaches you as its own yes/no question.
- **When it runs:** only when asked. The main session offers a review about every 10 changes.
- **What it cannot do:** change files itself, start or approve work, or give dose advice. It also rejects any suggestion that moves health data off your phone.
- **Cost:** small. It uses a lighter, cheaper model and reads the task list once. No dollar figure is given in the plan.
- **Your two choices:**
  - Should a plan stuck in "Draft" for more than 7 days count as stuck? Yes, or another number.
  - Keep every report, or keep only the latest? Keep, or latest.

## Approval
- [x] Approved by owner — date: 2026-12-08. Stuck = Draft over 7 days (or Built not Live); keep every report.

## Build notes
- `.claude/agents/project-manager.md` (Haiku), the CLAUDE.md paragraph, a HANDOFF note. The agent type loads in new sessions; the trial ran the same instructions on Haiku.
- Trial: `docs/pm/2026-12-08.md`, 3 rounds, 13 proposals; only the report was written. It ran long (1076 words) and listed about 40 old workflows as stuck because their Status lines were never set to Live.
- Code review (8 findings, all applied): "stuck" now ignores Built/Approved workflows that have a Done row (one summary line instead); hard caps (600 words in total, 5 per list, 8 proposals, 12 appendix lines); exact HANDOFF greps; round 2 = scope, rules, cost and round 3 = duplicates, decided, bundle split; refuse writes outside `docs/pm/`; the "every 10 changes" anchor is in HANDOFF; main session checks `git status` after each run.
- The trial report is kept as written (before the caps).
