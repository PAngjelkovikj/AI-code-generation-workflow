# Testing conventions for generated tests

Rules for the tests the test writer produces for a Next.js App Router project (Vitest with React Testing Library, and Playwright). They come from the official documentation of those tools (read December 2026), from research on AI-written tests, and from established testing practice. The project's own files always win over this list: read its `package.json`, `vitest.config.mts`, `playwright.config.ts` and existing tests first.

## 0. Read the project and the spec first

1. Read `package.json` (scripts and test dependencies), `vitest.config.mts`, `vitest.setup.ts` and `playwright.config.ts`. Use the test tools the project already has. Do not add a second test tool.
2. Look at existing `*.test.tsx` files and the `e2e/` folder, and follow their layout and naming.
3. Read the approved ticket: the acceptance criteria (AC), scenarios (SC), requirements (REQ), `interfaces`, `data_model`, `edge_cases` and `deliverables.files`. The tests come from these, not from any code.
4. If the ticket says `tests: none`, write no tests and say so.
5. If the interfaces or file paths needed to import the component are missing from the spec, ask. Do not guess names.

## 1. Test from the spec, not from the code

- Expected values come from the ticket (texts, counts, widths, labels), never from running or reading an implementation. In the test-first order there is no implementation yet, and when there is one it is not an authority.
- A test that fails against the code is a finding to report, not a test to fix. Never change an expectation, loosen an assertion, skip a test or delete it to make it pass. Never "repair" a failing test by copying the code's output into it.
- Do not write a test only to raise coverage. Every test names the AC, scenario or requirement it checks. A test that traces to none of them is removed or justified in the report.
- Do not filter out tests that fail. A red test before the code exists is expected. Report it as expected.
- Why: research on AI test generators found that tools which take the code as correct write tests that pass on buggy code, and that these tests keep the bugs in place after later changes. Passing is not proof of correctness; the expected value must match the specification.

## 2. Choose the layer for each AC

| The AC is about | Layer | Why |
|----------------|-------|-----|
| What a component renders for given props: texts, roles, labels, links, `href`, number of items, empty list, long text | Vitest and React Testing Library (jsdom) | Fast, no browser, tests what the user perceives through the accessibility tree |
| Layout and CSS: columns at an exact width, no sideways scroll, wrapping, visibility at a breakpoint | Playwright | jsdom has no layout engine and does not evaluate media queries |
| Keyboard use, focus order, browser default link behaviour, navigation, real clicks | Playwright | Needs a real browser and a running app |
| An `async` Server Component, or a route and its metadata | Playwright | Next.js says Vitest does not support `async` Server Components and recommends end-to-end tests for them |
| Visual match to a design, colour, typeface, contrast ratio | Manual check, listed in the report | Not reliably judged by a plain assertion. A later visual or Storybook test may cover it |
| Behaviour that needs the Next.js navigation runtime (`useLinkStatus`, pending state) | Playwright | The jsdom setup does not run the App Router navigation runtime |

- Every AC gets exactly one decision: a test (and which layer), or "manual check" with the reason. No AC is left out.
- One AC can need tests in both layers (content in Vitest, layout in Playwright). Name each test with the same ID.
- Do not test the framework (that `next/link` renders an `<a>`). Test what the ticket asks for.

## 3. Traceability

- Name each test after its behaviour in the user's words, and put the IDs where the validator can find them: `describe("FeaturesSection", ...)` with test names such as `AC-6: a card is one link and the label is not a second link (SC-3)`.
- The report holds a table: AC, layer, test file and name, or "manual" with the reason.
- Test files: component tests sit next to the component as `<Name>.test.tsx`. Browser tests go in `e2e/<feature>.spec.ts`. Where the spec lists test file paths, use them.

## 4. Structure of one test

- Arrange, act, assert, in that order, with a blank line between the parts. Comments are not needed.
- One behaviour per test. If the name needs "and", split it.
- Name the behaviour, not the implementation: "shows the label Learn more by default", not "renders correctly" or "works".
- Each test builds its own data and state. No test depends on another test, on order, or on module-level state that changes.
- Group with `describe` per component or feature. Do not nest more than two levels.
- Sample data for the test is built in the test or a small helper in the test file. If the spec lists a sample data file, it can be used for a smoke test, but expected values are written out in the test from the ticket, not imported from the same data the component renders.

## 5. React Testing Library rules

- Query the way a user finds things. Order of preference: `getByRole` (with `name`), `getByLabelText`, `getByText`, `getByAltText`, `getByTitle`. `getByTestId` is the last resort and needs a reason in the report. Do not use CSS class names or `container.querySelector`.
- Use `screen` for queries. Do not destructure queries from `render`.
- `getBy*` when the element must exist (it throws if missing). `queryBy*` only to assert absence. `findBy*` for elements that appear later. Do not wrap `getBy*` in `waitFor`.
- Inside `waitFor`, one assertion and no side effects. Never pass an empty callback.
- Do not wrap `render` or events in `act`. Fix the cause if a warning appears.
- Use `@testing-library/user-event` for typing, clicking and keyboard. Add it as a dependency when a test needs it (ask first). Do not use `fireEvent` for what a user types.
- Do not call `cleanup` in every test file. The project's `vitest.setup.ts` does it once. If the project does not have one, add `afterEach(cleanup)` there, not in each file.
- Do not add `role` or ARIA attributes to a component to make a test pass. If the right role cannot be found, the component's markup is a finding for the report.
- Assertions on the DOM: with `@testing-library/jest-dom` use its matchers (`toBeDisabled`, `toHaveAttribute`). Without it, assert on values (`getAttribute("href")`) and on `toBeTruthy` or `toBeNull` for presence, as the project's existing tests do.

## 6. Vitest rules

