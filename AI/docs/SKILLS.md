# Skills documentation

Living document for the thesis project "End-to-End AI Workflow for Automated Code Generation". Every skill created in the workflow is documented here. Update this file whenever a skill is added or changed.

## Overview

The workflow turns technical requirements and designs into generated code and documentation. Each stage is a skill. One orchestrator skill governs all stages, runs them in order, and stops at manual checkpoints where the AI confirms details with the user before moving on.

```
User input -> [Orchestrator: connector setup, delivery setup] -> Stage 1: design-analyzer (Miro) or figma-design-analyzer (Figma), optional -> checkpoint -> Stage 2: ticket-writer -> checkpoint -> delivery (Jira or manual) -> [Orchestrator: environment readiness; project-setup (stage P) when the project is missing or incomplete] -> Stage 3: test-writer, optional (tests first: plan checkpoint, then result checkpoint) -> Stage 4: code-generator, optional (plan checkpoint, then result checkpoint with test, lint and build results) -> Stage 5: validator (checks A tests, B standards, C acceptance criteria; findings go to the code-generator's fix mode for up to 3 cycles; after a pass the user reviews and merges the pull request) -> (future stages) -> documentation
```

### Status

Version-to-version changes, compatibility, and upgrade steps are recorded in `MIGRATION.md`. The best practices each skill applies, with the reason and source for each, are in `BEST-PRACTICES.md`.

| Skill | Role | Status | Version |
|-------|------|--------|---------|
| `codegen-orchestrator` | Governs the workflow | Created | 1.11 |
| `design-analyzer` | Stage 1 (optional): Miro or images to design summary | Created | 1.1 |
| `figma-design-analyzer` | Stage 1 (optional): Figma design to design summary | Created, tested on one live frame | 1.1 |
| `ticket-writer` | Stage 2: requirements to ticket | Created | 1.3.1 |
| `project-setup` | Stage P (optional, on demand, once per project): audits and sets up the Next.js project and its test tools | Created, not yet run | 1.0 |
| `test-writer` | Stage 3 (optional): approved ticket to tests, before the code (test first) | Created, not yet run on a ticket | 1.0.2 |
| `code-generator` | Stage 4 (optional): approved ticket and tests to code in an existing project | Created, run once on a test ticket (SCRUM-6, branch discarded) | 1.4 |
| `validator` | Stage 5 (optional): checks tests, the workflow's standards and every acceptance criterion; works with the code-generator's fix mode in a limited loop | Created, not yet run | 1.0.1 |
| (future stages) | Documentation, Storybook tests | Not yet defined | - |

---

## codegen-orchestrator

**Role.** Controls the workflow. It runs stages in order, passes each approved output to the next stage, tracks state, and enforces checkpoints.

**Triggers when.** The user wants to go from requirements or designs to a ticket, and later to code and documentation.

**Inputs.** The user's source material and approvals, plus a delivery choice (Jira or manual) made once at the start.

**Outputs.** A workflow state block shown at each checkpoint, the approved output of each stage, and delivery of each approved ticket (created in Jira, or presented as copy-ready blocks).

**Key behaviors.**
- Runs one stage at a time and never starts a stage before the previous one is approved.
- Requires explicit user approval at each checkpoint.
- Never invents missing inputs; asks the user instead.
- Keeps a visible workflow state block (statuses: pending, in progress, awaiting approval, approved, needs changes, skipped), including delivery mode, Jira key, board and board check result.
- Uses a stage registry table; adding a stage means adding a row. The table marks which stages are optional.
- Asks for every ticket whether a design exists (a Miro board, images, or none). If the user says none, the design stage is marked `skipped` with a reason and the workflow goes straight to the ticket stage. An optional stage is never skipped without asking and never made mandatory.
- Picks the stage 1 skill by design source: Figma goes to `figma-design-analyzer`; Miro, images or a pasted description go to `design-analyzer`. It asks where the design lives for every ticket.
- Passes the approved design summary to `ticket-writer` unchanged.
- Runs a connector setup once at the start (see below), then asks whether to connect to Jira or deliver manually. The user can switch at any time.
- Runs an environment readiness check once at the start (see below), and offers stage P (`project-setup`) when the project is missing or incomplete; stages 3 and 4 do not start on a project that is not ready unless the user accepts the gap.
- After the ticket is approved and delivered, asks whether to continue to test writing (stage 3, optional) and code generation (stage 4, optional). If not, both are `skipped` with the reason "ticket only". If yes, it asks where the existing project is and does not start while the ticket has open questions. Tests come first: it passes the approved ticket (both parts, with the Jira key) and the design summary to `test-writer`, and then the same inputs plus the approved tests to `code-generator`, unchanged. If the spec says `tests: none`, stage 3 is skipped. If the project has no test setup, it offers stage P.
- Stage 3 is approved on a review of the tests against the ticket (tests are expected to fail until the code exists). Stage 4 is not approved while tests, lint and build are unconfirmed, unless the user explicitly accepts unchecked code. The state block records which case applies. Generated code goes on a branch named `feature/<Jira key>-<title-slug>` (for example `feature/SCRUM-6-build-a-responsive-configurable-feature-cards-section-in-react`), never on `main`, and is never committed or pushed without the user's approval.

