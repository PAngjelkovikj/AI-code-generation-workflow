# Workflow state template

Show this block at the start of the workflow and at every checkpoint. Update it as stages change status.

Status values: `pending`, `in progress`, `awaiting approval`, `approved`, `needs changes`.

```
WORKFLOW STATE
Project: <short project name>
Started: <date>

Stage 1 - Requirements to ticket (ticket-writer): <status>
  Approved output: <ticket id or title, or "none yet">
  Open questions: <list, or "none">

(Add one block per registered stage.)

Next action: <what happens next and who needs to act>
```

## Example

```
WORKFLOW STATE
Project: Password reset feature
Started: 2026-12-03

Stage 1 - Requirements to ticket (ticket-writer): awaiting approval
  Approved output: none yet
  Open questions: Should reset links expire after 15 or 60 minutes?

Next action: User to answer the open question and approve or request changes to the ticket draft.
```
