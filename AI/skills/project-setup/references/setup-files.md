# Setup files and commands

The exact contents the skill writes, and the commands the user runs. Paths are relative to the project root (the folder with `package.json`). The same files exist in this repository's project, `Code/thesis-poc`, and work there; adapt only what is marked `<...>`.

## Creating a new project (when there is none)

The user runs this on their computer, in the folder where the project should be created. The AI does not run it unless it has a shell with network access and the user approves.

```
npx create-next-app@latest <project-name>
```

Answer the prompts like this: TypeScript yes, ESLint yes, Tailwind CSS no, `src/` directory yes, App Router yes, import alias `@/*`. If the command offers other options (for example a different linter or a compiler choice), keep the default unless the ticket's stack says otherwise, and tell the AI what was chosen. Run `npx create-next-app@latest --help` to see the current options.

Next steps, for the user: put the project in a Git repository (`git init` if `create-next-app` did not), create a repository on GitHub, and push. Then the setup audit starts.

## Files the skill writes

### `.nvmrc`

```
24
```

### `package.json` (only these changes)

```json
{
  "engines": { "node": ">=24.15.0" },
  "scripts": {
    "test": "vitest run",
    "test:watch": "vitest",
    "test:e2e": "playwright test"
  }
}
```

Merge these into the existing keys. Do not add `devDependencies` by hand (see the install command below).

### `vitest.config.mts`

```ts
import react from "@vitejs/plugin-react";
import tsconfigPaths from "vite-tsconfig-paths";
import { defineConfig } from "vitest/config";

// Component and unit tests. Browser tests live in e2e/ and run with Playwright.
export default defineConfig({
  plugins: [tsconfigPaths(), react()],
  test: {
    environment: "jsdom",
    setupFiles: ["./vitest.setup.ts"],
    include: ["src/**/*.test.{ts,tsx}"],
  },
});
```

### `vitest.setup.ts`

```ts
import { cleanup } from "@testing-library/react";
import { afterEach } from "vitest";

// Remove rendered components after every test (globals are not enabled).
afterEach(() => {
  cleanup();
});
```

### `playwright.config.ts`

```ts
import { defineConfig, devices } from "@playwright/test";

const isCI = Boolean(process.env.CI);

// Browser tests: layout at exact widths, keyboard use, async Server Components.
export default defineConfig({
  testDir: "./e2e",
  fullyParallel: true,
  forbidOnly: isCI,
  retries: isCI ? 2 : 0,
  reporter: isCI ? "github" : "list",
  use: {
    baseURL: "http://localhost:3000",
    trace: "on-first-retry",
  },
  projects: [{ name: "chromium", use: { ...devices["Desktop Chrome"] } }],
  webServer: {
    // In CI test the production build; locally use the dev server.
    command: isCI ? "npm run build && npm run start" : "npm run dev",
    url: "http://localhost:3000",
    reuseExistingServer: !isCI,
    timeout: 180_000,
  },
});
```

### `.gitignore` (append)

```
# playwright
/test-results/
/playwright-report/
/blob-report/
/playwright/.cache/
```

### Example tests (prove that the tools work; the test writer replaces them with real tests)

`src/setup-check.test.tsx`:

```tsx
import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

describe("test setup", () => {
  it("renders a component and finds it by role", () => {
    render(<h1>Hello</h1>);

    expect(screen.getByRole("heading", { level: 1, name: "Hello" })).toBeTruthy();
  });
});
```

`e2e/setup-check.spec.ts`:

```ts
import { expect, test } from "@playwright/test";

test("the home page opens", async ({ page }) => {
  const response = await page.goto("/");

  expect(response?.ok()).toBe(true);
});
```

The example tests may be deleted once the project has real tests. The audit then needs C7 and C8 to be satisfied by those.

### `.github/workflows/code-checks.yml` (checks on every feature branch)

Replace `<project folder>` (for example `Code/thesis-poc`, or `.` for a project at the repository root) and `<change filter>` (the folder prefix to watch, for example `Code/`; for a project at the root, remove the change-detection step and the `if:` lines so every push runs the checks). The job name is the status check that branch protection can require, so choose it once and keep it.