**Connector setup.** Before anything else the orchestrator asks which delivery mode (Jira or manual) and which design tools (Miro, Figma, both, or none) the user wants, and checks only the connectors those answers need. A registry table in `SKILL.md` lists each connector, the skill that uses it, what it is needed for, and the fallback without it (Jira: manual copy; Miro: exported images, PDF, screenshots or text; Figma: exported images, PDF or text). The check is read-only. The orchestrator shows a table of connected and missing connectors and guides the user to connect any missing one: in Claude it searches the connector directory and shows the connect option, and the user signs in themselves; on other platforms it says which integration to add. It never installs anything, never asks for credentials, never blocks the workflow on a connector, and re-checks when the user returns (a new connector may need a new chat to appear). If a design from an unchecked tool turns up later, it checks that connector then. The result is stored in the `Connectors` line of the state block. To support a new connector, add a row to the registry.

**Environment readiness.** After the connector and delivery setup, the orchestrator asks whether the user also wants tests and code (not binding) and then checks, read-only, what the chosen stages need: (1) that the stage skills are installed (`design-analyzer` or `figma-design-analyzer`, `ticket-writer`, `test-writer`, `code-generator`, and `project-setup` if needed), and if not, how to add them; (2) how the AI reaches GitHub (a connector, a shell with `gh` or `git`, attached files, or nothing) and what that allows (read the project, push a branch with approval, read check results), with the user running commands as the fallback; (3) the local tools, only when the user will run commands themselves (Node 24.15 or later, npm, git); and (4) the project itself, through the `project-setup` audit. The result goes in the `Environment` line of the state block. No connector is assumed, and no credentials are ever requested.

**Delivery options.**
- **Jira mode.** The connector setup has already checked that a Jira-capable tool is available (in Claude, the Atlassian connector); without it the workflow continues in manual mode. The orchestrator looks up the site, project, issue types and board in Jira with read-only calls and lets the user pick, instead of asking for typed values; if a lookup fails or returns nothing, it asks the user for the value directly. The issue type defaults to Story, and labels, components, epic or assignee are asked about only if wanted. It then runs the board check described below. After each ticket is approved it asks whether the ticket goes into the board's current sprint or stays in the backlog (the user can answer "always the current sprint" or "always the backlog" once, and the choice is kept in the `Sprint placement` line of the state block). It then shows a preview including that placement, waits for explicit approval, creates the issue, records the key, and replaces `TBD` in the AI spec's `ticket.id` with the real key. Part 1 goes in the description; Part 2 goes in a code block under an "AI spec" heading by default, or as a `.yaml` attachment if the tool supports it.
- **Board check (Jira mode, read-only).** The orchestrator lists the project's boards and asks which one to use (or confirms it if there is only one). It then compares the board's columns and the project workflow against the required statuses: To Do, In Progress, In Test, Done. Names are matched case-insensitively, ignoring spaces, hyphens and slashes, with no guessing. It reports a table of found and missing statuses and, for any gap, offers three options: the user fixes it in Jira and the check is re-run, the user maps an existing status to the missing one, or the user explicitly accepts the gap. No tickets are created until the user chooses. The required-status table lives in the orchestrator's `SKILL.md` and can be edited.
- **Manual mode.** The orchestrator presents Part 1 and Part 2 in separate copy-ready blocks and optionally asks the user to paste back the Jira key once the issue exists.
- **Safeguards.** No Jira issue is created or changed without approval of the exact content. The skill never asks for or stores credentials; access comes only from a connector the user has set up.

**Files.**
- `SKILL.md`: instructions, connector registry and stage registry.
- `references/workflow-state-template.md`: the state block format (including the `Connectors` line and the stage 3 and stage 4 blocks) with Jira-mode, manual-mode and waiting-for-checks examples.

**Best practices.** See `BEST-PRACTICES.md`, section 2.

**How to extend.** Create the new stage skill, add a row to the stage registry in `SKILL.md` (skill name, input, output, checkpoint), and add the stage to the state template and to the table above.

---

## design-analyzer (Stage 1, optional)

**Role.** Analyzes a design and turns it into a structured design summary in which every statement points back to the design item it came from. It exists so that tickets for visible components (screens, flows, components) reflect the design, and it is skipped for work that has no design, such as a backend service.

**Triggers when.** The user has a design for the work: a Miro board link, exported images or screenshots, or a pasted description. The orchestrator asks for every ticket whether a design exists and skips this stage if not.

**Inputs.** A Miro board link (optionally a frame or area), or exported images, a PDF, screenshots, or a text description, plus the goal of the ticket if known.

**Outputs.** A design summary with: numbered design items (D-n), screens and components (S-n), flows (F-n), data, rules and text, non-visible design (architecture or sequences), gaps and conflicts, assumptions, and open questions.

**Process.**
1. Confirm the scope (board, frame, goal) with at most 3 questions.
2. Get the design. For Miro, check that a Miro tool is available before claiming anything; if not, ask for exported images or text. Read only.
3. Catalog the design items and give each an ID.
4. Analyze into the summary template.
5. Mark every statement as `[board D-n]`, `[user answer]` (stated by the user during this run) or `[inferred: reason]`.
6. Flag unreadable, conflicting, outdated or ambiguous items, and personal data.
7. Checkpoint: show the summary, gaps and up to 5 open questions; wait for approval.

