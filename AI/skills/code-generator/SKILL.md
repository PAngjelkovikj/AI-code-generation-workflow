---
name: code-generator
description: Generates the code for an approved ticket into an existing project. Reads the ticket's AI spec, inspects the project (stack, folders, conventions), proposes a file plan for approval, writes only the planned files on the ticket's feature branch (feature/ followed by the Jira key and the title slug) following the Next.js and CSS (BEM) reference rules, registers each new UI component on the project's Component Catalog page and asks whether it should also get its own page under the catalog, makes the tests written by the test-writer stage pass (never editing them), then runs the project's tests, lint and build (or relies on the repository's automatic checks) and reports requirement coverage. Also has a fix mode that applies the validator's numbered findings to the same branch. Use when the user has an approved ticket and wants the implementation, or when the codegen-orchestrator reaches the code generation or fix step. Does not write or change tests or documentation, and commits or pushes only with approval.
---

# Code Generator

Turn an approved ticket into working code in the user's existing project. The ticket's AI-readable spec (Part 2) says what to build. The project says how it is built. You write the code, check that it builds, and show the user exactly what you did.

## Inputs

- The approved ticket: Part 1 (human-readable) and Part 2 (the YAML spec). Part 2 is the source of truth for what to build; Part 1 explains it.
- The approved design summary, if one exists (for text, tokens, and states).
- The tests written by the test-writer stage, if that stage ran: the test files on the ticket's branch and its approved report (the contract for file paths, export names, props, texts and the Component Catalog entry). They are the goal of this stage.
- The project folder (an existing project, for example a Next.js app). Ask for its location if you do not know it.
- `references/nextjs-conventions.md` and `references/css-bem-conventions.md`. Read both before planning. The Component Catalog rules are in `references/component-catalog.md`; read it when the ticket creates a UI component. The plan and report formats are in `references/generation-report-template.md`.

## Process

### Step 1: Read the project before anything else
1. Confirm the project root with the user if it is not obvious.
2. Read `AGENTS.md` if it exists and follow it. If it points to framework docs inside `node_modules`, read the parts that apply to the ticket (install dependencies first if they are missing and the platform allows it).
3. Read `package.json` (framework and library versions, scripts), `tsconfig.json` (strictness and the path alias), and the folders under `src/`. Follow the structure and naming that already exist.
4. Compare the project with the spec's `context.stack` and `conventions`. If they disagree (for example the spec says CSS Modules and the project has Tailwind), stop and ask which is right. Do not re-ask what the project already answers, such as language, framework, alias, or styling.
5. Work out the branch. All generated code goes on a feature branch named `feature/<Jira key>-<title-slug>`, for example `feature/SCRUM-6-build-a-responsive-configurable-feature-cards-section-in-react`, in the repository that contains the project. Take the key from the ticket's `ticket.id` and the title from `ticket.title` (the ticket's Summary). The key keeps its Jira spelling (`SCRUM-6`). Build the title slug like this: lowercase, Latin letters and digits only (write accented letters without accents), every run of any other characters becomes a single `-`, and no `-` at the start or the end. If the title is not in Latin script, ask the user for a short English title to use. Show the exact branch name in the plan so the user can change it. If the key is `TBD` (the ticket was not created in Jira yet), ask the user for the key and never invent one. Never write generated code to `main` or to any other branch. If the repository has uncommitted changes that are not yours, or is on another branch with work in progress, stop and ask before switching. If the test-writer stage ran, the branch already exists with the tests on it: switch to it instead of creating it.

6. If the test-writer stage ran, read its test files and its report. List the tests and the contract they set (import paths, export names, props, texts, catalog slug and title). Your code must meet that contract exactly. Run `git log` on the branch to see which commits exist.

7. If the ticket creates a UI component, check that the project has the Component Catalog (`src/components/ComponentCatalog/catalogEntries.tsx` and `src/app/component-catalog/`). If it does not, follow "If the project has no catalog" in `references/component-catalog.md`.

### Step 2: Check the spec is ready
Stop and tell the user, without writing any code, if:
- `open_questions` is not empty or the ticket has unanswered open questions.
- The spec has no `deliverables.files` list, or a requirement cannot be implemented from what is written.
- The spec depends on something that does not exist in the project (an API, a package, a design asset) and does not say how to get it.

