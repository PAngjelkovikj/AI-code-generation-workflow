# Workflow state template

Show this block at the start of the workflow and at every checkpoint. Update it as stages change status.

Status values: `pending`, `in progress`, `awaiting approval`, `approved`, `needs changes`, `skipped` (optional stages only, with a reason).

Delivery mode values: `jira` or `manual`.

```
WORKFLOW STATE
Project: <short project name>
Started: <date>
Connectors: <one entry per connector that applies, as "name: connected" or "name: missing, using fallback (<fallback>)", or "none needed">
Delivery mode: <jira | manual>
Jira target: <site, project key, board, issue type, AI spec placement - or "n/a" in manual mode>
Sprint placement: <ask for each ticket | always current sprint | always backlog - or "n/a" in manual mode>
Board check: <passed | gaps accepted (list) | mapped (list) | not run - or "n/a" in manual mode>
Environment: <stage skills: all installed | missing (list)>; <GitHub access: connector | gh and git | files only | none, and what that allows>; <local tools: Node version reported | not needed | not checked>

Stage 1 - Design analysis (<design-analyzer | figma-design-analyzer>, optional): <status>
  Source: <Miro link, Figma link, or file names, or "none">
  Approved output: <design summary title, or "none yet">
  Skipped because: <reason, only if skipped>
  Open questions: <list, or "none">

Stage 2 - Requirements to ticket (ticket-writer): <status>
  Approved output: <ticket title, or "none yet">
  Jira key: <key and link, "pending", or "n/a">
  Open questions: <list, or "none">

Stage P - Project setup (project-setup, optional, on demand): <status | not needed>
  Project: <folder or repository, or "not set">
  Audit: <ready | not ready (items missing) | not run>
  Setup branch: <feature/<Jira project key>-0-<explanation>, or "n/a">
  Checks: <lint, tests, build and browser tests: passed | failed | not run here | reported by the user | CI>
  Open questions: <list, or "none">

Stage 3 - Test writing (test-writer, optional): <status>
  Project: <folder or repository, or "not set">
  Branch: <feature/<Jira key>-<title-slug>, or "not set">
  Plan: <approved | pending>
  Approved output: <test files and the acceptance criteria coverage (tests and manual checks), or "none yet">
  Checks: tests not run, expected to fail until stage 4
  Skipped because: <reason, only if skipped, for example "ticket says tests none" or "ticket only">
  Open questions: <list, or "none">

Stage 4 - Code generation (code-generator, optional): <status>
  Project: <folder or repository, or "not set">
  Branch: <feature/<Jira key>-<title-slug>, or "not set">
  Plan: <approved | pending>
  Tests from stage 3: <n tests, or "none: stage 3 skipped">
  Approved output: <files created or changed, or "none yet">
  Checks: <tests, lint and build: passed | failed | not run here (waiting for CI or for the user) | passed or failed (CI) | reported by the user | accepted unchecked>
  Skipped because: <reason, only if skipped, for example "ticket only">
  Open questions: <list, or "none">

Stage 5 - Validation (validator, optional): <status>
  Round: <n, or "not started"> on commit <short SHA>
  Fix loop: <not asked | approved for up to 3 cycles (commit and push to the ticket branch) | declined>; cycles used: <0 to 3>
  Checks: <A automatic checks | B standards | C acceptance criteria: passed, findings or skipped for each>
  Findings left: <ids and routes, or "none">
  Accepted deviations: <list, or "none">
  Pull request: <link, or "none yet">; merged: <yes | no | not yet checked>
  Skipped because: <reason, only if skipped>
  Open questions: <list, or "none">

Jira status: <To Do | In Progress | In Test | Done | n/a in manual mode>

(Add one block per registered stage.)

Next action: <what happens next and who needs to act>
```

## Example (Jira mode, with a design)

```
WORKFLOW STATE
Project: Password reset feature
Started: 2026-12-03
Connectors: Jira: connected; Miro: connected
Delivery mode: jira
Jira target: Project PWD, board "PWD board", issue type Story, AI spec in description code block
Sprint placement: always current sprint
Board check: passed (To Do, In Progress, In Test, Done all present and on the board)
Environment: stage skills: all installed; GitHub access: files only (cannot push or read check results); local tools: not needed

Stage 1 - Design analysis (design-analyzer, optional): approved
  Source: Miro board, frame "Password reset"
  Approved output: Password reset design summary
  Open questions: none

Stage 2 - Requirements to ticket (ticket-writer): awaiting approval
  Approved output: none yet
  Jira key: pending
  Open questions: Should reset links expire after 15 or 60 minutes?

Stage 3 - Test writing (test-writer, optional): pending
  Project: not set
  Branch: not set
  Plan: pending
  Approved output: none yet
  Checks: n/a
  Open questions: none

Stage 4 - Code generation (code-generator, optional): pending
  Project: not set
  Branch: not set
  Plan: pending
  Tests from stage 3: none yet
  Approved output: none yet
  Checks: n/a
  Open questions: none

Stage 5 - Validation (validator, optional): pending
  Round: not started
  Fix loop: not asked; cycles used: 0
  Pull request: none yet; merged: no

Jira status: To Do

Next action: User to answer the open question and approve or request changes to the ticket draft.
```

## Example (stage 3 approved, stage 4 waiting for the checks)

```
Stage 3 - Test writing (test-writer, optional): approved
  Project: Code/thesis-poc (Next.js, TypeScript, Vitest and Playwright)
  Branch: feature/PWD-12-allow-users-to-reset-their-password-by-email
  Plan: approved
  Approved output: 2 test files; 9 of 10 acceptance criteria have tests, AC-8 is a manual check
  Checks: tests not run, expected to fail until stage 4
  Open questions: none

Stage 4 - Code generation (code-generator, optional): awaiting approval
  Project: Code/thesis-poc (Next.js, TypeScript, CSS Modules)
  Branch: feature/PWD-12-allow-users-to-reset-their-password-by-email (pushed with the user's approval)
  Plan: approved
  Tests from stage 3: 14 tests
  Approved output: none yet (5 files written, not yet approved)
  Checks: not run here (waiting for the GitHub Actions run on the branch)
  Open questions: none

Next action: User checks the GitHub Actions run (tests, lint and build) for feature/PWD-12-allow-users-to-reset-their-password-by-email and says it is green or pastes the failing log.
```

## Example (manual mode, no design)

```
WORKFLOW STATE
Project: Password reset service
Started: 2026-12-03
Connectors: Jira: missing, using fallback (manual copy); design tools: none needed
Delivery mode: manual
Jira target: n/a
Sprint placement: n/a
Board check: n/a
Environment: stage skills: ticket-writer installed, test-writer and code-generator not needed (ticket only); GitHub access: none; local tools: not needed

Stage 1 - Design analysis (design-analyzer, optional): skipped
  Source: none
  Approved output: none
  Skipped because: backend service, no design exists
  Open questions: none

Stage 2 - Requirements to ticket (ticket-writer): approved
  Approved output: Add a password reset endpoint
  Jira key: pending (user will paste it back after creating the issue)
  Open questions: none

Stage 3 - Test writing (test-writer, optional): skipped
  Project: n/a
  Branch: n/a
  Skipped because: ticket only
  Open questions: none

Stage 4 - Code generation (code-generator, optional): skipped
  Project: n/a
  Branch: n/a
  Skipped because: ticket only
  Open questions: none

Next action: User copies the two ticket blocks into Jira and optionally shares the issue key.
```
