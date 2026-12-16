# Decisions

A log of the technical decisions made while building the workflow and its test project, with the options that were considered and the reasons for the choice. It is written for the thesis documentation. Practices that each skill applies are in `BEST-PRACTICES.md`; this file records choices about tools and the repository.

Each entry has: the decision, the options considered, why this option was chosen, what it costs, and the sources. Sources marked "docs" were read from the official documentation on the date of the entry.

## D-1: Test first, not code first (2026-12-15)

**Decision.** The workflow writes the tests before the code. The test-writing stage comes before the code-generation stage, and a validator stage after it checks every acceptance criterion (AC).

**Options.** Code first with tests written afterwards; test first.

**Why.**
- The ticket's AI spec already has what tests need: ACs, Given/When/Then scenarios, interfaces, a data model, edge cases and the file list.
- Tests that are written after the code, by the same AI, tend to describe what the code does and not what the ticket asks. Tests written from the ticket alone are independent of the implementation, so they are a fair judge.
- The code generator gets a clear goal (make these tests pass), and the validator gets objective evidence per AC.

**Costs and limits.**
- The tests fail until the code exists. The required check on the ticket branch can be red in between; the report must say this is expected.
- Tests need the file paths, component names and props that the spec lists under `deliverables` and `interfaces`.
- Some ACs cannot be judged by an automated test (for example "matches the design"). They are marked as manual checks.
- The tests cannot run in the AI's own environment (no network). They run in GitHub Actions, as lint and build do.
- A ticket with `tests: none` skips the stage.

**Status.** Decided. The test-writer skill (stage 3) is written and the code generator is now stage 4 (D-8). The validator skill is not written yet.

## D-2: Vitest with React Testing Library, and Playwright (2026-12-15)

**Decision.** Component tests use Vitest with React Testing Library in jsdom. Browser tests use Playwright (Chromium). Storybook tests, added later, use Storybook's Vitest addon.

**Options.** Jest, Vitest, Cypress and Playwright, the four tools the Next.js testing guide documents.

| Layer | Tool | Used for |
|-------|------|----------|
| Component tests | Vitest and React Testing Library | What a component renders and does for given props (content from props, one link per card, empty list, long text) |
| Browser tests | Playwright | What needs a real browser: the number of columns at exact widths (767, 768, 1199, 1200 px), no sideways scroll at 320 px, keyboard use, `async` Server Components |
| Storybook tests (later) | Storybook Vitest addon | Components in isolation, interactions, accessibility checks |

**Why.**
- Vitest over Jest: it runs TypeScript and ESM without extra setup, and it is the engine under Storybook's Vitest addon. Choosing Jest would mean a second test tool later.
- Playwright over Cypress: it is the browser that Storybook's addon already uses, it can set the window to exact widths (the responsive ACs need this), and it runs in GitHub Actions without extra services.
- Two layers because jsdom has no layout engine. It cannot check media queries or column counts, so layout ACs need a real browser.
- The Next.js docs say that `async` Server Components are not fully supported by some unit-test tools, and recommend end-to-end tests for them. The test writer chooses Playwright for those.

**Open point.** Vitest's own documentation recommends browser mode (a real browser) over jsdom for components that depend on CSS, focus or browser APIs. We use jsdom for content tests and Playwright for the rest, because it is fast and Next.js documents it. Storybook's Vitest addon, planned later, runs components in a real browser, which covers part of this. Revisit when Storybook is added.

**Costs.**
- More dev dependencies and a browser download in CI (the browser step adds time to every `Code/` branch).
- In CI Playwright builds and starts the production server itself, so the app is built twice. A later change can start the server from the build the job already made.

