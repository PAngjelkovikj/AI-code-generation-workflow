# Workflow state template

Show this block at the start of the workflow and at every checkpoint. Update it as stages change status.

Status values: `pending`, `in progress`, `awaiting approval`, `approved`, `needs changes`.

Delivery mode values: `jira` or `manual`.

```
WORKFLOW STATE
Project: <short project name>
Started: <date>
Delivery mode: <jira | manual>
Jira target: <site, project key, board, issue type, AI spec placement - or "n/a" in manual mode>
Board check: <passed | gaps accepted (list) | mapped (list) | not run - or "n/a" in manual mode>

Stage 1 - Requirements to ticket (ticket-writer): <status>
  Approved output: <ticket title, or "none yet">
  Jira key: <key and link, "pending", or "n/a">
  Open questions: <list, or "none">

(Add one block per registered stage.)

Next action: <what happens next and who needs to act>
```

## Example (Jira mode)

```
WORKFLOW STATE
Project: Password reset feature
Started: 2026-12-03
Delivery mode: jira
Jira target: Project PWD, board "PWD board", issue type Story, AI spec in description code block
Board check: passed (To Do, In Progress, In Test, Done all present and on the board)

Stage 1 - Requirements to ticket (ticket-writer): awaiting approval
  Approved output: none yet
  Jira key: pending
  Open questions: Should reset links expire after 15 or 60 minutes?

Next action: User to answer the open question and approve or request changes to the ticket draft.
```

## Example (manual mode)

```
WORKFLOW STATE
Project: Password reset feature
Started: 2026-12-03
Delivery mode: manual
Jira target: n/a
Board check: n/a

Stage 1 - Requirements to ticket (ticket-writer): approved
  Approved output: Allow users to reset their password by email
  Jira key: pending (user will paste it back after creating the issue)
  Open questions: none

Next action: User copies the two ticket blocks into Jira and optionally shares the issue key.
```