**Design decisions.**
- A separate, optional stage rather than part of `ticket-writer`, so reading the design and writing the ticket each get their own checkpoint, and designless work is not forced through it.
- Read-only on Miro: it never creates, edits, moves or deletes board content, and never adds comments.
- It never invents screens, elements or rules; anything missing is listed as a gap.
- It works without the Miro connector by accepting exported images, PDFs, screenshots or text.
- Personal data found on a board is flagged, not copied into the summary.

**Files.**
- `SKILL.md`: instructions.
- `references/design-summary-template.md`: the summary format with a short worked example (password reset screens).

**Best practices.** See `BEST-PRACTICES.md`, section 3.

---

## figma-design-analyzer (Stage 1, optional)

**Role.** The Figma counterpart of `design-analyzer`. It analyzes a Figma design and produces the same traceable design summary, so `ticket-writer` can use either. It was added as a separate skill so each design source has its own tool handling, and so Miro-only users do not need the Figma connector.

**Triggers when.** The design is in Figma: a file, page or frame link, or exported Figma images. The orchestrator asks where the design lives for every ticket and routes to this skill for Figma.

**Inputs.** A Figma link (a link with `node-id` names one frame or layer), or exported images, a PDF, or a text description, plus the goal of the ticket if known.

**Outputs.** The design summary in the same format as `design-analyzer`, with Figma node IDs as locations and `[figma D-n]` provenance markers, plus an optional "Design tokens and styles" section (colors, typography, spacing, auto layout, radius, shadows, named variables).

**Process.** Same seven steps as `design-analyzer`: confirm scope, get the design (check for a Figma tool first; open a session if the connector asks; read structure, screenshot, variables, comments, then design details), catalog items, analyze, mark provenance (`[figma D-n]`, `[user answer]`, `[inferred]`), flag problems, checkpoint.

**Tested.** Run once on a three-card "Features" frame from a community file (Figma connector, read-only). It produced a complete summary with design tokens; the findings from that run are in version 1.1.

**Design decisions.**
- Read-only on Figma: it never uses tools that create, edit or generate content, and never adds comments.
- Generated code returned by Figma tools is not copied into the summary, because this stage describes the design, not an implementation.
- Component variants are recorded as states, and states that are missing are listed as gaps.
- A prototype link counts as a statement from the design; the order of frames alone is inferred. The tools used do not expose prototype connections, so "no flows readable" is listed as a gap unless the user describes the flows.
- Locations use the node IDs from the structure tool, not the component IDs in the generated code.
- It flags hidden layers, draft or old frames, detached components, placeholder text, and parts of the file the tool cannot read (comments, dev-mode notes).
- It works without the Figma connector by accepting exported images, PDFs or text.
- The summary template is a copy of the one in `design-analyzer`, because skills are packaged and uploaded separately. If the template changes in one, change it in the other too.

**Files.**
- `SKILL.md`: instructions.
- `references/design-summary-template.md`: the summary format with a short worked example.

**Best practices.** See `BEST-PRACTICES.md`, section 3.

---

## ticket-writer (Stage 2)

**Role.** Converts technical requirements and designs into a Jira-ready ticket with two parts that describe the same work.

**Triggers when.** The user provides requirements, a design, or a feature idea and wants a ticket, or when the orchestrator reaches stage 2.

**Inputs.** Requirements, constraints, tech stack, answers to the skill's clarifying questions, and the approved design summary from `design-analyzer` or `figma-design-analyzer` when the design stage ran.

**Outputs.**
- **Part 1, human-readable**, in this order: issue type, summary, description, acceptance criteria, dev notes, QA notes, assumptions, open questions, and the Given/When/Then scenarios last.
- **Part 2, AI-readable:** a YAML spec with goal, context, scope, atomic requirements, interfaces, data model, behavior rules, edge cases, tests, deliverables, constraints, and open questions.

**Process.**
1. Read the input.
2. Ask up to 5 clarifying questions if anything would change the ticket's meaning. One question is always asked: the test approach for this ticket (automated tests and framework, or none with manual verification).
3. Draft Part 1, then Part 2.
4. Run a consistency check: every acceptance criterion maps to a scenario, IDs match across parts, no vague terms, no hidden open questions.
5. Checkpoint: show the ticket, assumptions, and open questions; wait for approval.

**Design decisions.**
- The AI-readable part is included by default because it is the input for code generation. It can be skipped if the user says the ticket is for humans only.
- IDs link both parts: scenarios (SC-n), acceptance criteria (AC-n), requirements (REQ-n), tests (T-n).
- The AI spec is plain YAML so any AI can read it without tool-specific syntax.
- Open questions must be empty before the ticket is approved for code generation.
- The test approach is decided on every run by asking, never assumed or reused. Every scenario gets a test entry, unless the user chose no automated tests, in which case the spec says `tests: none` and QA notes say the scenarios are verified manually.
- When a design summary is used, behavior taken from it cites design items (D-n), the AI spec lists them in `design_refs`, items the summary marks as inferred and its gaps become assumptions or open questions, and the skill never adds screens or elements that are not in the design. Without a design summary it works from the requirements alone and never asks for a design.

**Files.**
- `SKILL.md`: instructions.
- `references/ticket-template.md`: Part 1 template and writing rules.
- `references/ai-spec-schema.md`: Part 2 schema and rules.
- `references/example-ticket.md`: a complete worked example (password reset by email).

**Best practices.** See `BEST-PRACTICES.md`, section 4.

---