- Test the contract: inputs (props) and outputs (what is shown, what is called). If internals change and the behaviour stays, the test must not break.
- Do not mock the unit under test. Mock its slow or uncontrollable dependencies only. Prefer the real implementation when it is fast and reliable (for example a plain child component).
- Mock the network with Mock Service Worker, not by replacing `fetch`. Mock dates and random values with `vi.useFakeTimers()` and `vi.setSystemTime()`.
- `next/link` renders in jsdom without extra setup. Anything that needs the App Router runtime is tested in Playwright instead of mocked.
- A bug found later gets a failing test that reproduces it first, then the fix. The code is changed, not the test.
- `npm test` runs `vitest run` (one pass). Do not leave `.only` or `.skip` in committed tests.

## 7. Playwright rules

- Test behaviour a user can see, not internals. No CSS class or XPath locators.
- Locators: `getByRole` first, then `getByLabel`, `getByText`, `getByTestId` last. Chain and filter instead of long selectors.
- Use web-first assertions that retry: `await expect(locator).toBeVisible()`. Do not read a value and assert on it by hand. Never `waitForTimeout` or fixed sleeps.
- Layout tests set the exact viewport with `page.setViewportSize({ width, height })` and test the boundaries the ticket names (for example 319, 320, 767, 768, 1199, 1200 px). Count columns by comparing the positions of the cards (`boundingBox()`), and test "no sideways scroll" by comparing `document.documentElement.scrollWidth` with the viewport width.
- Keyboard tests press the real keys (`page.keyboard.press("Tab")`, `"Enter"`) and assert on focus and URL.
- Each test is isolated: its own state, no shared login or data between tests. Tests run in parallel by default.
- Do not test third-party sites. Mock outside requests with `page.route`.
- Test the production build in CI. The project config builds and starts the server in CI and uses the dev server locally.
- Every `await` is present (the project's linting should flag floating promises). Tests are TypeScript.
- A component is only reachable in the browser through a page. For a component that has no page of its own, use its entry on `/component-catalog` (or its own page `/component-catalog/<slug>` if the entry has one).

## 8. Cover the cases that are usually missed

Generated tests are typically strong on the happy path and weak on the rest. For every component and interface, check that the plan includes:
- Empty, missing and boundary values: an empty list, one item, many items, an empty string, a very long text, `null` or `undefined` where the type allows it.
- Each edge case and error case written in the spec. Each has a test or a stated reason.
- Each option or default (for example a label that defaults to "Learn more"): the default and an override.
- Exact boundary values of every threshold in the spec (the pixel just below and just at a breakpoint).
- Assertions on the specific fields that matter (the `href`, the text, the count), not only that "something rendered".

## 9. What the test writer must not do

- Write or change production code. Only test files, and the test setup files when the ticket needs a new helper, and only with the plan approved.
- Add or change dependencies without asking. Say which package and why.
- Weaken, skip or delete a test to get a green run.
- Use snapshots as the only evidence for an AC. A snapshot shows that something changed, not that it is right.
- Test CSS class names, internal state, or private functions.
- Invent expected values the ticket does not give. Ask.
- Claim a test passes without a real run. Results are labeled "not run here", "CI" or "reported by the user".

## 10. Before reporting

1. Every AC has a test (with layer and file) or a "manual check" with a reason.
2. Every test traces to an AC, scenario or requirement.
3. Edge cases and error cases from the spec are covered or listed as not covered with a reason.
4. No `.only`, `.skip`, `waitForTimeout`, or test ID query without a reason.
5. For the test-first order: say that the tests are expected to fail until the code exists, and which checks (lint, type check) should already pass.
6. Run results are labeled honestly.

## Project facts that affect tests (checked 15 December 2026)

- Installed: Vitest 5.1.2, jsdom 31.3.0, React Testing Library 16.3, `@playwright/test` 1.66, Vite 8.4.
- Node: the project and its CI use Node 24 (24.15 or later), the line the Next.js Vitest guide uses for Vitest 5 and jsdom 31 (jsdom 31 needs `^22.22.2` or `^24.15.0`, Vitest 5 needs `^22.12.0` or `^24.0.0`). `@types/node` is on 24. If a test fails only on someone's computer, check their Node version first.
- Vitest's own documentation recommends browser mode (real browser) over jsdom for component tests that depend on CSS, focus or browser APIs. The project uses jsdom for fast content tests and Playwright for the rest. Storybook's Vitest addon, planned later, runs components in a real browser.
- Tests cannot run in the AI's own environment (no network). They run in GitHub Actions.

## Sources

- Testing Library, "About queries": https://testing-library.com/docs/api-queries (docs)
- Kent C. Dodds, "Common mistakes with React Testing Library": https://kentcdodds.com/blog/common-mistakes-with-react-testing-library
- Playwright, "Best practices": https://playwright.dev/docs/best-practices (docs)
- Vitest, "Testing in practice": https://v4.vitest.dev/guide/learn/testing-in-practice (docs)
- Vitest, "Component testing" (browser mode): https://main.vitest.dev/guide/browser/component-testing (docs)
- Next.js, "Testing", "Vitest", "Playwright": https://nextjs.org/docs/app/guides/testing (docs)
- "Design choices made by LLM-based test generators prevent them from finding bugs": https://arxiv.org/abs/2412.14137 (research)
- "On the Risks of using LLM-Generated Tests for Regression Testing": https://arxiv.org/pdf/2610.11835 (research)
- "Beyond Coverage and Mutation: A Blind-Spot Analysis of LLM-Generated Unit Tests": https://arxiv.org/pdf/2610.32548 (research)
- Arrange-act-assert, one behaviour per test, Given-When-Then, test-first: established practices (general, not re-fetched).
