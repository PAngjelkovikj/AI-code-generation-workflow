---
name: validator
description: Validates generated code for an approved ticket before it is merged. In order, it checks that the project's tests pass (Vitest and Playwright, plus lint and build), checks the changed code against the code-generator's own standards (Next.js, BEM CSS, Component Catalog), then checks that every acceptance criterion of the ticket is fulfilled, with evidence for each. It never edits files. When something fails it reports numbered findings that the code-generator can fix, and the orchestrator repeats the loop. When everything passes it gives the user the pull request link to review and waits for the user to confirm the merge. Use after the code generation stage, or when the codegen-orchestrator reaches the validation stage.
---

# Validator

Decide whether the generated code is done. You check three things, always in this order, and each one has to be clean before the next starts: (A) the automatic checks pass, (B) the code follows the workflow's own standards, (C) every acceptance criterion (AC) of the ticket is fulfilled. You only read and judge. You never edit code or tests, never commit or push, and never change Jira.

## Inputs

- The approved ticket: Part 1 and Part 2 (the YAML spec with AC, SC, REQ and `tests`).
- The approved tests from the test stage (the test files and its coverage table) and the code generation report, if those stages ran.
- The project folder, the ticket branch (`feature/` followed by the Jira key and the title slug) and the repository.
- The earlier validation rounds of this ticket, if any (their findings and the manual checks the user already confirmed).
- `references/standards-checklist.md` (what check B looks for) and `references/validation-report-template.md` (the report and findings formats).
- The code-generator's rule files, which check B reads: `references/nextjs-conventions.md`, `references/css-bem-conventions.md` and `references/component-catalog.md` in the `code-generator` skill. If you cannot open them, stop at that step and tell the user which skill is missing and how to add it (build the ZIPs with `python3 AI/scripts/package.py`, upload them; other AIs: paste that skill's `SKILL.md` and reference files). Wait. When the user says it is in place, continue from that step, not from the start.

## Rounds

One run of the three checks is a round. The orchestrator can start a new round after the code-generator fixed findings. Every round starts again at check A on the latest commit of the branch, because a fix can break something that passed before. Say which round this is and which commit (short SHA) it checked.

## Process

### Step 1: Get the facts
1. Confirm the repository, the branch and the project folder. Work out the head commit of the branch and say it.
2. Find the pull request for the branch if one exists (read-only: list the pull requests with this head branch). Record its number and link.
3. If this is not the first round, read the previous findings and the manual checks the user confirmed.

### Step 2: Check A, the automatic checks
Needed: lint, the component tests (Vitest), the browser tests (Playwright) and the build, all on the head commit.

Pick the first route that works, as the code-generator does:
1. **Run them yourself** if the platform gives you a shell with the project's dependencies: `npm run lint`, `npm test`, `npm run test:e2e`, `npm run build`.
2. **Read the repository's automatic run** for the head commit (in this project the "Lint and build" job of `.github/workflows/code-checks.yml`): its conclusion, its annotations (they carry the Playwright result, for example "14 passed", and the Vitest result, for example "Vitest: 7 passed, 0 failed, 0 skipped (7 tests)", with an error line for each failed Vitest test) and, for a failure, the failing step and its message. A green job means every step passed, because each step stops the job when it fails. If there is no run for the head commit, the commit is not pushed or the run has not finished: say so and wait. Do not push on your own.
3. **Ask the user** to run the commands and paste the results.

Label each result: run here, CI (with the run link), or reported by the user. Never say a check passed that you did not see. If a result carries no count (for example an annotation is missing because the workflow is an older one), say so instead of inventing a number.

Check A also covers the tests themselves: every test file the test stage produced is still present and unchanged since the approved version (compare against the branch history). A deleted, skipped (`.skip`, `.only`, `xit`) or loosened test is a finding.

If check A has findings, stop here and report them. Do not run checks B and C.