## project-setup (Stage P, optional, on demand)

**Role.** Makes sure the project that the test and code stages write into is ready. It audits the project against a checklist, shows what is present or missing, guides the creation of a new Next.js project when there is none, writes the missing config and example test files on a branch with approval, and gives the user the exact install commands, because packages usually cannot be installed in the AI's environment.

**Triggers when.** The orchestrator finds no project, or the project audit shows required gaps, before stage 3 or 4; or the user asks to set up or check the project. It runs once per project, not once per ticket.

**Inputs.** The project folder or repository (or "none"), and the ticket's stack if known. Only Next.js App Router projects with TypeScript and CSS Modules are covered; anything else gets a clear "not supported yet" and the skill stops.

**Outputs.** An audit table (every checklist item with status and evidence), a plan of who does what, the config and example files on a setup branch `feature/<Jira project key>-0-<explanation>`, the commands for the user, and a report with a ready or not-ready verdict. Nothing is committed or pushed without approval.

**Process.**
1. Find the project. With none, show the user how to create one (`create-next-app` with the right answers) and wait; the AI does not create it unless it has a shell with network access and the user approves.
2. Audit, read-only: Node line (`.nvmrc`, `engines`), Next.js App Router, TypeScript strict, `src/` and the `@/*` alias, ESLint, CSS Modules, `AGENTS.md`, the Component Catalog, the test dependencies, scripts, config files, `e2e/`, `.gitignore` entries, the checks workflow, and GitHub settings it cannot see (reported as "cannot check" until the user answers).
3. Checkpoint 1: the audit and the plan (files the AI writes, commands the user runs, GitHub settings the owner sets).
4. Write only the approved files from the templates in `references/setup-files.md`. No dependencies are added to `package.json` by hand.
5. Hand over the commands (install, browser install, lint, tests, build, browser tests) and the instruction to commit `package.json` and `package-lock.json` together; read or collect the results; fix what comes from the files written.
6. Checkpoint 2: the report and the verdict. The project is ready only when every required item is present and the four commands passed, or the user accepted a stated gap.

**Design decisions.**
- A separate skill, not orchestrator text: the setup has its own checklist, file templates, commands and two checkpoints, and it is optional and runs once per project, while the orchestrator should stay a coordinator (`DECISIONS.md`, D-9).
- The user installs packages. The AI's environment usually cannot reach the package registry, and hand-written dependency lists give a lockfile that does not match (`npm ci` then fails). This was learned when the test tools were added (`DECISIONS.md`, D-3, D-4).
- Audit before acting, with evidence for every status; items the AI cannot see are "cannot check" and become a direct question to the user.
- No `--force` or `--legacy-peer-deps` to get past a dependency conflict; the cause is explained and the command corrected.
- Only what the checklist lists: no extra tools, plugins or config.
- Next.js only, because the test and code skills and their rules are written for it.
- GitHub settings (Actions, branch protection, required check) are listed and explained, but only the owner can change them.

**Not yet tested.** The skill has not been run. Its checklist and file templates mirror what was built by hand for `Code/thesis-poc`, which passes lint, tests, build and browser tests in CI.

**Files.**
- `SKILL.md`: instructions.
- `references/project-requirements.md`: the checklist (runtime, application, test tools, repository and checks, proof that it works).
- `references/setup-files.md`: creating a new project, the file contents, the checks workflow template, the commands, and the GitHub settings.
- `references/setup-report-template.md`: the plan and report formats.

**Best practices.** See `BEST-PRACTICES.md`, section 7.

---

## test-writer (Stage 3, optional)

**Role.** Writes the automated tests for an approved ticket before the code exists (test first). The ticket's AI spec says what the software must do; the project says which test tools it uses. The skill maps every acceptance criterion (AC) to a test, or to a stated manual check, and writes only test files.

**Triggers when.** The ticket is approved and the user wants tests written first, or when the orchestrator reaches stage 3. The stage is optional, and it is skipped when the spec says `tests: none`.

**Inputs.** The approved ticket (Part 1 and the Part 2 YAML spec), the approved design summary if there is one, and the location of an existing project that already has its test tools (Vitest with React Testing Library, and Playwright). It does not install packages or create test configuration.

**Outputs.** Test files on the ticket's branch `feature/<Jira key>-<title-slug>` (component tests next to the component as `<Name>.test.tsx`, browser tests in `e2e/`); a report with an AC coverage table (each AC, its layer, the test file and name, or the manual check and its steps); the contract the code generator must meet (import paths, export names, props, exact texts, the Component Catalog slug and title the browser tests rely on); and which tests are expected to fail until the code exists. Nothing is committed or pushed unless the user approves.

**Process.**
1. Read the project's test setup and the ticket. Stop if the project has no test setup. Work out the branch.
2. Check the spec is ready: no open questions, `tests` is not `none`, every AC has a measurable expected result, file paths and names are known. Otherwise stop and send the user back to the ticket stage.
3. Checkpoint 1: show the plan. One row per AC with the decision (test or manual check), the layer, the test file and name, the spec's test ID and scenario; layer changes against the spec's `type`; additions; the contract; dependencies; what the tests cannot check.
4. Create the branch from an up-to-date `main`, then write only test files, with expected values from the ticket and the AC or scenario ID in each test name.
5. Check the tests themselves: read them against the ticket, fix lint problems that are not caused by the missing code, and say that the tests were not run.
6. Checkpoint 2: show the report and wait for approval.

