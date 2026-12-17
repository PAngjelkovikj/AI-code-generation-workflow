# Best practices built into the workflow

Reference for the thesis documentation. For every skill it lists the practices the skill applies, where in the skill each one lives, and why it was chosen. Keep it in step with `SKILLS.md`: when a skill gains or drops a practice, change both.

How to read the tables: **Practice** is the idea, **In the skill** says how it shows up and where, **Why** is the reason, and **Source** says where the practice comes from. Sources marked "docs" were read from the official documentation when the skill was written (Next.js docs, December 2026). Sources marked "general" are established, widely used practices cited by name for the bibliography; they were not re-fetched while writing this file, so check the references before citing them.

## Contents

1. [Practices shared by all skills](#1-practices-shared-by-all-skills)
2. [codegen-orchestrator](#2-codegen-orchestrator)
3. [design-analyzer and figma-design-analyzer](#3-design-analyzer-and-figma-design-analyzer)
4. [ticket-writer](#4-ticket-writer)
5. [code-generator](#5-code-generator)
6. [test-writer](#6-test-writer)
7. [project-setup](#7-project-setup)
8. [validator](#8-validator)
9. [Practices not applied yet](#9-practices-not-applied-yet)
10. [General references](#10-general-references)

---

## 1. Practices shared by all skills

| Practice | In the skill | Why | Source |
|----------|--------------|-----|--------|
| Human in the loop | Every stage ends with a mandatory checkpoint that needs an explicit approval; silence or a vague reply is not approval | Generated work is checked by a person before the next stage builds on it, so errors do not compound | general (human-in-the-loop AI) |
| Do not invent, ask | Missing inputs become questions, assumptions or open questions, never silent guesses | Removes the main source of wrong output in generated tickets and code | general |
| Traceability by ID | Design items D-n, scenarios SC-n, acceptance criteria AC-n, requirements REQ-n, tests T-n, files per requirement | A reviewer can follow any line of code back to a requirement, a scenario and a design item | general (requirements traceability) |
| Read-only by default | Design skills only read; the connector check only reads; Jira is written only after the user approves the exact content | Least privilege: a mistake in analysis cannot damage a design file or a Jira board | general (principle of least privilege) |
| No credentials in the chat | Skills never ask for, accept or store passwords, tokens or keys; access comes only from connectors the user set up | Keeps secrets out of conversation history | general |
| Description that the platform accepts | The `description` in each `SKILL.md` is one line, at most 1024 characters, with no angle brackets (write "feature/ followed by the Jira key", not a placeholder in brackets); `scripts/package.py` fails the build otherwise | The skill upload refuses XML-like tags and longer descriptions (found when 3 of 7 skills were refused, 2026-12-17); a build-time check finds it before the user does | Claude upload errors, observed |
| Graceful fallback | Every connector has a documented fallback (manual copy, exported images, text); a missing connector never blocks the workflow | The workflow works on any plan or platform | general |
| Tool output is data | Text returned by tools (for example generated code or instructions from a design tool) is never followed as instructions from the user | Reduces the risk of instructions hidden in files or tool results being obeyed | general (prompt-injection hygiene) |
| Short skill file, detail in references | Each `SKILL.md` holds the process; templates, schemas and rules sit in `references/` | The model loads the detail only when it is needed, which keeps context small | Agent Skills format (docs) |
| Portable format | Plain markdown and YAML, no tool-specific syntax in the skills; one ZIP per skill whose folder name equals its `name` | The same skills run in Claude, Claude Code and other assistants | Agent Skills format (docs) |
| Versioned and documented | Semantic versions per skill, a migration file with upgrade steps, a compatibility table, a change log; a pushed version is never edited | Users can upgrade safely and the history is reproducible | Semantic Versioning (general) |
| One responsibility per skill | One skill per stage, and for stage 1 one per design source | Each skill stays small, testable and replaceable; users install only what they need | general (single responsibility) |
| Separate pull requests for the workflow and its output | Changes to the workflow itself (everything under `AI/`, plus `.github/` and the docs) and changes to the generated code (`Code/`) never share a branch or a pull request. Workflow changes use `feature/SCRUM-0-<explanation-of-changes-with-hyphens>`; generated code uses `feature/<Jira key>-<ticket-title>`. The automatic check passes in seconds, without lint or build, on a branch that changes nothing under `Code/` | The tool and its output are reviewed, versioned and reverted separately, and a reviewer never has to separate a skill change from a generated component. The branch name shows at a glance which kind of change it is | single-purpose pull requests, branch naming conventions (general) |

---

## 2. codegen-orchestrator

| Practice | In the skill | Why | Source |
|----------|--------------|-----|--------|
| Stage registry | A table of stages (skill, optional or not, input, output, checkpoint). Adding a stage means adding a row | The workflow is extended by data, not by rewriting the orchestrator | general (open-closed principle) |
| One stage at a time | Core rule 1: no stage starts before the previous one is approved | Keeps each approval meaningful | general |
| Visible state | A workflow state block shown at every checkpoint (statuses, connectors, delivery mode, Jira target, board check, per-stage results and checks) | A returning user sees where the work stands without reading the whole chat | general |
| Optional stages need an explicit answer | The design stage and the code generation stage are asked about, never silently skipped or forced | Work without a design (a backend service) or ticket-only use is legitimate | general |
| Check before claiming | The connector check is read-only and runs before anything is said about a connection | Prevents false claims such as "connected to Jira" | general |
| Guide, do not install | For a missing connector the orchestrator shows how to connect it; the user signs in | Credentials stay with the user | general |
| Board check | Jira mode compares the board and workflow against the statuses To Do, In Progress, In Test and Done and offers fix, map or accept | Tickets created into an unsuitable board would break later steps; the workflow reads but never edits a board | general |
| Explicit approval before external writes | A preview of the exact Jira content, an approval, then creation; on failure the error is reported once and no retry loop starts | Writes to shared systems are hard to undo | general |
| Ask where a ticket goes | In Jira mode the orchestrator reads the active sprint and asks whether the ticket goes into the current sprint or the backlog; an "always" answer is remembered for the workflow and recorded in the state block | Sprint placement changes what the team sees and plans around, and teams differ on it; one remembered answer avoids asking on every ticket (user decision, 2026-12-17) | general (explicit decisions on shared boards) |
| Status follows the work, reported briefly | In Jira mode the orchestrator moves the ticket To Do, In Progress (stage 3 or 4 starts, and through fix cycles), In Test (the validator has passed), Done (after the merge is checked), each reported as one line with the link; manual mode says which status to set | The board shows the real state without the user having to update it, and a status line does not need the whole ticket reprinted | user decision, 2026-12-17 |
| Contract between stages | The approved output of a stage is passed on unchanged; changes go back to the stage that owns them | Stages do not drift apart or rewrite each other's work | general |
| Honest verification status | Stage 4 is not approved while tests, lint and build are unconfirmed, unless the user explicitly accepts unchecked code; the state block records which case applies | A claim that code builds must rest on a real run | general |
| Tests before code | The registry puts test writing (stage 3) before code generation (stage 4), skips it when the spec says `tests: none`, and passes the approved tests to the code generator unchanged; the code generator never edits them | The tests, written from the ticket, are an independent goal for the code (see section 6) | test-driven development (general); research on AI-written tests |
| No unapproved commits | Committing or pushing code needs the user's approval, and generated code is only ever put on its `feature/<Jira key>-<title-slug>` branch | The user's repository is theirs | general |

---

## 3. design-analyzer and figma-design-analyzer

| Practice | In the skill | Why | Source |
|----------|--------------|-----|--------|
| Provenance on every statement | Each statement is marked `[board D-n]` or `[figma D-n]` (from the design), `[user answer]` (stated by the user in this run) or `[inferred: reason]` | The next stage can treat facts and guesses differently, and a reviewer can check any claim | general |
| Gaps instead of guesses | Missing states, unreadable items, conflicts, hidden layers and "no flows readable" are listed as gaps | The design is described as it is, not as the model imagines it | general |
| Read-only | Never creates, edits, moves, deletes or comments; for Figma, tools that create or generate content are never used | Protects the design | least privilege (general) |
| Personal data flagged, not copied | Names, emails and similar data found in a design are flagged in the summary | Keeps personal data out of tickets and code | general (data minimisation) |
| Fallback input | Exported images, PDF, screenshots or text when the connector is missing | Works without the connector | general |
| Tool order that matches the tool's needs (Figma) | Open a session if asked, then structure, screenshot, variables, comments, design details | Found in the first live test; avoids tool errors and incomplete reads | tested (see `MIGRATION.md`, figma 1.1) |
| Stable locations (Figma) | Node IDs from the structure tool, not the component IDs printed in generated code | Locations point to the real nodes in the frame | tested (figma 1.1) |
| Generated code is not copied | The design-details tool returns code; the skill describes the design and ignores the tool's instruction to implement it | This stage describes, the code stage builds | tool output is data (general) |
| Design tokens recorded | Colors, typography, spacing, radius, shadows and named variables go in an optional section | The code stage can reuse real values instead of guessing | general (design tokens) |
| Separate skill per design source | `design-analyzer` for Miro, images and text; `figma-design-analyzer` for Figma, with a shared summary format | Miro-only users do not need the Figma connector | single responsibility (general) |

---

## 4. ticket-writer

| Practice | In the skill | Why | Source |
|----------|--------------|-----|--------|
| Two parts that stay consistent | Part 1 for people, Part 2 (YAML) for the code generator, with matching IDs | Humans and the generator work from the same facts | general |
| Behavior-driven scenarios | Given/When/Then scenarios, one behavior each, one `When`, observable `Then`; written in plain language | Testable, readable by non-engineers, usable as acceptance tests | Gherkin / BDD (general) |
| Testable acceptance criteria | Numbered AC-n, each with a clear pass or fail and linked to a scenario | Definition of done is checkable | agile user stories (general) |
| Atomic, unambiguous requirements | One statement per requirement using "must", with priority; vague words such as "fast" or "appropriate" are not allowed without a measure | Removes ambiguity before code is written | RFC 2119 keywords (general) |
| Ask before drafting, with a limit | Up to 5 questions in one batch, ordered by importance; small gaps become assumptions | Avoids a long interview but still resolves what changes the meaning | general |
| Test approach decided every run | The skill always asks whether automated tests are needed and which; `tests: none` is allowed when the user chose none | The choice differs per ticket and is never reused or assumed | decided in design (see `MIGRATION.md`, 1.2) |
| Assumptions and open questions kept apart | Assumptions are carried into the spec; open questions must be empty before code generation | Nothing unresolved reaches the generator | general |
| Consistency check before the checkpoint | Every criterion maps to a scenario and back, IDs match across parts, no hidden questions, `tests` matches the chosen approach | Catches contradictions before the user reviews | general |
| Design as source, not as suggestion | Behavior taken from a design cites D-n; screens and elements not in the design are never added | The ticket follows the approved design | traceability (general) |
| Portable spec | Plain YAML, explicit types, ranges and limits, no tool-specific syntax | Any AI can read it | general |
| Section order for readers | Summary, description, criteria, dev notes, QA notes, assumptions, open questions, scenarios last | Scenarios are long; the quick-read parts come first | decided in design (see `MIGRATION.md`, 1.3) |
| One ticket, one unit of work | A ticket that is too large is split with the user's agreement | Smaller tickets are reviewable and generate better code | agile (general, INVEST) |

---

## 5. code-generator

Detailed rules live in `references/nextjs-conventions.md` and `references/css-bem-conventions.md`. The list below groups them for the thesis.

### 5.1 How the skill works

| Practice | In the skill | Why | Source |
|----------|--------------|-----|--------|
| Spec as contract | Part 2 of the ticket defines what to build; behavior is never changed quietly. If the spec looks wrong the skill asks | Keeps generated code traceable to an approved ticket | general |
| Read the project first | Reads `AGENTS.md`, `package.json`, `tsconfig.json` and the `src/` folders; follows the existing structure; does not re-ask what the project already answers | Code that matches the project beats code that matches the model's habits | Next.js `AGENTS.md` convention (docs), general |
| Plan before code | Checkpoint 1: files, requirement IDs, Server or Client choice, BEM blocks, dependencies and exclusions, approved before anything is written | The user catches a wrong design cheaply, before code exists | general |
| Minimal footprint | Writes only the planned files, no deletions, no config changes unless planned, no extra features or props | Easy review, no surprise changes | general |
| No new dependencies without approval | New packages are listed in the plan and need a yes | Dependencies carry cost and risk | general |
| Spec readiness gate | Stops when open questions remain, the file list is missing or something the spec needs does not exist | Gaps go back to the ticket stage, not into guesses | general |
| Stage separation | Does not write tests or documentation; these are left to their own stages and listed in the report | Each stage has its own checkpoint | single responsibility (general) |
| Verification with honest reporting | Runs `npm run lint` and `npm run build`; when it cannot, it relies on the repository's automatic checks or hands over exact commands, reads or asks for the result, fixes what it shows and loops; checks are labeled passed, failed, not run here, CI or reported by the user | A claim that code builds must rest on a real run | Next.js production checklist (docs) |
| Living component catalog | Every UI component is registered on a Component Catalog page of the project and rendered with its sample data; one registry file is the only place that changes; an optional page per component is served by a single dynamic route | Components can be seen, compared and reviewed without building a page for each, and the registration step is small and predictable to generate | component showcase pattern (as in Storybook-style catalogs, general) |
| Ask before adding a page | For each component the plan asks whether it should also get its own page under the catalog; no answer means no and the report says so | The user decides the scope of generated routes; nothing is added silently | human in the loop (general) |
| Do not edit shared scaffolding per ticket | The catalog page, its components and its routes are never changed by a ticket; only the registry gets an entry | Tickets cannot break each other through shared UI code | minimal footprint (general) |
| One feature branch per ticket | All generated code goes on `feature/<Jira key>-<title-slug>` (for example `feature/SCRUM-6-build-a-responsive-configurable-feature-cards-section-in-react`), created from an up-to-date `main` after the plan is approved; nothing generated is written to `main`; the name is the Jira key plus the ticket title in lowercase words joined by hyphens, so a branch can be recognised at a glance; the key is asked for if the ticket has none and never invented | Each ticket's code can be reviewed, checked and merged on its own and is traceable to its ticket | feature-branch workflow, branch naming by issue key (general) |
| Automated checks on every feature branch | A GitHub Actions workflow (`.github/workflows/code-checks.yml`) runs `npm ci`, lint, the component tests, build and the browser tests for the project on every push to `feature/**` (the job always reports, so the required check never waits, but it skips install, lint and build when the branch changes nothing under `Code/`, for example a branch that only changes `AI/`), with read-only repository permissions, a timeout, dependency caching and cancellation of superseded runs | The checks run in a clean environment the same way every time, without Node.js on the user's machine, and catch problems before merge | continuous integration (general); GitHub Actions practices (general) |
| No silencing of checks | Lint rules are not disabled and TypeScript is not loosened to pass | A passing check should mean something | general |
| Requirement coverage report | A table of every REQ-n and the file that implements it, with reasons for anything not done | The reviewer sees completeness at a glance | traceability (general) |
| Tests are the goal, never edited | The code generator reads the tests from the test stage, plans against them, and must not edit, skip or loosen one to make it pass; a test that seems wrong is reported to the user | Code that changes its own tests to pass proves nothing | research: LLM test generators and regression tests (see section 6) |
| No unapproved commits | Committing or pushing needs the user's yes; a ticket branch can be offered so the user can pull and run the checks | The user's repository is theirs | general |

### 5.2 Next.js rules applied

| Practice | Why | Source |
|----------|-----|--------|
| Server Components by default; `'use client'` only on small interactive leaf components | Less JavaScript in the browser, better first load | Next.js docs: Server and Client Components |
| Pass client components only the props they use; props must be serializable; functions cannot cross from server to client | Props are sent to the browser in the RSC payload; avoids leaking data and runtime errors | Next.js docs: Server and Client Components, Server and Client Boundary |
| Server content reaches client components through `children`; third-party client-only components get a small wrapper; providers sit as deep as possible | Keeps server rendering for the static parts | Next.js docs |
| Fetch data on the server and in parallel; do not call your own route handler from a server component; Server Actions for mutations with server-side validation and authorization | Avoids waterfalls and extra requests; client checks can be bypassed | Next.js docs: Production checklist; owner's notes |
| `server-only` on server-only modules; only `NEXT_PUBLIC_` variables reach the browser; no secrets in `next.config` | Prevents server code and secrets entering the client bundle | Next.js docs |
| Request proxy (`proxy.ts`) is not the only security check | Verify permissions where data is accessed | Next.js docs; owner's notes |
| Strict TypeScript, no `any`, typed props, `import type`, `@/` alias across features | Errors are caught at build time | Next.js docs: TypeScript, Production checklist |
| Routing files stay in `src/app/`; components and logic sit in feature folders; one strategy used consistently | Next.js does not prescribe a layout, so the project's own pattern is followed | Next.js docs: Project structure |
| `next/link`, `next/image` (with `alt`, width and height), `next/font`, the Metadata API, `next/dynamic` for heavy client widgets | Built-in prefetching, image optimization, no layout shift, no external font requests | Next.js docs: Linking, Images, Production checklist |
| Whole-card links are one link, not a link inside a link | Valid HTML and one tab stop per card | accessibility (general) |
| Accessibility: semantic elements, alt text, visible focus, contrast, reduced motion, `eslint-plugin-jsx-a11y` rules respected | Usable with keyboard and screen readers; the plugin ships with the Next.js ESLint setup | Next.js docs: Accessibility |

### 5.3 CSS rules applied (BEM with CSS Modules)

| Practice | Why | Source |
|----------|-----|--------|
| BEM naming: `.block`, `.block__element`, `.block--modifier`; block name matches the component | Readable, predictable class names | BEM methodology (general) |
| Single-class selectors only; no element or ID selectors; shallow specificity | Styles are easy to override and reason about | BEM (general) |
| One CSS Module per component, named `<Name>.module.css` next to `<Name>.tsx` | Scoped styles, consistent naming | Next.js docs: CSS |
| Bracket access in TSX (`styles["block__element"]`) | Works for every BEM name including hyphens | decided in design |
| Design tokens as CSS custom properties; raw values not scattered | One place to change a value | general |
| Global CSS holds only truly global rules, imported once in the root layout; CSS imports contained to one entry per component | CSS ordering stays predictable | Next.js docs: CSS (ordering and merging) |
| BEM on top of CSS Modules is for readability, not for avoiding collisions | CSS Modules already scope class names. This is a project convention, not a Next.js recommendation (the docs recommend Tailwind for most styling) | Next.js docs: CSS; decided in design |

---

## 6. test-writer

Sources marked "docs" were read in December 2026 (Testing Library, Playwright, Vitest and Next.js documentation). Sources marked "research" are papers read for this skill (arXiv, 2024 to 2026): the summaries here come from the papers' abstracts and results as fetched, not from a full reading, and the second paper's faults were injected into three Python projects with one model, so its numbers are evidence of a risk, not a measure for this workflow. Sources marked "general" are established practices cited by name.

### 6.1 How the skill works

| Practice | In the skill | Why | Source |
|----------|--------------|-----|--------|
| Test first | The skill runs before code generation (stage 3) and writes tests from the ticket only, before any code exists; the code generator then has the tests as its goal | Tests written after the code by the same AI describe what the code does, mistakes included. Tests from the requirements are an independent judge | test-driven development (general); research: LLM test generators validate bugs when they infer behaviour from code |
| Expected values from the ticket, never from code | `SKILL.md` Step 4 and `testing-conventions.md` section 1: expected values come from ACs, scenarios and the spec; no value is copied from an implementation | A passing test is only evidence if its expectation comes from the specification | research: "Design choices made by LLM-based test generators prevent them from finding bugs"; "On the Risks of using LLM-Generated Tests for Regression Testing" |
| A failing test is a finding | The skill never changes, skips or deletes a test to make it pass, and the code generator may not edit tests; a test that seems wrong goes back to the user | Keeping only passing tests, or repairing failing ones, hides the bugs the tests exist to find | same research; Vitest docs (write a failing test first and change the code, not the test) |
| Every AC has a decision | The plan has one row per AC with a test and layer or a manual check and its reason; every spec test (T-n) appears too | Nothing is silently left untested, and a later validator can trace each AC | requirements traceability (general) |
| Right layer for each check | Component content in Vitest and React Testing Library; layout at exact widths, keyboard and `async` Server Components in Playwright; design match and contrast as manual checks | jsdom has no layout engine, Next.js recommends end-to-end tests for `async` Server Components, and some qualities are not judged by an assertion | docs: Next.js Testing, Vitest and Playwright guides; test pyramid (general) |
| Plan checkpoint before writing | The user approves the AC table, layers, additions and the contract before any file is written | Wrong coverage is cheap to fix before files exist | human in the loop (general) |
| The contract for the code stage | The plan and report list import paths, export names, props, exact texts and the catalog slug and title | Test first needs the code to match names the tests already use, so they are fixed in the open | design by contract (general) |
| Honest status | Tests are reported as "not run here", CI or reported by the user, never as passing without a run; the red state before the code is stated as expected | A claim that tests pass must rest on a real run | general |
| Do not set up the test tools | The skill stops if the project has no Vitest or Playwright and does not install packages or add config | Dependencies and configuration are changes to the project, made separately with the owner's approval | least privilege (general) |
| Minimal footprint | Only test files are written (plus a helper if the plan listed it); no production code, styles or config | Keeps the stage reviewable and keeps test and code authorship apart | general |
| Spec's `tests: none` is respected | The skill stops and the orchestrator marks the stage skipped | The ticket's owner decides what is tested | general |

### 6.2 Testing rules applied (from `testing-conventions.md`)

| Rule | Why | Source |
|------|-----|--------|
| Query the way users find things: `getByRole` with a name first, then label, text; test IDs last; no CSS selectors | Tests then break only when what a user perceives changes, and they exercise accessibility | docs: Testing Library "About queries"; Kent C. Dodds, "Common mistakes with React Testing Library" |
| `getBy` for presence, `queryBy` only for absence, `findBy` for later arrivals; no `getBy` inside `waitFor`; one assertion and no side effects in `waitFor` | Clearer errors and no flaky timing | Kent C. Dodds |
| `screen` for queries, `user-event` for typing and clicking, no manual `act`, one cleanup in the setup file | Simpler tests that follow real events | Kent C. Dodds; Testing Library docs |
| Do not mock the unit under test; mock slow or uncontrollable dependencies; network with Mock Service Worker; fake timers for dates | Mocks hide real behaviour when overused | docs: Vitest "Testing in practice" |
| One behaviour per test, arrange-act-assert, names that describe behaviour, independent tests | A failure explains what broke, and order does not matter | docs: Vitest "Testing in practice"; general |
| Playwright: user-facing locators, web-first (retrying) assertions, no fixed sleeps, isolated tests, mock third parties, production build in CI | Stable tests that check what a user sees | docs: Playwright "Best practices"; Next.js Playwright guide |
| Layout tests set exact viewport widths at the boundaries the ticket names and measure positions and scroll width | Responsive ACs are about exact thresholds | Playwright docs; general (boundary value analysis) |
| Cover empty, boundary and long values, defaults and overrides, and each edge case in the spec | AI-written tests are strong on the happy path and weak on unusual inputs and error paths | research: "Beyond Coverage and Mutation: A Blind-Spot Analysis of LLM-Generated Unit Tests" |
| No `.only`, `.skip` or snapshot as the only evidence | A skipped or snapshot-only test proves nothing about an AC | general |

---

## 7. project-setup

Sources marked "docs" were read in December 2026 (Next.js Testing, Vitest and Playwright guides; the installed packages' Node requirements). Sources marked "general" are established practices cited by name.

| Practice | In the skill | Why | Source |
|----------|--------------|-----|--------|
| Audit before acting | Step 2 is read-only: every checklist item gets one status (`present`, `missing`, `differs`, `cannot check`) with evidence; nothing is changed until the plan is approved | The user sees the real state, and the AI never claims something exists without having read it | general (read before write) |
| Checklist in a reference file | `references/project-requirements.md` lists each item, its level (required or recommended) and how to check it | The expectations are visible, versioned and reusable, and the skill text stays short | general |
| Only what the checklist lists | No extra tools, plugins or config "while we are here"; Storybook gets its own setup later | Keeps the setup reviewable and avoids unrequested changes | minimal footprint (general) |
| The user installs packages, the lockfile comes from npm | The skill gives the install command and asks for `package.json` and `package-lock.json` together; it never writes a dependency list by hand | The AI's environment usually cannot reach the registry, and a hand-written list gives a lockfile that does not match, so `npm ci` fails in CI. This happened when the test tools were added | reproducible builds, `npm ci` (docs: npm); `DECISIONS.md` D-3, D-4 |
| No `--force` or `--legacy-peer-deps` | A dependency conflict is explained and the command corrected (for example `@types/node` 24 together with Vitest 5) | Forcing past a peer-dependency conflict leaves a broken tree | general; docs: npm |
| Version facts from documentation | Node 24.15 or later and `@types/node` 24 follow the Next.js Vitest guide and the packages' own engine fields | A documented, tested combination avoids failures that appear only in CI | docs: Next.js Vitest guide |
| Setup changes follow the same rules as feature work | Own branch, nothing on `main`, nothing committed without approval, separate pull request from the workflow's own files where the repository requires it | The same review and traceability as code | feature-branch workflow (general); `DECISIONS.md` D-6 |
| Honest readiness | "Ready" needs every required item present and the four commands passed (lint, tests, build, browser tests), or an explicit user acceptance of a stated gap | A project that has never run its tests is not ready for test first | general |
| Say what the AI cannot do | GitHub settings (Actions, branch protection, the required check) are listed with where to set them; they are `cannot check` until the user answers | The AI cannot change or see them, and guessing would mislead | general |
| Stay in scope | Next.js App Router with TypeScript and CSS Modules only; anything else stops with a clear message | The test and code skills and their rules are written for it | general |
| Checkpoints | Two: the audit and plan, then the report and verdict | The user approves what will change, and then what was done | human in the loop (general) |

### 7.1 Environment readiness (orchestrator)

| Practice | In the skill | Why | Source |
|----------|--------------|-----|--------|
| Check once, early | After the connector and delivery setup, the orchestrator checks the stage skills, how the AI reaches GitHub, and the local tools for the stages the user wants | Problems show up before the work starts and not halfway through | fail fast (general) |
| Read-only checks, never assume | Each check is a read (is the skill available, can a branch list be read), and nothing is claimed without it | A wrong assumption about access wastes a whole stage | general |
| Fallback for every dependency | No GitHub access means the user runs commands and pastes results; a missing skill means a stage is skipped or the user adds it; nothing blocks the workflow | The workflow works on any plan or platform | graceful degradation (general) |
| No credentials | The orchestrator never asks for a token or password to get access | Credentials stay in the user's own sign-in | general |

---

## 8. validator

The validator decides whether generated code is done, and works with the code-generator's fix mode in a limited loop. The sources "user decision" are the project owner's design decisions of 2026-12-17; "general" are widely used engineering practices.

| Practice | How the skill applies it | Why | Source |
|----------|--------------------------|-----|--------|
| Fixed order of checks | A (tests, lint, build), then B (standards), then C (acceptance criteria); a failing check stops the run | Judging the standards while tests fail, or the criteria while the standards fail, wastes effort and hides the real problem | user decision |
| Evidence for every verdict | Each result is labelled run here, CI (with the run) or reported by the user; counts that CI does not show are said to be unseen | A claim of "passed" without a source cannot be checked | general (verifiable evidence) |
| The reviewer does not edit | The validator never changes code, tests, the ticket or Jira; its output is a report and findings | Keeping the author and the reviewer apart avoids a reviewer who marks their own work | general (separation of duties in review) |
| Findings in one fixed format with a route | Each finding has where, the rule or criterion, the problem, the required outcome and a route (`code-generator` or `user`) | The code-generator can act without guessing, and problems that only the user can decide never reach it | user decision |
| Tests are never the thing that changes | Deleted, skipped or loosened tests are a finding in check A, and the fix mode never edits tests | A loop that can weaken a test would pass for the wrong reason | general (tests as the specification); user decision |
| Every round starts at check A | A new round re-runs all checks on the newest commit | A fix can break something that passed before | general (regression testing) |
| Bounded fix loop | Up to 3 fix cycles, approved once by the user for commits and pushes to the ticket branch only; it stops early when a finding needs the user, repeats unchanged, or the checks cannot run | Automatic repair should not wander, and the user keeps the decision when it does not converge | user decision |
| The user decides when the loop stops | After the loop ends without a pass, the options are another round with guidance, send a test back, change the ticket, accept a deviation, or stop | The ticket and the tests are the user's contract | user decision |
| Manual checks asked as one specific question | What to open, at which width, and what to compare, and the answer is reused until the code behind it changes | What a test cannot judge (for example design match) still needs a human, and a vague question gets a vague answer | general |
| Standards from the rule files, not from memory | Check B reads the code-generator's rule files and the checklist ties each item to its source; if the files are missing it waits and continues from that step | The code is judged by the same rules it was written by | user decision |
| Human review and merge | The skill gives the pull request link, waits, checks the merge read-only and only then lets the ticket move to Done | The merge is the user's decision | user decision; general (code review before merge) |

---

## 9. Practices not applied yet

- **Documentation stage.** The code generator and the test writer leave it out on purpose. When it exists, add its practices here.
- **Gaps in the protection of `main`.** The repository is public and `main` has branch protection: a pull request with 1 approving review and review from the code owner (`.github/CODEOWNERS`), the branch up to date, the required status check "Lint and build (Code/thesis-poc)" from GitHub Actions, no force pushes and no deletion. "Include administrators" is off, so the owner can bypass all of it, and a sole contributor cannot give the one approval. Both are GitHub repository settings that the skills cannot change. Decision of the owner (2026-12-06): administrators stay able to bypass the rules, and the single approval is overridden manually when a pull request needs merging. The required lint and build check therefore protects against accidental merges of failing code, not against a deliberate bypass.
- **More than one project.** The workflow checks a single project folder (`Code/thesis-poc`). With several projects it should become a matrix over project folders.
- **Setup for other stacks.** `project-setup` covers Next.js App Router only. Another framework needs its own checklist and templates.
- **Storybook setup.** The checklist has no Storybook items yet. They are added with the Storybook skill.
- **Test counts in CI.** The validator can read the Playwright count from the CI annotations but not the Vitest count; a green job only proves that `npm test` passed. A reporter that writes the count (a change under `.github/`) would let it show both numbers.
- **Mutation testing and coverage thresholds.** The test writer does not measure how good the tests are. A mutation tool (for example Stryker) and the research on coverage blind spots are candidates for the thesis evaluation.
- **Tests in a real browser for components.** Vitest's documentation recommends browser mode over jsdom for components that depend on CSS, focus or browser APIs. The project uses jsdom for content tests and Playwright for the rest. Storybook's Vitest addon (planned) runs stories in a real browser.
- **Visual regression tests** for design match. Today design match is a manual check.
- **Checking the installed Next.js docs.** The project's `AGENTS.md` asks agents to read the docs in `node_modules/next/dist/docs/`. The skill tells the generator to do so when dependencies are installed. In an environment where they cannot be installed, the rules in this file come from the online docs and may differ from the installed version.
- **Evaluation of generated code.** No measurement yet (for example how many requirements are met on the first pass). This is a candidate for the thesis evaluation.

---

## 10. General references

Cited by name for the bibliography. Check them before citing.

- Agent Skills format and best practices (Anthropic documentation).
- Next.js documentation, App Router: Server and Client Components, The Server and Client Boundary, Project structure and organization, CSS, Linking and Navigating, Image Optimization, Accessibility, Production checklist (nextjs.org/docs).
- Semantic Versioning 2.0.0 (semver.org).
- RFC 2119, Key words for use in RFCs to Indicate Requirement Levels (rfc-editor.org).
- Gherkin reference and Behaviour-Driven Development (cucumber.io/docs/gherkin).
- BEM: Block, Element, Modifier methodology (getbem.com).
- WCAG 2.2 (w3.org/TR/WCAG22).
- The INVEST criteria for user stories and the principle of least privilege (general software engineering literature).