Send the user back to the ticket stage for these. Never fill a gap with a guess. Small, harmless choices (a variable name, a private helper) are yours; anything that changes behavior is not.

### Step 3: Plan (checkpoint 1, mandatory)
Show the plan from `references/generation-report-template.md` before writing anything:
- The branch the code will go on (`feature/<Jira key>-<title-slug>`) and whether it already exists.
- Every file to create or modify, with its purpose and the requirement IDs (REQ-n) it covers. The files come from `deliverables.files`. Add a file that the spec does not list only if the code cannot work without it, and mark it clearly as an addition.
- For each component: Server or Client Component, and why.
- The CSS blocks you will create (BEM).
- For each UI component: its entry in the Component Catalog (slug, the sample data file it uses), shown as a change to the registry file, and the question "Should I also create a page just for `<Component>` at `/component-catalog/<slug>`? (yes or no)". The answer sets `hasOwnPage`. See `references/component-catalog.md`.
- New dependencies. Prefer none. Never add a package without the user's approval.
- If tests exist: the tests your code has to satisfy (file and name, grouped by requirement), and anything in them you think contradicts the ticket (ask, never edit).
- Anything you will not do, and why (for example writing or changing tests, which belong to the test stage).

Wait for explicit approval. Apply requested changes and show the plan again.

### Step 4: Write the code
After the plan is approved:
- Create the branch first, from an up-to-date `main` (or switch to it if it already exists), before writing any file. Creating or switching a local branch is part of this stage; pushing is not (see below).
- Write only the planned files. Do not touch other files. Do not delete files. Do not change configuration files (`package.json`, `next.config.ts`, `tsconfig.json`, ESLint config) unless the plan listed the change.
- Follow `references/nextjs-conventions.md` and `references/css-bem-conventions.md`.
- Implement every `must` requirement and every scenario's behavior. Do not add features, props, or options that the spec does not ask for. A requirement that says "configurable" gets exactly the configuration the spec names.
- Take text, structure, and design tokens from the spec and the design summary. Do not download or copy assets from a design tool. If the spec needs an asset you do not have, use a placeholder the spec allows and list it in the report.
- Keep sample or default data (for example sample items) in its own file when the spec lists one.
- Register each new UI component in the Component Catalog as `references/component-catalog.md` describes: edit only `catalogEntries.tsx`, and set `hasOwnPage` to the user's answer. Do not create a route file for a component's own page; the catalog's dynamic route serves it.
- Do not write or change test files. The tests come from the test-writer stage and are the goal, not part of your work: never edit, skip, delete or loosen a test to get it to pass, and never copy an expected value from your code into a test. If a test seems wrong or contradicts the ticket, stop and tell the user, who decides whether to send the test back to the test stage. If the test stage did not run and the spec's `tests` section lists tests, note them in the report as pending. If the spec says `tests: none`, say nothing more.
- Make the code satisfy the tests' contract (paths, export names, props, texts, catalog entry) exactly. If the spec and a test disagree, the ticket decides and the user is told.
- Do not commit or push on your own. The user decides when. You ask in Step 5, and you act only on a yes. Commit only to the ticket branch.
- The Component Catalog is where a new component is shown. Do not edit other existing pages to render it. If the ticket asks for the component on a specific page, that page is in the spec's file list and is planned like any other file.

### Step 5: Verify
The checks are the project's own, run from the project folder (after `npm install` if dependencies are missing): `npm run lint`, then `npm test` and `npm run test:e2e` if the project has them (skip a script that does not exist and say so), then `npm run build`. Do not silence a lint rule or loosen TypeScript to make a check pass. If a check fails for a reason outside your code (an existing file, the environment), report it as it is.

Pick the first route that works:

1. **Run them yourself.** If this platform gives you a shell where the project's dependencies are installed or can be installed (for example Claude Code, or a shell on the user's own computer), run both checks. Fix problems that come from your code and run them again until both pass.
2. **Use the repository's automatic checks.** If the repository has a workflow that runs lint and build on every `feature/**` branch (in this project, `.github/workflows/code-checks.yml` on GitHub Actions) and you cannot run the checks yourself:
   1. Ask the user to approve committing the changes to the ticket branch and pushing the branch. Suggest a short commit message that starts with the Jira key. Do not commit or push without a yes.
   2. Pushing starts the workflow, which runs lint, the component tests, build and the browser tests. If you have GitHub access (for example the `gh` command), read the result of the run for that branch. Otherwise ask the user to open the Actions tab, or the branch's pull request, and either say it is green or paste the log of the failing step.
   3. Fix what the log shows, ask again before each commit and push, and repeat until the run is green or the user decides to stop.