**Design decisions.**
- Test first: the tests come from the ticket, not from the code. A test written after the code by the same AI tends to describe what the code does, including its mistakes. Research on AI test generators found that tools which treat the code as correct produce tests that pass on buggy code and keep the bugs in place later (see `BEST-PRACTICES.md`, section 6).
- The tests are the goal of the next stage. The code generator may not edit them; a test that seems wrong goes back to the user and to this stage.
- The skill never makes a test pass or fail by changing an expectation, and does not add stubs to turn tests green. A red run before the code exists is expected, and the report says so.
- Each AC gets one explicit decision. What a test cannot judge (design match, contrast) is a manual check with exact steps, never left out.
- Layer choice: component content goes to Vitest and React Testing Library (jsdom), layout at exact widths, keyboard use and `async` Server Components go to Playwright, because jsdom has no layout engine and the Next.js docs recommend end-to-end tests for `async` Server Components. The reasons are in `DECISIONS.md` (D-2).
- The skill does not set up the test tools. They are a change to the project and its dependencies, made separately with the owner's approval (`DECISIONS.md`, D-3).
- Tests and code share one branch and one pull request per ticket.

**Not yet tested.** The skill has not been run on a ticket. SCRUM-6 has `tests: none`, so the first run needs a ticket with tests, or a new ticket.

**Files.**
- `SKILL.md`: instructions.
- `references/testing-conventions.md`: rules for the tests (spec-first, layer choice, traceability, Testing Library, Vitest and Playwright rules, cases that are usually missed, what not to do).
- `references/test-report-template.md`: the plan and report formats.

**Best practices.** See `BEST-PRACTICES.md`, section 6.

---

## code-generator (Stage 4, optional)

**Role.** Turns an approved ticket into code inside an existing project. The ticket's AI spec says what to build; the project says how it is built. The skill writes the code, checks it, and shows exactly what it did.

**Triggers when.** The ticket is approved and the user wants the implementation, or when the orchestrator reaches stage 4. The stage is optional: users who only want tickets skip it. When the test-writer stage ran, the code generator works from its tests.