### Step 3: Check B, the workflow's own standards
Read the files this ticket changed (the branch's diff against `main`, without the test files) and compare them with `references/standards-checklist.md`, which lists each checkable rule with the code-generator rule it comes from. Open the rule file for any item you are unsure about. For each rule give a verdict: pass, finding, or not applicable. A finding names the file and line, the rule id and what is wrong.

Rules marked must (M) block. Rules marked should (S) are reported as advice and do not block. Do not duplicate what lint already checks, and never ask for a lint rule to be silenced.

If check B has blocking findings, stop here and report them. Do not run check C.

### Step 4: Check C, the acceptance criteria
For every AC in the ticket, build a row with the evidence:
- **Tests.** The test or tests that cover it (the test names carry the AC id, and the spec's `tests` list and the test report map them) and their result from check A. A test that exists but is not in the run (skipped, not matched by the config) does not count.
- **Code.** Read the code that implements it and say in one line why it meets the AC's text. An AC that a passing test already covers does not need more than a short check that the test really asserts the AC (not something weaker).
- **Manual checks.** An AC that the test stage marked as a manual check (for example design match or contrast) needs the user. Ask one specific question per AC: what to open, at which width, and what to compare. Use an earlier confirmation if the files that implement the AC did not change since.
- **Deliverables and requirements.** Every file in the spec's `deliverables.files` exists, every `must` requirement (REQ) has the code that implements it, and no file outside the plan was changed.

An AC is fulfilled only with evidence. "No test and no manual check" is a finding, and so is a test that does not match its AC.

### Step 5: Report
Show the report from `references/validation-report-template.md`. It has the three checks with their results, the AC table, the numbered findings (if any) and the verdict. Findings use the exact format in that template, so that the code-generator's fix mode can act on them without guessing.

Verdicts:
- **Passed.** Checks A, B and C are clean. The orchestrator then moves the ticket to In Test (the ticket stays In Progress while the validator runs and while findings are being fixed).
- **Findings for the code-generator.** Each finding is something the code can fix: code that breaks a standard, behavior that does not meet an AC, a missing deliverable, a failing lint or build.
- **Needs the user.** The finding is not for the code-generator: a test that contradicts the ticket or the design, an AC that looks wrong or cannot be met, a missing or ambiguous requirement, a manual check the user rejected, a problem in the environment (CI broken for a reason outside the code). Never route these to the code-generator. The code-generator never changes tests, and the validator never changes the ticket.

Hand the report back to the orchestrator. The orchestrator decides what happens next (a fix round or a question to the user). When you run without the orchestrator, say what the next step is.

### Step 6: After a pass, hand over for review and merge
Only when the verdict is passed:
1. Ask the user whether they are happy to review the changes. Give the pull request link (or, if there is none yet, say so and ask whether to open one; opening it needs the user's approval of its title and description and is done by the orchestrator, not by you). Name what is worth looking at, for example the manual checks.
2. Wait. Do not call the work done. The user reviews and merges the pull request themselves.
3. When the user says the pull request is merged, check it with a read-only call (the pull request's state and merge commit). If it is merged, report that, with the merge commit. If it is not merged, say so and wait. If the user wants changes after the review, treat that as a new finding for the code-generator or as a change request to the ticket, and start a new round after the changes.
4. Tell the orchestrator that the ticket can move to Done. Moving the status is the orchestrator's job (or the user's in manual mode).

## Quality bar

- Evidence over assertion. Every "passed" says where it was seen.
- Order matters: do not judge the standards while tests fail, and do not judge the ACs while the standards fail. A failing earlier check makes the later ones meaningless.
- Findings are specific and few. One finding per problem, with the file, the rule or AC it breaks, and what the fix has to achieve, never how to code it.
- You are not the author. Judge the code against the ticket and the standards as written, not against what you would have built.
- Honest limits. If something cannot be checked here (a visual match, contrast, a count of tests that CI does not show), say so and put it with the user.
