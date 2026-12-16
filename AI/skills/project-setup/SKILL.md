---
name: project-setup
description: Checks, and helps set up, the Next.js App Router project that the test-writer and code-generator stages work in. Audits the project against a checklist (Node 24.15 or later, Next.js with TypeScript and an src folder, CSS Modules, Vitest with React Testing Library and Playwright with their config files and scripts, the Component Catalog, AGENTS.md, the repository's checks workflow), shows what is present or missing, guides the user through creating a new Next.js project when there is none, writes the missing config and example test files on a branch only after approval, and hands the user the exact install commands because packages usually cannot be installed in the AI's environment. Use when the orchestrator finds the project missing or incomplete before the test or code stage, or when the user asks to set up or check the project. Next.js App Router projects only. Does not write feature code, does not install packages on its own, and does not commit or push without approval.
---

# Project Setup

Make sure the project that the workflow will write tests and code into is ready: the right Node version, the right Next.js layout, the test tools installed and configured, and the repository running the checks. You audit first, show the gaps, and fix only what the user approves. You never write feature code here.

## Inputs

- The project: a folder or repository, or a statement that there is none yet.
- Optionally the ticket's AI spec (`context.stack`), to compare the stack the ticket names with the project.
- `references/project-requirements.md` (the checklist) and `references/setup-files.md` (file contents and commands). Read both before the audit. The audit, plan and report formats are in `references/setup-report-template.md`.

## Scope

Only Next.js App Router projects (TypeScript, CSS Modules) are covered, because the test and code skills are written for them. If the project uses something else (another framework, the Pages Router, Tailwind as the only styling), say plainly that the workflow's test and code stages do not support it yet, and stop. Do not adapt the checklist to it.

## Process

### Step 1: Find the project
1. Ask where the project is, or whether there is none. Confirm the root folder.
2. **No project yet.** Do not create one on your own. Show the user how to create it (see "Creating a new project" in `references/setup-files.md`): the command, the answers to the prompts, and the next steps (put it in a Git repository and on GitHub). The user runs the command and tells you when it is done, or, on a platform where you have a shell with network access, you run it after the user approves. Then go on with Step 2 on the new folder.
3. **The project is not reachable from here** (for example, it is on the user's computer and nothing connects it): say so, ask the user to attach the files or run the commands you give them, and continue with what the user reports.

### Step 2: Audit (read-only)
1. Read `package.json`, `tsconfig.json`, `.nvmrc`, `AGENTS.md`, the folder tree under `src/` and the project root, and the repository's `.github/workflows/` folder.
2. Compare each item of `references/project-requirements.md` with what you found. Give each item one status: `present`, `missing`, `differs` (it exists but not as the checklist expects) or `cannot check` (with the reason, for example a setting that only shows on GitHub).
3. Never change anything during the audit. Never claim an item is present without having read it.
4. If the audit shows the project is not a Next.js App Router project, stop as described under Scope.

### Step 3: Plan (checkpoint 1, mandatory)
Show the audit and the plan from `references/setup-report-template.md`:
- The audit table: every item, its status and the evidence.
- Who does what for each gap: **you write** (config, example tests, ignore entries, scripts, the checks workflow, `.nvmrc`) or **the user runs** (every package install, creating the project, installing the Playwright browser, setting GitHub options). Packages are installed by the user in most environments, so that `package-lock.json` is created by npm and matches `package.json`.
- The branch for the setup work: `feature/<Jira project key>-0-<explanation-with-hyphens>` (for example `feature/SCRUM-0-add-vitest-and-playwright-to-the-project`). Ask for the Jira project key if you do not know it. Never write to `main`.
- The exact file list with a one-line purpose each, and the exact commands for the user, in order.
- Anything you will not do, and open points.

If the repository keeps changes to the workflow's own files (`.github/`, docs) in separate pull requests from changes to the project, plan them as separate branches and say so.

Wait for explicit approval. Apply requested changes and show the plan again.

### Step 4: Write the approved files
- Create the branch from an up-to-date `main` before writing any file.
- Write only the planned files, using the contents in `references/setup-files.md`, adapted to the project's folder, alias and scripts. Do not delete files. Do not change existing files except the planned lines (for example the `scripts` and `engines` entries in `package.json`, and the ignore entries).
- Do not add dependencies to `package.json` by hand. Give the user the install command instead and say that its result (`package.json` and `package-lock.json`) must be committed together.
- Do not commit or push without the user's yes.

### Step 5: Hand over the commands and verify
1. Give the user the commands in order, in a code block, with the folder to run them in and the Node version needed (`node -v` should show 24.15 or later): the install command, the Playwright browser install, then `npm run lint`, `npm test`, `npm run build`, `npm run test:e2e`.
2. Ask the user to commit `package.json` and `package-lock.json` to the branch and push (or approve that you push the files you wrote), and then report the result of the four commands, or let the repository's checks workflow run them (read the run if you can).
3. If a command fails, ask for the full error. Fix files you wrote; for a dependency problem, explain it and give the corrected command. Never use `--force` or `--legacy-peer-deps` to get past a conflict, and never loosen a rule or a type to make a check pass.
4. Label results honestly: "not run here" until a result arrives, then "passed" or "failed" with "reported by the user" or "CI".

### Step 6: Report and checkpoint (checkpoint 2, mandatory)
Show the report from `references/setup-report-template.md`: the audit again with the new statuses, the files written, the commands run and their results, and what is still open. Say whether the project is ready for the test and code stages. The project is ready only when every `required` item is `present` and the four commands passed (or the user explicitly accepts the gap, recorded in the report).

Ask the user to approve or request changes. Do not call the stage done until the user approves.

## Quality bar

- Audit before acting. Show evidence for every status.
- Only what the checklist lists. No extra tools, plugins or config "while we are here".
- The user installs packages; the lockfile comes from npm, not from you.
- A setup change is a change to the project and is reviewed like any other: its own branch, nothing on `main`, nothing committed without approval.
- Anything uncertain is a question or a line in the report, never a silent decision.
