# Report and findings formats

## Validation report (after every round)

```
VALIDATION REPORT
Ticket: <key and title>
Branch: feature/<Jira key>-<title-slug>, round <n>, head commit <short SHA>
Pull request: <link, or "none yet">

Check A: automatic checks - <passed | failed | not run>
- Lint: <passed | failed | not run> (<run here | CI: link | reported by the user>)
- Component tests (Vitest): <passed | failed: names | not run> (<label>)
- Browser tests (Playwright): <passed, n tests | failed: names | not run> (<label>)
- Build: <passed | failed | not run> (<label>)
- Tests unchanged since the test stage approved them: <yes | no: which>

Check B: workflow standards - <passed | blocking findings | skipped because check A failed>
- <rule ids that failed, or "all must rules pass", and the advice items (S) if any>

Check C: acceptance criteria - <passed | findings | skipped because check A or B failed>
| AC | Evidence | Result |
|----|----------|--------|
| AC-1 | test "<name>" passes (<label>); code: <file, one line> | fulfilled |
| AC-8 | manual: <what the user checked>, confirmed by the user | fulfilled |
| AC-9 | no test and no manual check | finding F-2 |

Findings
<the numbered list below, or "none">

Verdict: <passed | findings for the code-generator | needs the user>
Next: <what happens next and who acts>
```

## Findings (what the code-generator's fix mode receives)

Number findings F-1, F-2 and so on, new in every round. One finding per problem.

```
F-1
Check: <A | B | C>
Where: <file and line, or test name, or AC id>
Rule: <standards id (for example C-3), or AC id, or "test failure", or "lint", or "build">
Problem: <what is wrong, in one or two sentences, with the message from the failing check if there is one>
Required outcome: <what has to be true after the fix, from the ticket text or the rule, not how to code it>
Route: <code-generator | user>
```

- Route `code-generator`: the code can change to fix it.
- Route `user`: only the user can decide (a test that contradicts the ticket, an AC that looks wrong, a missing requirement, a rejected manual check, a broken environment). Say why in the Problem line.
- A finding that repeats after a fix round says so ("seen in rounds 1 and 2") so that the orchestrator can see that it is not converging.

## Review handover (after a pass)

```
VALIDATION PASSED
Ticket: <key and title>, round <n>, commit <short SHA>
Pull request: <link>
Worth a look when you review: <for example the manual checks and the layout at each breakpoint>
Are you happy to review the changes? Tell me when the pull request is merged and I will check it.
```

## After the merge

```
MERGE CHECKED
Pull request <number>: <merged at <time> by <merge commit short SHA> | not merged yet>
Next: <the ticket can move to Done (orchestrator) | waiting>
```