**Sources.** Next.js docs, Testing guide (https://nextjs.org/docs/app/guides/testing); Storybook docs, Vitest addon (https://storybook.js.org/docs/writing-tests/integrations/vitest-addon).

## D-3: Test files in the project (2026-12-15)

**Decision.** Component tests sit next to the component as `<Name>.test.tsx` and are found by `src/**/*.test.{ts,tsx}`. Browser tests are in `e2e/`. Dependencies are installed on the owner's computer, so that `package-lock.json` stays in sync with `package.json` (`npm ci` fails otherwise).

**Why.** The AI's environment has no network, so it cannot generate the lockfile. Writing guessed versions into `package.json` would also give a lockfile that does not match.

**Status.** Added in PR #5 with two example test files for the Component Catalog.

## D-4: `@types/node` raised from 20 to 22 (2026-12-15)

**Problem.** Installing the test packages failed with `ERESOLVE`: Vitest 5.1.2 needs `@types/node` 22 or newer (`^22.0.0 || >=24.0.0`), and the project had `^20`.

**Decision.** Raise `@types/node` to 22 (installed 22.20.x). Do not use `--force` or `--legacy-peer-deps`, because they accept a mismatched dependency tree.

**Why.** The CI workflow ran Node 22 at the time, so the type definitions matched the runtime. (Superseded by D-7: Node and `@types/node` move to 24.) Vite 8 also needs Node 20.19 or newer, or 22.12 or newer, on the computer that runs the project.

## D-5: The check keeps its name (2026-12-15)

**Decision.** The CI job is still named "Lint and build (Code/thesis-poc)", although it now also runs the tests.

**Why.** That name is the required status check on `main`. Renaming the job would leave the rule waiting for a check that never appears until someone changes the branch protection rule in the GitHub settings. The AI cannot change those settings.

## D-6: Workflow changes and generated code go in separate pull requests (2026-12-06)

**Decision.** Changes under `AI/`, `.github/` and the docs never share a pull request with changes under `Code/`. Workflow branches are named `feature/SCRUM-0-<explanation>`, code branches `feature/<Jira key>-<ticket-title>`.

**Why.** The tool and its output are reviewed, versioned and reverted separately. The check workflow skips lint, tests and build for a branch that changes nothing under `Code/`, and still reports green, so that the required check never waits.

## D-7: Node 24 for CI and the project (2026-12-16)

**Decision.** The checks workflow runs on Node 24 (`node-version: 24`, which resolves to the latest 24.x), and the project's `@types/node` moves from 22 to 24, with `engines` and `.nvmrc` pointing at Node 24.

**Options.** Stay on Node 22 (which satisfies the packages' own requirements) or move to Node 24, the line the Next.js Vitest guide uses.

**Why.**
- The Next.js Vitest guide says Vitest 5 and jsdom 31 need a newer Node than Next.js's minimum, names Node 24.15 or later in the 24 line, and installs `@types/node@24` to match.
- jsdom 31 requires `^22.22.2 || ^24.15.0 || >=26`, Vitest 5 requires `^22.12.0 || ^24.0.0 || >=26`. Node 22 therefore works, and the first CI runs on Node 22 were green, but it is not the version the documentation uses, and the packages' newest support sits on 22.22.2 and later. Using the documented version removes a source of failures that appear only in CI.
- `@types/node` should match the runtime, so it moves with it.

**Costs.** Anyone who runs the project needs Node 24.15 or later (an `.nvmrc` file and the `engines` field say so). The dependency tree is regenerated on the owner's computer, because the AI's environment cannot install packages. This is a change to `Code/`, and so it is a separate pull request from the workflow change, which is under `.github/` (D-6).

**Sources.** Next.js docs, Vitest guide (https://nextjs.org/docs/app/guides/testing/vitest); `package-lock.json` engines fields.

## D-8: Stage order and numbering (2026-12-16)

**Decision.** The registry is: 1 design analysis, 2 ticket, 3 test writing (`test-writer`), 4 code generation (`code-generator`). A later stage will validate every acceptance criterion before the workflow moves on, and a documentation stage will follow. Code generation was stage 3 and is now stage 4.

**Why.**
- Test first (D-1) means tests exist before code.
- Both stages stay optional. A ticket with `tests: none` skips stage 3. A user who wants only the ticket skips both. A user may skip tests and go straight to code, and the code generator then works as before.
- Tests and code share one branch and one pull request per ticket (`feature/<Jira key>-<title-slug>`), so a reviewer sees the test and the code that satisfies it together. The workflow's own files go in separate pull requests (D-6).

**Rules that keep the order honest.**
- The code generator never edits tests. A test that contradicts the ticket goes back to stage 3 with the user.
- The test writer does not set up Vitest or Playwright. Setting them up is a change to the project (D-3).
- The browser tests reach a component through its entry on the Component Catalog page, so the test plan fixes the entry's slug and title, and the code generator must register exactly that.
- Stage 3 is approved on a review of the tests against the ticket (they cannot pass without code). Stage 4 is approved on test, lint and build results.

**Costs.** Stage numbers in the orchestrator's state block changed (orchestrator 1.7). The tests fail until the code exists, so a pushed test-only branch shows a red check; the skill therefore does not push on its own.

## D-9: Project setup is its own skill, `project-setup` (2026-12-16)

**Decision.** Checking and setting up the project (Next.js app, Node version, test tools, config files, scripts, the checks workflow) is a separate optional skill, stage P, run on demand once per project. The orchestrator decides whether to run it. It does not contain the setup steps itself.

**Options.** (a) Check and guide only, in the orchestrator; (b) check, guide and always write the files, in the orchestrator; (c) a separate skill. The owner chose (c).

**Why.**
- The setup has its own checklist, file templates, commands and two checkpoints, which would make the orchestrator long and mix coordination with work.
- It runs once per project, not once per ticket, so it does not belong in the numbered per-ticket sequence.
- A separate skill can be installed, versioned and documented on its own, like the others.

**Rules that came from earlier problems.**
- The user installs packages, and `package-lock.json` comes from npm. The AI's environment cannot reach the package registry, and `npm ci` fails when the lockfile does not match `package.json` (D-3).
- No `--force` or `--legacy-peer-deps`; a conflict is explained and the command corrected (D-4).
- Setup changes go on their own branch, with approval, and not on `main`. In this repository, workflow files and project files are separate pull requests (D-6).
- Only Next.js App Router projects with TypeScript and CSS Modules are covered, because the test and code skills are written for them.

**Costs.** One more skill to maintain and keep in step with the real project: the checklist and templates mirror what was built by hand for `Code/thesis-poc` and have not been run on a second project yet.

## D-10: Environment readiness check in the orchestrator (2026-12-16)

**Decision.** After the connector and delivery setup, the orchestrator checks what the stages the user wants will need: that the stage skills are installed, how the AI reaches GitHub, and, when the user will run commands, the local tools (Node 24.15 or later, npm, git). The project itself is checked by `project-setup`.

**Why.** Earlier the orchestrator checked only the Jira, Miro and Figma connectors. The test and code stages also depend on skills that may not be uploaded (the old uploaded copies do not update from the repository), on whether the AI can read the repository, push a branch and read CI results, and on the user's Node version. Each of these failed or would fail silently during this project's own work, so they are checked once at the start.

**Rules.** The checks are read-only. Nothing is claimed without a check. Each has a fallback, so nothing blocks the workflow. No credentials are requested. GitHub is not in the connector registry, because a connector for it could not be confirmed in the registry search on 16 December 2026 (the search covers part of the directory); access is checked by what the platform actually offers (a connector, `gh` or `git`, attached files, or nothing).

