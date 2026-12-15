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

**Status.** Decided. The test-writer skill and the validator skill are not written yet.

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

**Why.** The CI workflow runs Node 22, so the type definitions now match the runtime. Vite 8 also needs Node 20.19 or newer, or 22.12 or newer, on the computer that runs the project.

## D-5: The check keeps its name (2026-12-15)

**Decision.** The CI job is still named "Lint and build (Code/thesis-poc)", although it now also runs the tests.

**Why.** That name is the required status check on `main`. Renaming the job would leave the rule waiting for a check that never appears until someone changes the branch protection rule in the GitHub settings. The AI cannot change those settings.

## D-6: Workflow changes and generated code go in separate pull requests (2026-12-06)

**Decision.** Changes under `AI/`, `.github/` and the docs never share a pull request with changes under `Code/`. Workflow branches are named `feature/SCRUM-0-<explanation>`, code branches `feature/<Jira key>-<ticket-title>`.

**Why.** The tool and its output are reviewed, versioned and reverted separately. The check workflow skips lint, tests and build for a branch that changes nothing under `Code/`, and still reports green, so that the required check never waits.