**Inputs.** The approved ticket (Part 1 and the Part 2 YAML spec), the approved design summary if there is one, the tests written by the test-writer stage (the test files on the ticket's branch and the approved report), and the location of an existing project (for example a Next.js app). It does not create projects.

**Outputs.** The files in the plan (including, for every UI component, a new entry in the project's Component Catalog), written into the project folder on a branch named `feature/<Jira key>-<title-slug>`; a report with a requirement coverage table (each REQ-n and the file that implements it); and the test, lint and build results. Nothing is committed or pushed unless the user approves.

**Fix mode (from 1.4).** The orchestrator can start the skill in fix mode with the validator's findings. It applies only the findings routed to it, on the existing branch, with no plan checkpoint (the user approved the loop once), the smallest change that reaches each required outcome, no test changes, no new features or dependencies, and a commit and push to the ticket branch with the user's approval for the loop. It reports each finding as fixed or not fixed with the reason; the validator decides in its next round.

**Process.**
1. Read the project: `AGENTS.md`, `package.json`, `tsconfig.json` and the existing `src/` folders. Compare the project with the spec's stack and ask only when they disagree. Work out the branch `feature/<Jira key>-<title-slug>` from the ticket's key (ask for it if the ticket still says `TBD`).
2. Check the spec is ready: no open questions, a file list, nothing missing that the spec depends on. If not, stop and send the user back to the ticket stage.
3. Checkpoint 1: show the plan (the branch, files with requirement IDs, the Component Catalog entry for each UI component and the question whether it should also get its own page, Server or Client for each component, BEM blocks, new dependencies, what is left out) and wait for approval.
4. Create the branch from an up-to-date `main`, then write only the planned files, following the Next.js and CSS conventions in the reference files. No tests, no documentation, no unplanned config changes.
5. Verify with `npm run lint` and `npm run build`. If the environment cannot run them, rely on the repository's automatic checks or hand the exact commands to the user, then fix and repeat (see below).
6. Checkpoint 2: show the report and wait for approval.

**Branch rule.** All generated code goes on a branch named `feature/<Jira key>-<title-slug>` (for example `feature/SCRUM-6-build-a-responsive-configurable-feature-cards-section-in-react`) in the repository that holds the project, created from an up-to-date `main` after the plan is approved. Nothing generated is written to `main` or to another branch. The name is the Jira key as written in Jira, then the ticket title (the ticket's Summary) as lowercase Latin words and digits joined by hyphens, for example `feature/SCRUM-6-build-a-responsive-configurable-feature-cards-section-in-react`; punctuation is dropped, and for a title that is not in Latin script the skill asks for a short English one. The exact name is shown in the plan so the user can change it. If the ticket has no Jira key yet, the skill asks for it and never invents one. Committing and pushing still need the user's approval. Changes to the workflow's own files under `AI/` are not generated code and are not covered by this rule.

**Handling lint and build when they cannot be run.** Cloud workspaces often block package installs, so the skill has three routes, used in this order. (1) Run the checks itself when a shell with the project's dependencies is available (for example Claude Code, or a shell on the user's computer). (2) Otherwise use the repository's automatic checks: the GitHub Actions workflow `.github/workflows/code-checks.yml` runs `npm ci`, `npm run lint` and `npm run build` for `Code/thesis-poc` on every push to a `feature/**` branch. With the user's approval the skill commits and pushes the ticket branch, reads the run's result if it has GitHub access, or asks the user to say "green" or paste the failing log, fixes, and repeats. (3) Or hand the exact commands to the user to run locally and ask for the output. The report labels the checks "not run here" until a result arrives, then "CI" or "reported by the user", and the stage is not finished while they are unconfirmed unless the user explicitly accepts unchecked code.

**Design decisions.**
- The spec is the contract. The skill never changes behavior quietly and never adds features, props or options the spec does not ask for.
- A plan checkpoint before any code, so a wrong approach is caught before files exist.
- Minimal footprint: only planned files change, nothing is deleted, no config file changes unless planned, and no new dependency without approval.
- Every UI component is registered on the Component Catalog page (`/component-catalog`) by adding one entry to a registry file, so it can be seen and checked without building a page for it. The entry holds the component's sample data and a flag `hasOwnPage`. For each component the plan asks the user "Should I also create a page just for this component at `/component-catalog/<slug>`?"; yes sets the flag, no leaves the component on the catalog page only, and no answer is treated as no and stated in the report. A single dynamic route serves every component page, so a component's own page needs no new route file. Only UI components are registered (not pages, layouts, hooks, utilities or data files). The catalog page and its routes are never edited for a ticket.
- One branch per ticket, named after the Jira key, so every piece of generated code can be reviewed, checked and merged on its own and traced to its ticket.
- The conventions are in reference files, not in `SKILL.md`: `nextjs-conventions.md` (server and client components, data, security, TypeScript, structure, built-in components, accessibility) and `css-bem-conventions.md` (BEM with CSS Modules). They combine the official Next.js documentation with the project owner's own notes. The project's own files (`AGENTS.md`, existing structure) win over them, and the ticket's file paths win over the example layout.
- One skill for the whole code stage, not one per language: the markup, the CSS class names and the types of a component depend on each other, and splitting by language would add hand-offs and extra checkpoints. Later stages (tests, documentation) are separate skills, which matches the stage-based design of the workflow.
- Tests are never written or changed here. They come from the test-writer stage and are the goal of this stage; the skill never edits, skips or loosens a test to make it pass, and a test that seems wrong is reported to the user. If the test stage did not run, the code is written as before and the report says so.
- Checks that were not run are never reported as passed.

**Tested so far.** One run on SCRUM-6 (the feature cards section) in `Code/thesis-poc`, before the test stage existed: the plan, the catalog question, the code on a feature branch and a green CI run all worked. That branch was discarded as a test. The skill has not yet been run together with `test-writer`.

**Files.**
- `SKILL.md`: instructions.
- `references/nextjs-conventions.md`: Next.js rules for generated code.
- `references/css-bem-conventions.md`: BEM naming and CSS Modules rules.
- `references/component-catalog.md`: how the Component Catalog is built, what gets registered, how to add an entry, the question about a component's own page, and what to do when the project has no catalog.
- `references/generation-report-template.md`: the plan and report formats.

**Repository file used by the skill.** `.github/workflows/code-checks.yml` (outside `AI/`): the GitHub Actions workflow that checks every `feature/**` branch (lint, component tests, build and browser tests). A step after the Vitest run writes the Vitest result as an annotation (counts and the names of failed tests), next to the Playwright one, so that the validator can read both. It is part of the repository, not of the skill package, and is documented here and in `BEST-PRACTICES.md`.

**Best practices.** See `BEST-PRACTICES.md`, section 5.

---

## validator (Stage 5, optional)

**Role.** Decides whether the generated code is done. It checks three things in a fixed order, and each must be clean before the next starts: (A) the automatic checks (lint, Vitest, Playwright, build) pass, (B) the changed code follows the workflow's own standards (Next.js, BEM CSS, Component Catalog), (C) every acceptance criterion of the ticket is fulfilled, with evidence. It only reads and judges: it never edits code or tests, never commits or pushes, and never changes Jira.

**Triggers when.** Stage 4 is approved and the user wants validation, or when the orchestrator reaches stage 5. The stage is optional.

**Inputs.** The approved ticket (Part 1 and the YAML spec), the approved tests and generation report, the project and the branch, earlier validation rounds with the manual checks the user already confirmed, and the code-generator's rule files, which check B reads. If those files are missing, the skill stops at that step, tells the user which skill to add, waits, and continues from that step.

**Outputs.** A validation report per round (the three checks, the acceptance criteria table with evidence and a verdict) and numbered findings (F-1, F-2 ...), each with where it is, the rule or criterion it breaks, the outcome required and a route: `code-generator` (the code can fix it) or `user` (a test that contradicts the ticket, an unclear criterion, a rejected manual check, a broken environment). After a pass: the pull request link for the user's review, and after the user says it is merged, a read-only merge check.

**Process.**
1. Get the facts: the head commit of the branch, the pull request if one exists, earlier rounds.
2. Check A: run the checks, or read the repository's automatic run for the head commit, or ask the user for the results. Results are labelled (run here, CI, reported by the user). Deleted, skipped or loosened tests are findings. Stop on any finding.
3. Check B: read the changed files against `references/standards-checklist.md` (rules marked must block, rules marked should are advice). Stop on a blocking finding.
4. Check C: for each criterion, the tests that cover it and their result, the code that implements it, the user's answer for manual checks (one specific question each), and the spec's deliverables and requirements.
5. Report with a verdict: passed, findings for the code-generator, or needs the user.
6. After a pass: ask whether the user is happy to review, give the pull request link, wait for the user to say it is merged, check the merge, and tell the orchestrator that the ticket can move to Done.

**The fix loop (run by the orchestrator).** After each round with findings routed to `code-generator`, the orchestrator runs the code-generator in fix mode (see below), waits for the checks on the pushed commit and starts a new round from check A. The user approves the loop once (commit and push to the ticket branch only, up to 3 fix cycles, never `main`, never tests). The loop stops and asks the user when the cycles are used, when a finding needs the user, when a finding repeats unchanged after a fix, or when the checks cannot run. The options are another round with the user's guidance, sending a test back to stage 3, changing the ticket, accepting a finding as a known deviation, or stopping.

**Jira statuses.** The ticket is In Progress while tests and code are generated, while the validator runs and during fix cycles. The orchestrator moves it to In Test when the validator has passed (the code waits for the user's review), back to In Progress if the user asks for changes, and to Done after the merge is checked. Each move is reported in one line with the link.

**Design decisions.**
- Fixed order of checks, because a failing earlier check makes the later ones meaningless.
- The validator never edits anything. The author and the reviewer stay separate, and the findings format is the only hand-off.
- Every "passed" says where it was seen. Counts the CI does not show (for example the Vitest count) are said to be unseen, not invented.
- Every round starts again at check A, because a fix can break something that passed.
- The code-generator's fix mode never changes tests, so the loop cannot pass by weakening a test.
- The user reviews and merges. The skill only checks the merge afterwards.

**Tested so far.** Not run on a ticket yet. SCRUM-7 (the Hero component) is the first candidate.

**Files.**
- `SKILL.md`: instructions.
- `references/standards-checklist.md`: the checkable rules of check B, each with the code-generator rule it comes from and a must or should level.
- `references/validation-report-template.md`: the report, the findings format, the review handover and the merge check.

**Best practices.** See `BEST-PRACTICES.md`, section 8.

---

## Compatibility notes

- Skills follow the open Agent Skills format: a folder with a `SKILL.md` that starts with `name` and `description`, plus optional reference files. Claude imports them as ZIP files.
- The skills contain no Claude-specific tool calls, so they can be used with other AI tools. Where a platform cannot load skills by name, paste the `SKILL.md` content into the system prompt or project instructions and attach the reference files.
- The orchestrator refers to stage skills by name. On platforms without named skills, give the AI the relevant stage `SKILL.md` when that stage starts.

## Change log

| Date | Change |
|------|--------|
| 2026-12-17 | `validator` 1.0.1 and the checks workflow: the workflow now writes the Vitest result (counts and failed test names) as a CI annotation, like Playwright, and the validator reads both. Wording change in the validator, no change in behavior |
| 2026-12-17 | New skill `validator` 1.0 (stage 5), `code-generator` 1.4 (fix mode) and `codegen-orchestrator` 1.11 (stage 5, a fix loop of up to 3 cycles approved once, the stop options, the pull request handover and Jira status updates To Do, In Progress, In Test, Done). Backward compatible: without stage 5 the workflow runs as before |
| 2026-12-17 | `codegen-orchestrator` 1.10: the full Jira ticket is shown only when it is created; status and sprint changes are reported as the new status plus a link, and content changes show only what changes. Backward compatible |
| 2026-12-17 | `codegen-orchestrator` 1.9: in Jira mode the orchestrator asks, per ticket, whether the ticket goes into the current sprint or stays in the backlog, with an "always" answer that is remembered for the workflow and shown in the state block. Backward compatible |
| 2026-12-17 | `codegen-orchestrator` 1.8.1, `test-writer` 1.0.2 and `code-generator` 1.3.1: the `description` line no longer contains angle brackets (`<Jira key>`, `<title-slug>`), and the orchestrator description is shortened from 1046 to 901 characters. Claude refuses to upload a skill whose description has XML-like tags or is over 1024 characters. `scripts/package.py` now checks both, so a bad description stops the build. No change in behavior |
| 2026-12-16 | Added `project-setup` 1.0 (stage P, optional and on demand: audits the Next.js project against a checklist, guides project creation, writes config and example test files on a branch with approval, hands the user the install commands). `codegen-orchestrator` 1.8: environment readiness check (stage skills installed, GitHub access, local tools), stage P in the registry, a project-ready condition before stages 3 and 4, `Environment` line and stage P block in the state template. `test-writer` 1.0.1: points to `project-setup` when the project has no test setup. Decisions in `DECISIONS.md` (D-9, D-10) |
| 2026-12-16 | Added `test-writer` 1.0 (stage 3, optional: approved ticket to tests before the code, with an AC coverage table, a plan checkpoint, and the contract for the code generator; reference rules in `testing-conventions.md`). `code-generator` 1.3 is now stage 4: it works from the approved tests, never edits them, and reports test results next to lint and build. `codegen-orchestrator` 1.7: stage registry with tests first (stage 3 test writing, stage 4 code generation), state template with both stages, new handoff and avoid rules. The checks workflow and the project's `@types/node` move to Node 24 (see `DECISIONS.md`, D-7). Order of the stages decided in `DECISIONS.md` (D-1, D-8) |
| 2026-12-15 | Repository and project, no skill changed: Vitest, React Testing Library and Playwright added to `Code/thesis-poc` with example tests; the checks workflow also runs `npm test` and `npm run test:e2e`; decision log `DECISIONS.md` added (test first, the test tools and why, `@types/node` 22, the unchanged check name, separate pull requests). The test-writer and validator skills are planned |
| 2026-12-06 | Repository rules, no skill changed: changes to the workflow (`AI/`, `.github/`, docs) and to the generated code (`Code/`) go in separate pull requests; workflow branches are named `feature/SCRUM-0-<explanation-of-changes>`. The checks workflow skips install, lint and build, and still reports green, on a branch that changes nothing under `Code/`. Written down in `README.md` and `BEST-PRACTICES.md` |
| 2026-12-06 | `code-generator` 1.2: every UI component it creates is registered on the project's Component Catalog page (`/component-catalog`), and the plan asks the user whether the component should also get its own page at `/component-catalog/<slug>`; new reference `component-catalog.md`, plan and report templates updated. The catalog itself was added to the project `Code/thesis-poc` on the branch `feature/SCRUM-0-component-catalog-page` (an empty registry, the list page, and one dynamic route for the component pages) |
| 2026-12-06 | `code-generator` 1.1: the feature branch is named `feature/<Jira key>-<title-slug>` (the key plus the ticket title in lowercase words joined by hyphens, for example `feature/SCRUM-6-build-a-responsive-configurable-feature-cards-section-in-react`) instead of `feature/<Jira key>`, with the slug rules and the exact name shown in the plan. `codegen-orchestrator` 1.6.1: wording and examples follow the new branch name. The checks workflow `.github/workflows/code-checks.yml` now runs on every push to a `feature/**` branch with no path filter, so that it can be a required status check on `main` (a skipped required check would leave a pull request waiting) |
| 2026-12-06 | Added `code-generator` 1.0 (stage 3, optional: approved ticket to code in an existing project, with a plan checkpoint, Next.js and BEM reference rules, lint and build checks and a hand-off when they cannot be run). `codegen-orchestrator` 1.6: registers stage 3, asks whether to continue to code generation and where the project is, stage 3 block in the state template, new handoff and avoid rules. Added `BEST-PRACTICES.md` (practices per skill with reasons and sources, for the thesis). `INSTALLATION.md` and the README cover the fifth skill and how to run the checks. Generated code always goes on a `feature/<Jira key>` branch. Added the GitHub Actions workflow `.github/workflows/code-checks.yml` (lint and build of `Code/thesis-poc` on every push to a `feature/**` branch) |
| 2026-12-03 | Created `codegen-orchestrator` 1.0 and `ticket-writer` 1.0 |
| 2026-12-03 | Moved skills, docs and scripts under `AI/`; added empty `Code/` folder for generated code |
| 2026-12-03 | `codegen-orchestrator` 1.1: added one-time delivery setup (Jira connection or manual copy), a read-only Jira board and status check (To Do, In Progress, In Test, Done), and a delivery step after each approved ticket; state template gains delivery mode, Jira key, board and board check result |
| 2026-12-03 | Added `MIGRATION.md` to record changes between skill versions, with compatibility and upgrade steps |
| 2026-12-03 | `codegen-orchestrator` 1.2: Jira delivery setup now looks up sites, projects, issue types and boards from Jira and lets the user pick, with a fallback to typed values |
| 2026-12-05 | Added `INSTALLATION.md`, a plain-language setup guide for non-technical users (Claude, Claude Code, ChatGPT, any other assistant) with connector setup, first run, updating and troubleshooting; README links to it and its Claude import steps use the current menu names. No skill versions changed |
| 2026-12-05 | `codegen-orchestrator` 1.5: one-time connector setup (Jira, Miro, Figma) with a connector registry, a read-only availability check, guided connecting and fallbacks; `Connectors` line in the state block; README gains a Requirements section |
| 2026-12-04 | `ticket-writer` 1.3.1: wording fixes in the description and Step 1 (new Part 1 order, both design skills named) |
| 2026-12-04 | `figma-design-analyzer` 1.1: changes from the first live test (tool order, node IDs, generated-code handling, empty results, flows listed as a gap). Docs: real commit hashes filled into `MIGRATION.md`, compatibility table gains a `figma-design-analyzer` column, versioning rules say a pushed version is never edited |
| 2026-12-04 | `ticket-writer` 1.3: the Scenarios section moves to the end of Part 1 (after Open questions, before Part 2); template and example updated |
| 2026-12-04 | Added `figma-design-analyzer` 1.0 (stage 1, reads Figma designs into the same design summary). `codegen-orchestrator` 1.4: stage 1 has one skill per design source and the orchestrator routes by source |
| 2026-12-04 | `ticket-writer` 1.2: asks the test approach on every run and allows `tests: none` when no automated tests are chosen. `design-analyzer` 1.1: adds the `[user answer]` provenance marker |
| 2026-12-03 | Added `design-analyzer` 1.0 (optional stage 1, reads Miro designs or images into a traceable design summary). `codegen-orchestrator` 1.3: stage registry gains an optional stage, the ticket stage becomes stage 2, new `skipped` status, per-ticket design question. `ticket-writer` 1.1: accepts the design summary and adds `design_refs` to the AI spec |
