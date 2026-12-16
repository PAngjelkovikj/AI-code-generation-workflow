# Plan and report formats

Use these two formats at the two checkpoints of the code generation stage. Keep them short and exact.

## Plan (checkpoint 1, before writing code)

```
CODE GENERATION PLAN
Ticket: <key and title>
Project: <folder> (<framework and version>, <language>, <styling>, alias <alias>)
Branch: feature/<Jira key>-<title-slug> (<new, from main | already exists>) - all generated code goes here, nothing on main

Files
| # | Path | Action | Purpose | Covers |
|---|------|--------|---------|--------|
| 1 | src/components/<Name>/<Name>.tsx | create | <what it contains> | REQ-1, REQ-2 |
| 2 | src/components/<Name>/<Name>.module.css | create | <BEM blocks: .name, .name__part> | REQ-3 |

Components
| Component | Server or Client | Why |
|-----------|------------------|-----|
| <Name> | Server | No state or browser APIs |

Component Catalog (one row per UI component; the registry file is listed under Files as a modified file)
| Component | Slug | Sample data | Own page |
|-----------|------|-------------|----------|
| <Name> | <slug> | <sample data file> | <your answer needed> |
Question: Should I also create a page just for <Name> at /component-catalog/<slug>? (yes or no)

New dependencies: <none, or package and reason - needs approval>
Additions beyond the spec's file list: <none, or file and reason>
Tests to satisfy (from the test stage): <test files and the number of tests, or "none: the test stage was skipped or the ticket says tests none">
Not done in this stage: <writing or changing tests (test stage), documentation (documentation stage), anything else>
Open points: <none, or questions for the user>

Approve this plan, or tell me what to change.
```

## Report (checkpoint 2, after writing and checking code)

```
CODE GENERATION REPORT
Ticket: <key and title>
Branch: feature/<Jira key>-<title-slug> (<not committed yet | committed, not pushed | pushed>)

Files changed
- created: <path>
- modified: <path>

Where to see it
- <Name>: /component-catalog, and /component-catalog/<slug> (own page: <yes | no | no answer given, treated as no>)

Requirement coverage
| Requirement | Implemented in | Status |
|-------------|----------------|--------|
| REQ-1 | src/components/<Name>/<Name>.tsx | done |
| REQ-2 | ... | not done: <reason> |

Checks
- Tests from the test stage: <all pass | n failing: names | not run here: reason | CI or reported by the user>
- npm run lint: <passed | failed: summary | not run here: reason | passed or failed (CI or reported by the user)>
- npm run build: <passed | failed: summary | not run here: reason | passed or failed (CI or reported by the user)>
- If the repository runs the checks automatically: <workflow name and the run link or status, or "waiting for the push">
- If the user runs them locally, the commands (run in <project folder>):
    npm install        (only if needed)
    npm run lint
    npm test           (only if the project has it)
    npm run test:e2e   (only if the project has it)
    npm run build
  and the branch to pull: <branch, or "not pushed yet">

Assumptions and deviations: <none, or list>
Please check by eye: <for example the layout at each breakpoint, keyboard focus on the cards>
Left for later stages: <validation, documentation>
Not used yet: <for example, the component is not rendered by any page>

Approve this result, or tell me what to change.
```

Rules for both:
- A check that was not run is reported as "not run here", never as passed. A result the user reported is labeled as reported by the user, and a result read from the repository's automatic run as CI.
- Generated code is never on `main`. The branch is always `feature/<Jira key>-<title-slug>`.
- Every UI component appears in the Component Catalog table of the plan, with the question about its own page, and in "Where to see it" in the report.
- Every REQ-n in the spec appears in the coverage table.
- No file outside the plan appears in "Files changed".
