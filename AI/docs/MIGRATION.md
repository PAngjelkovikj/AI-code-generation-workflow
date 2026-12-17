# Migration guide

This file records what changed in each version of each skill, whether the change breaks anything, and what you need to do to upgrade. Read it before updating a skill you already use.

Current versions are listed in `SKILLS.md`. Skill versions are tracked in the docs and in this file, not inside the skill files themselves.

## Versioning rules

Each skill has its own version number: `MAJOR.MINOR.PATCH`.

- **MAJOR:** a breaking change. Output formats, required inputs, IDs, or behavior that other skills or users depend on have changed. Existing workflows may need changes.
- **MINOR:** new behavior that is backward compatible. Existing workflows keep working.
- **PATCH:** wording fixes, clarifications, and corrections with no change in behavior.

Every change to a skill must update this file and the version table and change log in `SKILLS.md` in the same commit. A change that adds or removes a practice a skill applies also updates `BEST-PRACTICES.md`. The commit hash of an entry is filled in by the next commit, because a commit cannot contain its own hash. A version is never edited after it has been pushed: a later correction gets its own entry.

## Compatibility

| Orchestrator | ticket-writer | design-analyzer | figma-design-analyzer | test-writer | code-generator | project-setup | validator | Notes |
|--------------|---------------|-----------------|-----------------------|-------------|----------------|---------------|-----------|-------|
| 1.11 | 1.3.1 | 1.1 | 1.1 | 1.0.2 | 1.4 | 1.0 | 1.0.1 | Current. Validation stage with a fix loop, and Jira status updates. |
| 1.11 | 1.3.1 | 1.1 | 1.1 | 1.0.2 | 1.4 | 1.0 | 1.0 | Superseded by validator 1.0.1. Same behavior; the Vitest count was not readable in CI. |
| 1.10 | 1.3.1 | 1.1 | 1.1 | 1.0.2 | 1.3.1 | 1.0 | not available | Superseded by orchestrator 1.11. Short Jira updates: the full ticket is shown only when it is created. |
| 1.9 | 1.3.1 | 1.1 | 1.1 | 1.0.2 | 1.3.1 | 1.0 | not available | Superseded by orchestrator 1.10. The orchestrator asks whether a new ticket goes into the current sprint or the backlog. |
| 1.8.1 | 1.3.1 | 1.1 | 1.1 | 1.0.2 | 1.3.1 | 1.0 | not available | Superseded by orchestrator 1.9. Descriptions fixed so the skills can be uploaded to Claude. |
| 1.8 | 1.3.1 | 1.1 | 1.1 | 1.0.1 | 1.3 | 1.0 | not available | Superseded by orchestrator 1.8.1. Environment checks and project setup. Cannot be uploaded to Claude. |
| 1.7 | 1.3.1 | 1.1 | 1.1 | 1.0 | 1.3 | not available | not available | Superseded by orchestrator 1.8. Tests first, no project setup stage. |
| 1.6.1 | 1.3.1 | 1.1 | 1.1 | not available | 1.2 | not available | not available | Superseded by orchestrator 1.7. Works without the test stage. |
| 1.6.1 | 1.3.1 | 1.1 | 1.1 | not available | 1.1 | not available | not available | Superseded by code-generator 1.2. |
| 1.6 | 1.3.1 | 1.1 | 1.1 | not available | 1.0 | not available | not available | Superseded by orchestrator 1.6.1 and code-generator 1.1. |
| 1.5 | 1.3.1 | 1.1 | 1.1 | not available | not available | not available | not available | Superseded by orchestrator 1.6. Works for tickets only. |
| 1.4 | 1.3.1 | 1.1 | 1.1 | not available | not available | not available | not available | Superseded by orchestrator 1.5. |
| 1.4 | 1.3 | 1.1 | 1.1 | not available | not available | not available | not available | Superseded by ticket-writer 1.3.1. |
| 1.4 | 1.3 | 1.1 | 1.0 | not available | not available | not available | not available | Superseded by figma-design-analyzer 1.1. |
| 1.4 | 1.2 | 1.1 | 1.0 | not available | not available | not available | not available | Superseded by ticket-writer 1.3. |
| 1.3 | 1.2 | 1.1 | not available | not available | not available | not available | not available | Superseded by orchestrator 1.4. |
| 1.3 | 1.1 | 1.0 | not available | not available | not available | not available | not available | Superseded by ticket-writer 1.2 and design-analyzer 1.1. |
| 1.2 | 1.0 | not available | not available | not available | not available | not available | not available | Superseded by orchestrator 1.3. |
| 1.1 | 1.0 | not available | not available | not available | not available | not available | not available | Superseded by orchestrator 1.2. |
| 1.0 | 1.0 | not available | not available | not available | not available | not available | not available | Superseded by orchestrator 1.1. |

