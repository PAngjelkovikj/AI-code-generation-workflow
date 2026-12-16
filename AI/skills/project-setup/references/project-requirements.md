# What the workflow expects from the project

The checklist for the audit. `required` items must be present before the test and code stages start. `recommended` items are reported but do not block. Facts about versions were checked on 15 and 16 December 2026 against the Next.js documentation (Testing, Vitest and Playwright guides) and the installed packages' own Node requirements. The project's own files win over this list where it says otherwise and the difference is deliberate.

## A. Runtime

| # | Item | Level | How to check | If missing |
|---|------|-------|--------------|------------|
| A1 | Node.js 24.15 or later on the machines that run the project and its checks | required | `.nvmrc` says `24`; `package.json` has `"engines": {"node": ">=24.15.0"}`; the user runs `node -v` | Add `.nvmrc` and `engines` (files); the user installs Node 24 from nodejs.org or with a version manager |
| A2 | `npm` as the package manager, with a committed `package-lock.json` | required | The lockfile exists and `npm ci` is what CI uses | The user runs `npm install` and commits the lockfile |

Reason for A1: the Next.js Vitest guide uses Node 24.15 or later in the 24 line for Vitest 5 and jsdom 31 (jsdom 31 needs `^22.22.2` or `^24.15.0`, Vitest 5 needs `^22.12.0` or `^24.0.0`). The workflow standardises on 24 (see `DECISIONS.md`, D-7, in the repository).

## B. The application

| # | Item | Level | How to check |
|---|------|-------|--------------|
| B1 | Next.js with the App Router (`src/app/` or `app/`) | required | `next` in `dependencies`; an `app` folder with `layout.tsx` |
| B2 | TypeScript with `strict: true` | required | `tsconfig.json` |
| B3 | An `src/` folder and the import alias `@/*` pointing to `src/*` | required | `tsconfig.json` `paths`; the folders |
| B4 | ESLint with `eslint-config-next` and a `lint` script | required | `package.json`, `eslint.config.*` |
| B5 | CSS Modules for component styles (no Tailwind as the only styling) | required | Existing `*.module.css` files or no styling yet; no conflicting convention |
| B6 | `AGENTS.md` at the project root | recommended | The file exists. If it points to the installed Next.js docs in `node_modules`, the code stage reads them. `create-next-app` writes it |
| B7 | Component Catalog (`src/components/ComponentCatalog/`, `src/app/component-catalog/`) | recommended | The folders and `catalogEntries.tsx` exist. If not, the code generator offers to build it on first use (its own rules); do not build it here |

## C. Test tools

| # | Item | Level | How to check |
|---|------|-------|--------------|
| C1 | Dev dependencies: `vitest`, `@vitejs/plugin-react`, `jsdom`, `@testing-library/react`, `@testing-library/dom`, `vite-tsconfig-paths`, `@playwright/test` | required | `devDependencies`, and present in `package-lock.json` |
| C2 | `@types/node` at major version 24 | required | `devDependencies` (Vitest 5 needs 22 or later; 24 matches the runtime) |
| C3 | Scripts `test` (`vitest run`), `test:watch` (`vitest`), `test:e2e` (`playwright test`) | required | `package.json` |
| C4 | `vitest.config.mts`: jsdom, `tsconfigPaths()` and the React plugin, `setupFiles`, `include: src/**/*.test.{ts,tsx}` | required | The file |
| C5 | `vitest.setup.ts`: cleanup after each test | required | The file |
| C6 | `playwright.config.ts`: `testDir: ./e2e`, Chromium, a `webServer` that builds and starts the production server in CI and uses the dev server locally | required | The file |
| C7 | `e2e/` folder with at least one browser test | required | The folder |
| C8 | At least one component test next to a component | required | A `*.test.tsx` file |
| C9 | `.gitignore` entries for `test-results/`, `playwright-report/`, `blob-report/`, `playwright/.cache/` | recommended | `.gitignore` |
| C10 | The Playwright browser installed on the machine that runs the browser tests (`npx playwright install chromium`; in CI with `--with-deps`) | required for running | The user's report, or the CI run |

## D. Repository and checks

| # | Item | Level | How to check |
|---|------|-------|--------------|
| D1 | The project is in a Git repository with a GitHub remote | required for the CI route | `.git`, `git remote -v`; the user's statement |
| D2 | A checks workflow in `.github/workflows/` that runs on every `feature/**` push (lint, component tests, build, browser tests) on Node 24 | recommended (required for the "CI" route of the code stage) | The workflow file. Template in `setup-files.md` |
| D3 | GitHub Actions is enabled for the repository | required for D2 | `cannot check` from files; ask the user or read a run |
| D4 | Branch protection on `main` with the checks job as a required status check, and a pull request required | recommended | `cannot check` from files; ask the user. The AI cannot change these settings; the owner does, in GitHub's settings |
| D5 | A `CODEOWNERS` file | recommended | `.github/CODEOWNERS` |

## E. Proof that it works

| # | Item | Level | How to check |
|---|------|-------|--------------|
| E1 | `npm run lint`, `npm test`, `npm run build` and `npm run test:e2e` all pass on the example tests | required | The user's report or a CI run (labeled as such) |

## Notes

- The Component Catalog and the example feature code are not "setup"; the code generator owns them. Setup only reports whether the catalog exists.
- Items the AI cannot see (GitHub settings, the user's Node version) are `cannot check` until the user answers. Ask a direct question for each.
- Do not add tools that are not listed (a second test runner, Storybook, Prettier, Husky). Storybook gets its own setup when its skill exists.