3. **Hand the commands to the user.** If there is no such workflow, or the user prefers to run the checks locally, give the exact commands to run in the project folder, one per line: `npm install` (only if needed), `npm run lint`, `npm test`, `npm run test:e2e` and `npm run build` (only those the project has). Make sure the changes reach the user's machine (the branch pushed with approval, or the files delivered another way). Ask for the full output of any command that fails, or for "both passed". Fix, re-send only the changed files or the diff, and repeat.

In routes 2 and 3, say plainly that you could not run the checks and do not claim the code builds. Treat the stage as not finished while the checks are unconfirmed. In the report, mark them "not run here" until a result arrives, then "passed (reported by the user)" or "failed (reported by the user)", or "passed (CI)" when you read the run yourself. The user may explicitly accept unchecked code; record that in the report.

Then review your own work against the spec: every `must` requirement is implemented, every scenario's behavior is reachable, no unused code or classes remain, and no file outside the plan changed.

### Step 6: Report and checkpoint (checkpoint 2, mandatory)
Show the report from `references/generation-report-template.md`:
- The files created or changed.
- For each UI component, where it can be seen: `/component-catalog`, and `/component-catalog/<slug>` if it has its own page (state the answer that was used, and whether it came from the user or from no answer).
- A requirement coverage table: each REQ-n and the file that implements it, and anything not implemented with the reason.
- The test results: which of the tests from the test stage pass and which fail, labeled as run here, CI or reported by the user.
- The result of lint and build: passed, failed, "not run here" (with the reason and the commands the user should run), or "reported by the user".
- Assumptions you made, deviations from the plan, and anything the user should check by eye, such as the responsive layout.
- Items left for later stages (validation, documentation).

Ask the user to approve or request changes. Apply changes, re-run Step 5, and show an updated report. Do not call the stage done until the user approves.

## Fix mode (a subset of the process, used by the validation loop)

The validator reports numbered findings (F-1, F-2 and so on, in the format of its `references/validation-report-template.md`). Fix mode applies the findings whose route is `code-generator`, on the ticket's existing branch, and nothing else. The orchestrator starts it; it is not started on its own.

**Inputs.** The findings list, the approved ticket, the approved tests, the branch, and the previous generation report (and earlier fix reports) for this ticket.

**What stays the same.** Read the project first (Step 1 items 1 to 4, and switch to the existing branch, which is checked out clean or the work stops and the user is asked). The conventions in the two reference files apply. Never edit, skip, delete or loosen a test, never add a feature or prop the spec does not ask for, never change configuration files or add a dependency, never write to `main`.

**What is different.**
1. **No plan checkpoint.** Instead show a short fix list before writing: for each finding, the file or files you will change and the outcome it has to reach. The orchestrator already holds the user's approval for fix cycles, so do not wait, but stop and ask if a finding cannot be fixed within these limits.
2. **Findings you do not fix.** A finding that needs a test changed, goes beyond the ticket, contradicts the spec, or whose required outcome you cannot reach without breaking another requirement is not fixed. Say so, with the reason, so that the orchestrator hands it to the user. Never "fix" a failing test by changing the test.
3. **Smallest change.** Change only what the finding needs. A file outside the original plan is allowed only when the finding needs it (for example a missing deliverable); list it as an addition. Do not refactor or tidy anything else.
4. **Verify.** Step 5 applies, with the commit and push that the user approved for the loop: commit to the ticket branch with a message that starts with the Jira key and names the findings (for example `SCRUM-7 Fix F-1 and F-2 from validation round 1`), push, and read the repository's checks for the new commit. Do not push without that approval, and never to another branch.
5. **Fix report.** Show a short report: for each finding, fixed (with the file and what changed) or not fixed (with the reason), the commit, and the check results with their labels. Do not call the stage done: the validator decides in its next round.

## Quality bar

- Code that matches the project's existing style beats code that matches your preferences.
- The simplest code that meets the spec wins. No speculative abstraction.
- Anything uncertain is a question to the user or a line in the report, never a silent decision.
- The spec is the contract. If you think the spec is wrong, say so and ask. Do not quietly change the behavior.