## How to upgrade a skill

1. Pull the latest version of the repository.
2. Read the entries below for every version between your current one and the latest. Follow each "Action required" line.
3. Rebuild the packages: `python3 AI/scripts/package.py`.
4. In Claude, delete the old version of the skill (Customize, then Skills), then upload the new ZIP from `AI/dist/`. In other AI tools, replace the pasted `SKILL.md` and reference files with the new ones. Step-by-step instructions for non-technical users are in `INSTALLATION.md`.
5. Start a new chat so the updated skill is loaded.

---

## codegen-orchestrator

### 1.11 (from 1.10)

Pull request: #13. Date: 2026-12-17.

**Added**
- Stage 5, validation: when stage 4 is approved the orchestrator asks whether to validate, asks once whether the code-generator may fix findings and commit and push to the ticket branch (up to 3 fix cycles, never `main`, never tests), and runs the `validator`.
- The fix loop: findings routed to `code-generator` go to the code-generator's fix mode, then a new validation round starts from check A. The loop stops and asks the user when the cycles are used, a finding needs the user, a finding repeats after a fix, or the checks cannot run. The options are another round with guidance, sending a test back to stage 3, a change request on the ticket, accepting a finding as a known deviation, or stopping.
- Handover: after a pass the orchestrator opens the pull request if there is none (with the user's approval of its title and description), gives the user the link, waits for the user to say it is merged, and moves the ticket to Done after the validator checks the merge.
- Jira status updates: To Do at creation, In Progress when stage 3 or 4 starts (it stays In Progress through fix cycles and while the validator runs), In Test when the validator has passed, Done after the merge. Each is reported in one line with the link. In manual mode the orchestrator says which status to set.
- The state block has a stage 5 block and a `Jira status` line. The environment check includes the `validator` skill.

**Breaking:** No. A workflow that stops after stage 4 runs as before, and stage 5 is optional.

**Action required**
- Upload the new orchestrator, the new `validator` and `code-generator` 1.4 together (delete the old ones first if they are already uploaded).

### 1.10 (from 1.9)

Pull request: #12. Date: 2026-12-17.

**Added**
- The full ticket is shown only in the preview before it is created. A later status change or sprint change is reported in one line: the new status (or sprint, or backlog) and the link to the ticket. A change to the ticket's content still needs approval and shows only the changed parts.

**Breaking:** No.

**Action required**
- Upload the new version (delete the old one first if it is already uploaded).

### 1.9 (from 1.8.1)

Pull request: #12. Date: 2026-12-17.

**Added**
- When a ticket is delivered in Jira mode, the orchestrator reads the board's active sprint (read-only) and asks whether the ticket goes into the current sprint or stays in the backlog. The preview shows the answer, and the ticket is created in that place (in the sprint at creation, or moved into it right after).
- The user can answer "always the current sprint" or "always the backlog" once. The orchestrator then stops asking for the rest of the workflow, still names the sprint in the preview, and records the choice in a new `Sprint placement` line of the state block.
- Manual mode asks the same question so that the state block is right.

**Breaking:** No. Existing workflows keep working. Without an active sprint the orchestrator offers the backlog.

**Action required**
- Upload the new version (delete the old one first if it is already uploaded).

### 1.8.1 (from 1.8)

Pull request: #10. Date: 2026-12-17.

**Changed**
- The `description` line in `SKILL.md` no longer contains angle brackets and is shortened from 1046 to 901 characters, so the skill can be uploaded to Claude (the upload is refused for XML-like tags and for descriptions over 1024 characters).

**Breaking:** No. The behavior is unchanged.

**Action required**
- Upload the new version (delete the old one first if it is already uploaded). Skills built from an earlier version cannot be uploaded to Claude.

### 1.8 (from 1.7)

Pull request: #9. Date: 2026-12-16.

**Added**
- "Environment readiness" (once, after the connector and delivery setup): asks whether the user also wants tests and code, then checks the stage skills (installed or not, and how to add them), how the AI reaches GitHub (connector, `gh` or `git`, attached files, or nothing, and what that allows), and the local tools when the user will run commands (Node 24.15 or later, npm, git). The result is recorded in the new `Environment` line of the state block.
- Stage P, project setup (`project-setup`, optional, on demand, once per project), in the stage registry, with "Stage P checks". Stages 3 and 4 do not start on a project that is missing or not ready unless the user accepts a stated gap.
- New handoff rule (project location, branch and the setup verdict go to the test and code stages) and new "What to avoid" entries (setting up test tools outside stage P, hand-written dependency lists that leave the lockfile out of step, `--force` or `--legacy-peer-deps`, starting a stage on a project that is not ready, claiming access or installed skills without checking).
- State template: the `Environment` line and a stage P block.

**Changed**
- "Starting stage 3": instead of telling the user to create the project or set up the test tools separately, the orchestrator offers stage P.
- Skill description mentions the environment checks and the setup stage.

**Breaking:** No. The numbered stages are unchanged. Stage P is optional and has no number.

**Action required**
- Replace the orchestrator with the new version, together with `project-setup` 1.0 and `test-writer` 1.0.1.

### 1.7 (from 1.6.1)

Pull request: #7. Date: 2026-12-16.

**Added**
- Stage 3, test writing (`test-writer`, optional): tests are written from the approved ticket before any code exists (test first). "Starting stage 3" asks whether to continue to tests and code, skips the stage when the spec says `tests: none`, and stops when the project has no test setup (the setup is a separate change made with the owner's approval).
- "Starting stage 4" and "Stage 3 checks": the approved tests go to the code generator, which never edits them; a test that contradicts the ticket sends the user back to stage 3.
- The state template has a stage 3 block (test writing) and a stage 4 block (code generation) with a `Tests from stage 3` line.
- Handoff rules: the ticket goes to `test-writer`; the ticket and the approved tests go to `code-generator`. Changing an approved ticket re-opens stage 3 first, and tests are re-approved before the code changes.
- New "What to avoid" entries: tests written outside stage 3 or from the code, code generator editing tests, setting up the test tools inside the workflow without approval.

**Changed**
- Code generation is now stage 4 (it was stage 3). The "Stage 3 checks" text moved to "Stage 4 checks" and now covers tests, lint and build.
- Skill description and registry text mention the test stage.

**Breaking:** No for tickets. The stage numbers in the state block changed. A workflow that is already in progress should be continued with the new block, or started again.

**Action required**
- Replace the orchestrator with the new version, together with `test-writer` 1.0 and `code-generator` 1.3.
- The project must have Vitest and Playwright set up (done for `Code/thesis-poc`) for stage 3 to run.

### 1.6.1 (from 1.6)

Commit: `3848490`. Date: 2026-12-06.

**Changed**
- Wording and examples in `SKILL.md` and the state template follow the new branch name `feature/<Jira key>-<title-slug>` (for example `feature/SCRUM-6-build-a-responsive-configurable-feature-cards-section-in-react`). The orchestrator does not create branches; it asks for the Jira key when the ticket has none and records the branch the code-generator uses.

**Breaking:** No.

**Action required**
- Replace the orchestrator with the new version, together with `code-generator` 1.1.

### 1.6 (from 1.5)

Commit: `3929ce5`. Date: 2026-12-06.

**Added**
- Stage 3, code generation (`code-generator`), in the stage registry. It is optional: after the ticket is approved and delivered, the orchestrator asks whether to continue. If the user wants the ticket only, the stage is `skipped` with the reason "ticket only".
- A "Starting stage 3" rule: ask where the existing project is, do not create a project, and do not start while the ticket has open questions.
- A "Stage 3 checks" rule: the stage is not approved while lint and build are unconfirmed, unless the user explicitly accepts unchecked code. The state block records which case applies. The checks may come from the skill itself, from the repository's automatic GitHub Actions run, or from the user.
- A branch rule for stage 3: generated code goes on `feature/<Jira key>` (for example `feature/SCRUM-6`) in the repository that holds the project, never on `main`. The orchestrator asks for the key if the ticket has none yet and records the branch in the state block.
- A stage 3 block in the workflow state template (project, plan, approved output, checks, skipped reason) and an example of a run that is waiting for the user to run the checks.
- Handoff rules: the approved ticket (both parts, with the Jira key) and the design summary go to `code-generator` unchanged; a changed ticket after code exists is a change request that needs the user's approval before stage 3 runs again.
- Four entries in "What to avoid": code outside stage 3 or before the ticket is approved, starting stage 3 without a project or with open questions, claiming code builds when the checks were not run, and committing or pushing without approval or putting generated code anywhere but its feature branch.

**Changed**
- The skill description mentions the optional code generation stage.
- The "later stages" note now lists only tests and documentation.
- The "What to avoid" rule against producing code before a stage exists now reads "documentation or tests before a stage for them exists, and code outside stage 3".

**Breaking:** No. Workflows that stop after the ticket behave as before; the only visible change is one extra question after the ticket is delivered. State blocks from 1.5 lack the stage 3 block; add it as `skipped` or `pending`.

**Action required**
- Replace the orchestrator with the new version. To use stage 3, also upload `code-generator` 1.0 and have an existing project ready. To run lint and build you need Node.js on your own computer, unless your AI platform has a shell where dependencies can be installed.

### 1.5 (from 1.4)

Commit: `42003aa`. Date: 2026-12-05.

**Added**
- A one-time connector setup at the start of every workflow, before the delivery setup. The orchestrator asks which delivery mode (Jira or manual) and which design tools (Miro, Figma, both, or none) are wanted, and checks only the connectors those answers need.
- A connector registry table in `SKILL.md`: for each connector, the skill that uses it, what it is needed for, and the fallback without it. Add a row to support a new connector.
- A read-only availability check, a table of connected and missing connectors, and guidance to connect any missing one (in Claude, the connect option from the connector directory; the user signs in). A missing connector is never mandatory: the user connects it and has it re-checked, or continues with the fallback.
- A late check: if a design from an unchecked tool turns up later in the run, that connector is checked then.
- A `Connectors` line in the workflow state block, with examples.
- Two entries in "What to avoid": claiming any connection without checking, and making a connector mandatory or asking for credentials to connect it.
- A "Requirements" section in the README listing the connectors and what happens without them.

**Changed**
- The Jira delivery setup no longer repeats the connector check. It relies on the result of the connector setup and falls back to manual mode if no Jira tool was found.
- The skill description mentions the connector check.

**Breaking:** No. Workflow state blocks from 1.4 lack the `Connectors` line; add it or let the orchestrator ask at the next checkpoint.

**Action required**
- Replace the orchestrator with the new version. No change is needed in the stage skills.

### 1.4 (from 1.3)

Commit: `2383c82`. Date: 2026-12-04.

**Added**
- Stage 1 now has one skill per design source. A rule for choosing it: a Figma link or Figma exports go to `figma-design-analyzer`; a Miro link, plain images or a pasted description go to `design-analyzer`. If the design is split across both, each runs in turn and both approved summaries go to the ticket stage.
- A "what to avoid" entry against running the wrong design skill for the source.

**Changed**
- The per-ticket design question now also asks where the design lives (Miro, Figma, exported images, or none).
- The stage 1 registry row lists both skills. The state template shows which skill ran, and the source can be a Figma link.
- The handoff rule and the read-only rule cover Figma.

**Breaking:** No. Workflows that use only Miro or no design behave as before.

**Action required**
- Replace the orchestrator and upload `figma-design-analyzer` 1.0. To let it read Figma files, connect the Figma connector. Without it, the skill asks for exported images, a PDF, or a text description.

### 1.3 (from 1.2)

Commit: `0664e8c`. Date: 2026-12-03.

**Added**
- An optional first stage, design analysis (`design-analyzer`), in the stage registry. The registry table gains an "Optional" column.
- For every ticket, the orchestrator asks whether a design exists (a Miro board link, exported images, or none). If the user says none, the stage is marked `skipped` with a reason and the workflow goes straight to the ticket stage.
- A new `skipped` status for optional stages, and a new core rule that optional stages need an explicit answer and are never made mandatory.
- Handoff of the approved design summary to `ticket-writer` as an additional input.
- Two entries in "What to avoid": making the design stage mandatory or skipping it without asking, and changing anything on a Miro board.

**Changed**
- The ticket stage is now stage 2 (it was stage 1). The state template shows both stages and has examples with a design and without one.
- The skill description mentions the optional design stage.
- "Before stage 1" became "Before the first stage" in the delivery setup and board check.
- Fixed a misplaced bullet in the Jira delivery setup: the option for where the AI spec goes had been nested under the lookup fallback.

**Breaking:** No change in behavior for work without a design. Workflow state blocks written under 1.2 call the ticket stage "Stage 1"; relabel it "Stage 2" and add a "Stage 1 - Design analysis" block marked `skipped`.

**Action required**
- Replace the orchestrator, and also upload `ticket-writer` 1.1 and `design-analyzer` 1.0. `ticket-writer` 1.0 still works with orchestrator 1.3 but ignores the design summary.
- To let `design-analyzer` read Miro boards, connect the Miro connector. Without it, the skill asks for exported images, a PDF, screenshots, or a text description.

### 1.2 (from 1.1)

Commit: `e56d35c`. Date: 2026-12-03.

**Changed**
- Jira delivery setup no longer asks the user to type the project key and other values. It looks up the accessible sites, the projects the user can create issues in, and the project's issue types with read-only Jira calls, and lets the user pick. If only one option exists, the user confirms it.
- If a lookup fails or returns nothing, the orchestrator tells the user and asks for the value directly, as in 1.1.
- Labels, components, epic or parent, and assignee are asked about only if the user wants them.

**Breaking:** No. The board check, delivery step, and state block are unchanged.

**Action required**
- Replace the orchestrator with the new version. No change is needed to `ticket-writer`.
- In Claude, the Atlassian connector must be connected for the lookups to work. Without it, the orchestrator falls back to manual mode or typed values.

### 1.1 (from 1.0)

Commit: `3ae1bce`. Date: 2026-12-03.

**Added**
- One-time delivery setup at the start of the workflow: connect to Jira or deliver tickets manually. The choice can be changed at any time.
- Jira board check (Jira mode, read-only): choose the board, then verify it has the statuses To Do, In Progress, In Test and Done. Gaps must be resolved, mapped, or explicitly accepted before any ticket is created. The required statuses are listed in a table in `SKILL.md` and can be edited.
- Delivery step after each approved ticket. In Jira mode it previews the issue, waits for approval, creates it, records the key, and fills the real key into the AI spec's `ticket.id`. In manual mode it presents two copy-ready blocks and optionally asks for the Jira key.
- Two new core rules: never write to Jira without approval, and never handle credentials.
- New workflow state fields: delivery mode, Jira target, board check result, and Jira key per stage.

**Changed**
- The skill description now mentions delivery and the board check.
- The "What to avoid" list gained entries for Jira writes without approval, creating tickets before the board check, and changing boards or workflows.

**Breaking:** No.

**Action required**
- Replace the orchestrator with the new version. No change is needed to `ticket-writer`.
- Workflows already in progress under 1.0 can continue. Their state blocks lack the new fields; add `Delivery mode: manual` and `Board check: n/a` to keep them consistent, or let the orchestrator ask the delivery question at the next checkpoint.
- To use Jira mode, the Atlassian connector (or an equivalent Jira tool) must be connected in your AI platform.

### 1.0

Commit: `6462c93`. Date: 2026-12-03.

Initial release. Runs stages in order from a stage registry, enforces manual approval checkpoints, and keeps a visible workflow state block. Stage 1 is `ticket-writer`.

---

## ticket-writer

### 1.3.1 (from 1.3)

Commit: `d1305ec`. Date: 2026-12-04.

**Changed**
- Wording only. The skill description lists the new Part 1 order (scenarios last), and the description and Step 1 name both design skills, `design-analyzer` and `figma-design-analyzer`, as sources of the design summary.

**Breaking:** No.

**Action required**
- Replace the skill with the new version if you want the corrected description.

### 1.3 (from 1.2)

Commit: `2383c82`. Date: 2026-12-04.

**Changed**
- Part 1 section order. The Scenarios section moves from after the Description to the end of Part 1, after Open questions and directly before Part 2. The new order is Summary, Description, Acceptance criteria, Dev notes, QA notes, Assumptions, Open questions, Scenarios.
- The ticket template and the worked example follow the new order.

**Breaking:** No. The content, the IDs (Scenario n, AC-n, SC-n, REQ-n) and Part 2 are unchanged; only the position of one section moves. Tickets created under 1.2 stay valid and need no edits. Acceptance criteria still refer to scenarios by number, now before the scenarios appear.

**Action required**
- Replace the skill with the new version.

### 1.2 (from 1.1)

Commit: `85bdaf9`. Date: 2026-12-04.

**Added**
- A test-approach question asked on every run: whether the ticket needs automated tests (which kinds and framework) or none with manual verification. The answer is never reused from an earlier ticket and never assumed.
- `tests: none` is allowed in the AI spec when the user chose no automated tests for the ticket. QA notes then say the scenarios are verified manually.
- A consistency check that the `tests` section matches the chosen test approach.
- Design summary items marked `[user answer]` are treated as confirmed facts.

**Changed**
- Schema rule 7 ("Tests mirror scenarios") now has the `tests: none` exception.

**Breaking:** No. Existing tickets stay valid. Workflows that relied on the skill not asking about tests will now get one extra question per ticket.

**Action required**
- Replace the skill with the new version. Consumers of the AI spec must accept `tests: none`.

### 1.1 (from 1.0)

Commit: `0664e8c`. Date: 2026-12-03.

**Added**
- An optional input: the approved design summary from `design-analyzer`. Behavior taken from it cites design items (D-n). Items the summary marks as inferred, and gaps it lists, become assumptions or open questions. The skill never adds screens, elements or flows that are not in the design.
- An optional `context.design_refs` field in the AI spec, and a traceability rule (rule 9) in the schema. Requirements may cite D-n IDs in `covers`. `spec_version` stays `1.0` because the field is optional.
- A consistency check that behavior taken from a design cites its design items.

**Changed**
- The skill description mentions the design summary input.
- Without a design summary the skill works from the requirements alone and never asks for a design.

**Breaking:** No. Existing tickets and AI specs stay valid; the new field is optional.

**Action required**
- Replace the skill with the new version. Consumers of the AI spec can ignore `design_refs` if they do not need it.

### 1.0

Commit: `6462c93`. Date: 2026-12-03.

Initial release. Turns requirements and designs into a Jira-ready ticket with a human-readable part (Given/When/Then scenarios, acceptance criteria, dev notes, QA notes) and an AI-readable YAML spec. Includes a consistency check and a mandatory approval checkpoint.

---

## project-setup

### 1.0

Pull request: #9. Date: 2026-12-16.

**Added**
- First version. Stage P (optional, on demand, once per project): audits a Next.js App Router project against a checklist, guides the creation of a new project, writes the missing config and example test files on a setup branch after approval, hands the user the install and check commands, and reports a ready or not-ready verdict. Two checkpoints (the audit and plan, then the result).
- `references/project-requirements.md`: the checklist (runtime, application, test tools, repository and checks, proof that it works).
- `references/setup-files.md`: new-project guide, file contents (`.nvmrc`, `engines`, scripts, Vitest and Playwright config, example tests, `.gitignore` entries, the checks workflow template), the commands, and the GitHub settings the owner sets.
- `references/setup-report-template.md`: the audit, plan and report formats.

**Breaking:** Not applicable (new skill).

**Action required**
- Upload `project-setup.zip` (built by `python3 AI/scripts/package.py`) next to the other skills. Use it with orchestrator 1.8.

## test-writer

### 1.0.2 (from 1.0.1)

Pull request: #10. Date: 2026-12-17.

**Changed**
- The `description` line in `SKILL.md` no longer contains angle brackets, so the skill can be uploaded to Claude (the upload is refused for XML-like tags and for descriptions over 1024 characters).

**Breaking:** No. The behavior is unchanged.

**Action required**
- Upload the new version (delete the old one first if it is already uploaded). Skills built from an earlier version cannot be uploaded to Claude.

### 1.0.1 (from 1.0)

Pull request: #9. Date: 2026-12-16.

**Changed**
- Step 1 points to the `project-setup` skill (stage P in the orchestrator) when the project has no Vitest or Playwright setup, instead of only saying that it is a separate change.

**Breaking:** No.

**Action required**
- Replace the skill with the new version.

### 1.0

Pull request: #7. Date: 2026-12-16.

**Added**
- First version. Stage 3 (optional): writes the automated tests for an approved ticket before the code exists. Reads the spec, the project's test setup (Vitest with React Testing Library, and Playwright), maps every acceptance criterion to a test or a stated manual check, shows a plan (checkpoint 1), writes only test files on the ticket's branch, and reports an AC coverage table and the contract for the code generator (checkpoint 2).
- `references/testing-conventions.md`: spec-first rules, the choice of layer for each AC, traceability, React Testing Library, Vitest and Playwright rules, cases that are usually missed, what the skill must not do, and the project's test-related facts.
- `references/test-report-template.md`: the plan and report formats.

**Breaking:** Not applicable (new skill).

**Action required**
- Upload `test-writer.zip` (built by `python3 AI/scripts/package.py`) next to the other skills. Use it with orchestrator 1.7 and `code-generator` 1.3. The project needs Vitest and Playwright set up.

## validator

### 1.0.1 (from 1.0)

Pull request: #14. Date: 2026-12-17.

**Changed**
- Check A now says that the CI annotations carry the Vitest result (counts and failed test names) as well as the Playwright result. This relies on the new "Report the Vitest result" step in `.github/workflows/code-checks.yml`, which is in the same pull request.
- If a result has no count (for example because a repository still has the older workflow), the validator says so instead of inventing a number.

**Breaking:** No. The behavior is the same.

**Action required**
- Upload the new version (delete the old one first if it is already uploaded). In another repository, copy the updated `code-checks.yml` too, or the Vitest count stays unavailable.

### 1.0 (new)

Pull request: #13. Date: 2026-12-17.

**Added**
- A new skill for stage 5 with three checks in a fixed order (automatic checks, the workflow's own standards, acceptance criteria), numbered findings with a route, the review handover and the merge check. It never edits files, commits or changes Jira.

**Breaking:** No. It is a new, optional stage.

**Action required**
- Upload the `validator` ZIP. It reads the `code-generator`'s rule files, so install that skill too. If they are missing the validator stops and tells you.

## code-generator

### 1.4 (from 1.3.1)

Pull request: #13. Date: 2026-12-17.

**Added**
- Fix mode: applies the validator's findings that are routed to the code-generator, on the existing ticket branch, without a plan checkpoint (the orchestrator holds the user's approval for the loop), with the smallest change that reaches each required outcome. It never changes tests, never adds features, configuration or dependencies, and reports each finding as fixed or not fixed with the reason.
- The `description` now mentions the fix mode and says the skill commits or pushes only with approval.

**Breaking:** No. The normal stage works as before.

**Action required**
- Upload the new version (delete the old one first if it is already uploaded).

### 1.3.1 (from 1.3)

Pull request: #10. Date: 2026-12-17.

**Changed**
- The `description` line in `SKILL.md` no longer contains angle brackets, so the skill can be uploaded to Claude (the upload is refused for XML-like tags and for descriptions over 1024 characters).

**Breaking:** No. The behavior is unchanged.

**Action required**
- Upload the new version (delete the old one first if it is already uploaded). Skills built from an earlier version cannot be uploaded to Claude.

### 1.3 (from 1.2)

Pull request: #7. Date: 2026-12-16.

**Added**
- The skill is stage 4 and works from the tests written by the `test-writer` stage when that stage ran: it reads the test files and the approved report, lists the tests to satisfy in the plan, and meets the contract the tests set (import paths, export names, props, texts, Component Catalog slug and title).
- Step 5 runs the project's `npm test` and `npm run test:e2e` (the ones that exist) before the build, and the report shows the test results next to lint and build.
- Report and plan templates: a "Tests to satisfy" line, and a "Tests from the test stage" check.

**Changed**
- The skill never writes or edits tests. It must not edit, skip, delete or loosen a test to make it pass, and a test that seems wrong is reported to the user. Before, the skill left the spec's tests as "pending for the tests stage".
- If the test stage did not run, the skill behaves as before and the report says so.
- If the test stage ran, the branch already exists with the tests on it, and the skill switches to it.
- "Left for later stages" names validation and documentation.

**Breaking:** No. Without tests, the skill works as in 1.2.

**Action required**
- Replace the skill with the new version, together with orchestrator 1.7 and `test-writer` 1.0.

### 1.2 (from 1.1)

Commit: `75486b8`. Date: 2026-12-06.

**Added**
- Every UI component the skill creates is registered in the project's Component Catalog: one entry is added to the registry file `src/components/ComponentCatalog/catalogEntries.tsx`, with the component's sample data. The component then appears on the catalog page at `/component-catalog`.
- A question in the plan for each UI component: "Should I also create a page just for `<Component>` at `/component-catalog/<slug>`? (yes or no)". The answer sets the entry's `hasOwnPage`. The page itself needs no new route file, because a dynamic route serves every entry that has its own page. No answer is treated as no, and the report states the value used.
- A new reference file, `references/component-catalog.md`: where the catalog lives, the entry type, what is registered (UI components only, not pages, layouts, hooks, utilities or data files), how to add an entry, and what to do when the project has no catalog (ask, then build it to the described contract).
- A "Component Catalog" table and the question in the plan template, and a "Where to see it" section in the report template.
- Step 1 checks that the project has the catalog when the ticket creates a UI component.

**Changed**
- The rule "if the ticket gives no page that renders the new component, say where it is not used" is replaced: the catalog is where a new component is shown, and other existing pages are not edited unless the spec lists them.
- The skill description mentions the catalog.

**Breaking:** No for the skill. The project must have the catalog for the registration step; it was added to `Code/thesis-poc` on the branch `feature/SCRUM-0-component-catalog-page`. A project without it gets the question "create it?" from the skill.

**Action required**
- Replace the skill with the new version. Merge the catalog branch into `main` of the project before running the skill on a ticket, so that ticket branches created from `main` contain it.

### 1.1 (from 1.0)

Commit: `3848490`. Date: 2026-12-06.

**Changed**
- The ticket branch is named `feature/<Jira key>-<title-slug>` instead of `feature/<Jira key>`. The key keeps its Jira spelling. The slug is the ticket title (`ticket.title`) in lowercase, using Latin letters and digits only (accents removed), with every run of other characters replaced by a single hyphen and none at the start or end. Example: `feature/SCRUM-6-build-a-responsive-configurable-feature-cards-section-in-react`. If the title is not in Latin script, the skill asks for a short English title.
- The plan shows the exact branch name so the user can change it before the branch is created.
- The plan and report templates, and the examples, use the new name.

**Breaking:** No. The checks workflow matches every `feature/**` branch, so it needs no change for the new name (it was changed in the same commit for another reason: it no longer has a path filter, so it can be a required check on `main`). A branch that was already created under 1.0 as `feature/<Jira key>` still works; rename it only if you want it to match the new pattern.

**Action required**
- Replace the skill with the new version.

### 1.0

Commit: `3929ce5`. Date: 2026-12-06.

Initial release. Stage 3 (optional) of the workflow. Turns an approved ticket into code in an existing project.

- Reads the project first (`AGENTS.md`, `package.json`, `tsconfig.json`, the existing `src/` folders) and asks only when the project and the spec's stack disagree.
- Stops and sends the user back to the ticket stage if the spec has open questions, no file list, or depends on something that does not exist.
- Checkpoint 1: a plan of files (with requirement IDs), Server or Client choice per component, BEM blocks, new dependencies and exclusions. Nothing is written before approval.
- Writes only the planned files. No tests, no documentation, no unplanned config changes, no new dependencies without approval, no commits without approval.
- Follows two reference files: `nextjs-conventions.md` (from the official Next.js documentation and the project owner's notes) and `css-bem-conventions.md` (BEM with CSS Modules).
- Puts all generated code on a branch named `feature/<Jira key>` (for example `feature/SCRUM-6`), created from an up-to-date `main` after the plan is approved. It asks for the key if the ticket has none and never invents one. Nothing is written to `main`.
- Runs `npm run lint` and `npm run build`. When it cannot run them, it relies on the repository's automatic checks (the GitHub Actions workflow `.github/workflows/code-checks.yml`, which runs on every push to a `feature/**` branch), or gives the user the exact commands. It reads the run's result if it has GitHub access, otherwise asks the user to say "green" or paste the failing log, fixes and repeats. Checks are labeled "not run here", "CI" or "reported by the user" and never "passed" without a real result.
- Checkpoint 2: a report with a requirement coverage table, check results, assumptions, deviations and what is left for later stages.

`ticket-writer` 1.3.1 produces the AI spec it reads. It needs no change. Not yet tested on a ticket.

The repository also gains `.github/workflows/code-checks.yml`. It is not part of any skill package. It must exist on `main` so that feature branches created from `main` include it.

**Breaking:** Not applicable (first release).

**Action required**
- Upload `code-generator` and use it with `codegen-orchestrator` 1.6. Without the orchestrator, give it an approved ticket and the project location directly.
- Pull the repository so that `.github/workflows/code-checks.yml` is present, and make sure GitHub Actions is enabled for the repository.

---

## figma-design-analyzer

### 1.1 (from 1.0)

Commit: `d1305ec`. Date: 2026-12-04.

Changes from the first live test on a Figma frame (a three-card "Features" section).

**Added**
- A working order of reads (structure, screenshot, variables, comments, design details) and a note to open a session first when the Figma connector asks for one. The session records the work and does not change the file.
- A rule to use the structure tool's node IDs as locations. The code-style design-details output labels nodes with the IDs of their main components, which are not the nodes in the frame.
- Comments are read, and only those that change the design's meaning are listed.
- A rule to write "none" when variables or comments come back empty.
- "No flows readable" is always listed as a gap unless the user describes the flows, because the tools used do not expose prototype connections.

**Changed**
- The generated-code rule now says what to do with the design-details tool's own instructions: follow its loading rule, do not copy or download anything from the code, and ignore its instructions to implement the design.

**Breaking:** No. The summary format is unchanged.

**Action required**
- Replace the skill with the new version.

### 1.0

Commit: `2383c82`. Date: 2026-12-04.

Initial release. A stage 1 skill (optional stage) that analyzes a Figma design (a file, page or frame link, or exported images) and produces the same design summary as `design-analyzer`, with Figma node IDs as locations and `[figma D-n]` markers. Adds an optional "Design tokens and styles" section, records component variants as states, and flags hidden layers, detached components, draft frames and placeholder text. Read-only on Figma: it never uses tools that create or generate content, never adds comments, and does not copy generated code into the summary.

`ticket-writer` 1.2 accepts its summaries without changes; it ignores the optional tokens section.

It was written before the Figma connector was connected, from the connector's tool list. The first live test followed in the same session; see 1.1.

---

## design-analyzer

### 1.1 (from 1.0)

Commit: `85bdaf9`. Date: 2026-12-04.

**Added**
- A third provenance marker, `[user answer]`, for facts the user stated during the run. User answers are decided per run and never carried over from an earlier ticket.

**Changed**
- The summary template and quality bar mention the new marker.

**Breaking:** No. Summaries with only `[board D-n]` and `[inferred]` markers stay valid.

**Action required**
- Replace the skill with the new version. Use `ticket-writer` 1.2 so `[user answer]` items are treated as confirmed.

### 1.0

Commit: `0664e8c`. Date: 2026-12-03.

Initial release. An optional stage that analyzes a design (a Miro board, exported images or screenshots, or a pasted description) and produces a structured design summary: numbered design items (D-n), screens and components, flows, data, rules and text, non-visible design, gaps, assumptions and open questions. Every statement is marked as taken from the board or inferred. It is read-only on Miro, never invents design elements, flags personal data instead of copying it, and has a mandatory approval checkpoint.

---

## Template for new entries

Copy this under the skill's heading, newest version first.

```
### X.Y.Z (from A.B.C)

Commit: `<short hash>`. Date: YYYY-MM-DD.

**Added**
- ...

**Changed**
- ...

**Removed**
- ...

**Breaking:** Yes or No. If yes, say exactly what breaks.

**Action required**
- What users must do to upgrade, or "None".
```
