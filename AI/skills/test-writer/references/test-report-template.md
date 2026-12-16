# Plan and report formats

Use these two formats at the two checkpoints of the test writing stage. Keep them short and exact.

## Plan (checkpoint 1, before writing tests)

```
TEST PLAN
Ticket: <key and title>
Project: <folder> (<framework>, <test tools and versions>, alias <alias>)
Branch: feature/<Jira key>-<title-slug> (<new, from main | already exists>) - tests go here, nothing on main
Order: tests first. The code does not exist yet, so the tests are expected to fail until the code stage.

Acceptance criteria
| AC | Decision | Layer | Test file and name | Spec test | Scenario |
|----|----------|-------|--------------------|-----------|----------|
| AC-1 | test | browser (Playwright) | e2e/<feature>.spec.ts: "AC-1: ..." | T-1 | SC-1 |
| AC-2 | test | component (Vitest) | src/components/<Name>/<Name>.test.tsx: "AC-2: ..." | T-2 | SC-1 |
| AC-3 | manual check | - | - | - | SC-1 | (reason: <why a test cannot judge it>)

Layer changes against the spec's `type`: <none, or T-n: spec says <type>, proposed <layer>, because <reason>>
Additions beyond the spec's test list: <none, or test and the AC or edge case it covers>

Contract for the code generator (what the tests import and expect)
- <Name>: default export from <path>, props <list>
- Texts and values: <exact values from the ticket>
- Component Catalog entry used by browser tests: slug <slug>, title <Title>

New dependencies: <none, or package and reason - needs approval>
Cannot be checked by these tests: <for example design match, contrast>
Not done in this stage: <production code, documentation, running the tests>
Open points: <none, or questions for the user>

Approve this plan, or tell me what to change.
```

## Report (checkpoint 2, after writing the tests)

```
TEST REPORT
Ticket: <key and title>
Branch: feature/<Jira key>-<title-slug> (<not committed yet | committed, not pushed | pushed>)

Files created
- <path>

AC coverage
| AC | Layer | Test (file: name) | Status |
|----|-------|-------------------|--------|
| AC-1 | browser | e2e/<feature>.spec.ts: "AC-1: ..." | written |
| AC-3 | manual | - | manual check: <steps for the user> |

Spec tests (T-n): <each T-n and where it is, or "not applicable">
Additions: <none, or list>

Contract for the code generator
- <imports, props, texts, catalog entry, as in the plan, with any change>

Expected now: the tests fail because <the component does not exist yet>. After code generation: <which tests should pass, and which stay manual>

Checks
- Tests run: <not run here (the code does not exist) | results labeled CI or reported by the user>
- npm run lint on the test files: <passed | failed: summary | not run here: reason>

Assumptions and deviations: <none, or list>
Manual checks for the user: <list with exact steps, or none>
Left for later stages: <code generation, validation, documentation>

Approve this result, or tell me what to change.
```

Rules for both:
- Every AC appears in the table with a decision. Every spec test T-n appears in the plan.
- A test that was not run is reported as "not run here", never as passed or failed. A result from the repository's automatic run is labeled CI, and one the user reported is labeled as reported by the user.
- Expected values in tests come from the ticket. If a value is not in the ticket, it is an open point, not a guess.
- Tests are never on `main`. The branch is always `feature/<Jira key>-<title-slug>`.
- No file outside the plan appears in "Files created".
