# Audit, plan and report formats

Use these at the two checkpoints of the project setup stage. Keep them short and exact.

## Plan (checkpoint 1, after the read-only audit)

```
PROJECT SETUP PLAN
Project: <folder or repository> (<framework and version, language, styling, alias, Node version if known>)
Branch for the setup work: feature/<Jira project key>-0-<explanation> (<new, from main | already exists>) - nothing on main

Audit
| # | Item | Level | Status | Evidence |
|---|------|-------|--------|----------|
| A1 | Node 24.15 or later | required | missing | no .nvmrc, no engines in package.json; Node version not reported |
| C1 | Test dependencies | required | missing | vitest not in devDependencies |
| D3 | GitHub Actions enabled | required for CI | cannot check | ask the user |
(one row per item of the checklist, A1 to E1)

What I will write (files, on the branch, after your approval)
| # | Path | Action | Purpose |
|---|------|--------|---------|
| 1 | .nvmrc | create | Node line for the project |

What you run (in <folder>, with Node 24.15 or later)
1. <command>
2. <command>

What you set in GitHub: <none, or the settings and where>
Not done in this stage: <feature code, tests for tickets, Storybook, anything else>
Open points: <none, or questions, for example the Jira project key>

Approve this plan, or tell me what to change.
```

## Report (checkpoint 2, after the files are written and the commands have run)

```
PROJECT SETUP REPORT
Project: <folder or repository>
Branch: feature/<Jira project key>-0-<explanation> (<not committed yet | committed, not pushed | pushed>)

Files written
- created: <path>
- modified: <path>

Audit after the setup
| # | Item | Level | Status | Evidence |
|---|------|-------|--------|----------|

Checks
- npm run lint: <passed | failed: summary | not run here | passed or failed (CI or reported by the user)>
- npm test: <same>
- npm run build: <same>
- npm run test:e2e: <same>

Still open: <items that are not present, with who must act>
Ready for the test and code stages: <yes | no, because ...>

Approve this result, or tell me what to change.
```

Rules for both:
- Every item of the checklist appears in the audit with one status and its evidence.
- A command that was not run is "not run here", never passed. A result the user reported is labeled that way, and a result read from the repository's automatic run is labeled CI.
- "Ready" means every required item is present and the four commands passed, or the user explicitly accepted a stated gap.
- Setup work is never on `main`, and nothing is committed without the user's approval.
- No file outside the plan appears in "Files written".