```yaml
name: Code checks

on:
  push:
    branches:
      - "feature/**"
  workflow_dispatch:

concurrency:
  group: code-checks-${{ github.ref }}
  cancel-in-progress: true

permissions:
  contents: read

env:
  NEXT_TELEMETRY_DISABLED: "1"

jobs:
  lint-and-build:
    name: Lint and build (<project folder>)
    runs-on: ubuntu-latest
    timeout-minutes: 20
    defaults:
      run:
        working-directory: <project folder>
    steps:
      - name: Check out the branch (with history, to compare with main)
        uses: actions/checkout@v4
        with:
          fetch-depth: 0

      - name: Find out whether the project changed
        id: changes
        working-directory: .
        run: |
          if [ "${{ github.event_name }}" = "workflow_dispatch" ]; then
            echo "code_changed=true" >> "$GITHUB_OUTPUT"
          elif git diff --name-only origin/main...HEAD | grep -q '^<change filter>'; then
            echo "code_changed=true" >> "$GITHUB_OUTPUT"
          else
            echo "code_changed=false" >> "$GITHUB_OUTPUT"
            echo "No project changes compared with main. The checks are skipped." >> "$GITHUB_STEP_SUMMARY"
          fi

      - name: Set up Node.js
        if: steps.changes.outputs.code_changed == 'true'
        uses: actions/setup-node@v4
        with:
          node-version: 24
          cache: npm
          cache-dependency-path: <project folder>/package-lock.json

      - name: Install dependencies
        if: steps.changes.outputs.code_changed == 'true'
        run: npm ci

      - name: Lint
        if: steps.changes.outputs.code_changed == 'true'
        run: npm run lint

      - name: Component tests (Vitest)
        if: steps.changes.outputs.code_changed == 'true'
        run: npm test

      - name: Build
        if: steps.changes.outputs.code_changed == 'true'
        run: npm run build

      - name: Install the browser for Playwright
        if: steps.changes.outputs.code_changed == 'true'
        run: npx playwright install --with-deps chromium

      # Playwright builds and starts the production server itself in CI
      # (see playwright.config.ts), so the app is built a second time here.
      - name: Browser tests (Playwright)
        if: steps.changes.outputs.code_changed == 'true'
        run: npm run test:e2e

      - name: Keep the Playwright report when the browser tests fail
        if: failure() && steps.changes.outputs.code_changed == 'true'
        uses: actions/upload-artifact@v4
        with:
          name: playwright-report
          path: <project folder>/playwright-report/
          if-no-files-found: ignore
          retention-days: 7
```

Why the job always runs and skips steps instead of using a path filter: a required status check that never starts leaves a pull request waiting forever (see `DECISIONS.md` in the repository).

## Commands the user runs

In the project folder, with Node 24.15 or later (`node -v` shows the version):

```
npm install -D @types/node@24 vitest @vitejs/plugin-react jsdom @testing-library/react @testing-library/dom vite-tsconfig-paths @playwright/test
npx playwright install chromium
npm run lint
npm test
npm run build
npm run test:e2e
```

Then commit `package.json` and `package-lock.json` together with the files the AI wrote, and push the branch.

Notes:
- The command installs the current versions at the time it is run. The versions known to work together in this repository on 16 December 2026 are Vitest 5.1, jsdom 31.3, React Testing Library 16.3, `@playwright/test` 1.66, `@vitejs/plugin-react` 6.3 and `vite-tsconfig-paths` 6.1.
- If npm stops with `ERESOLVE` (a dependency conflict), do not use `--force` or `--legacy-peer-deps`. Paste the error to the AI. The conflict seen before was `@types/node` 20 against Vitest 5, which needs 22 or later; raising it to 24 in the same command fixes it.
- On Linux CI machines the browser needs system libraries: use `npx playwright install --with-deps chromium` there (the workflow does).
- `npm ci` in CI fails when `package-lock.json` does not match `package.json`, so the lockfile must be committed with the install.

## GitHub settings (the owner does these in the browser; the AI cannot)

- Actions enabled for the repository (Settings, Actions).
- Optional but recommended: a branch protection rule on `main` that requires a pull request and the status check named like the workflow job ("Lint and build (<project folder>)"). The check only appears in the list after it has run once.
- Optional: a `CODEOWNERS` file at `.github/CODEOWNERS`, for example `* @<owner>`.
