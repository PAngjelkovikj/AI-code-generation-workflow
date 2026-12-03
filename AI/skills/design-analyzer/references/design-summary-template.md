# Design summary template

Use this structure. Remove sections that do not apply (for example, "Screens and components" for a pure architecture diagram) and write "none" where a section applies but is empty. Keep the IDs: D-n for design items, S-n for screens or components, F-n for flows. Provenance markers: `[board D-n]` (taken from a design item), `[user answer]` (the user stated it during this run), `[inferred: reason]` (concluded by the AI).

```
DESIGN SUMMARY
Source: <Miro board link, or file names>
Scope: <frame or area that was analyzed>
Read on: <date>
Goal: <one sentence: what the work should achieve>

## Design items
| ID | Type | Location | Content |
|----|------|----------|---------|
| D-1 | frame | "<frame name>" | <what it contains> |
| D-2 | sticky note | "<frame name>" | <text as written> |

## Screens and components
- S-1 <name> (D-1, D-2): <purpose>
  - Elements: <list, each marked [board D-n], [user answer], or [inferred: reason]>
  - States shown: <empty, loading, error, success - only those in the design>
  - Interactions: <what the user can do and what happens>

## Flows
- F-1 <name>:
  1. <step> [board D-n]
  2. <step> [board D-n]
  Decision points: <condition and outcomes>

## Data shown or collected
- <field or data item>: <type or format if shown> [board D-n]

## Rules and text
- <validation rule, message, or label> [board D-n]

## Non-visible design (architecture, sequences, interfaces)
- <component or interaction> [board D-n]

## Gaps, conflicts and assumptions
- Gap: <what the design does not show, for example no error state>
- Conflict: <two items that disagree, with their IDs>
- Assumption: <anything inferred, with the reason>

## Open questions
- <question, or "none">
```

## Example (short)

Input: a Miro frame called "Password reset" with two screens and a sticky note.

```
DESIGN SUMMARY
Source: https://miro.com/app/board/<id>/
Scope: frame "Password reset"
Read on: 2026-12-03
Goal: Let a user reset a forgotten password by email.

## Design items
| ID | Type | Location | Content |
|----|------|----------|---------|
| D-1 | frame | "Password reset" | Two screens and a note |
| D-2 | image | "Password reset" | Screen with an email field and a "Send link" button |
| D-3 | image | "Password reset" | Screen with two password fields and a "Save" button |
| D-4 | sticky note | "Password reset" | "Link expires in 30 min" |

## Screens and components
- S-1 Request reset (D-2): the user asks for a reset link
  - Elements: email field [board D-2], "Send link" button [board D-2]
  - States shown: default only
  - Interactions: pressing "Send link" sends the email [inferred: button label and screen purpose]
- S-2 Set new password (D-3): the user chooses a new password
  - Elements: new password field, confirm password field, "Save" button [board D-3]
  - States shown: default only

## Flows
- F-1 Reset password:
  1. User enters email on S-1 [board D-2]
  2. User receives an email with a link [inferred: D-4 mentions a link]
  3. User opens the link and sets a new password on S-2 [board D-3]
  Decision points: link older than 30 minutes [board D-4]

## Data shown or collected
- Email address [board D-2]
- New password and confirmation [board D-3]

## Rules and text
- Link expires after 30 minutes [board D-4]

## Gaps, conflicts and assumptions
- Gap: no error state is shown for an unknown email or an expired link
- Gap: no confirmation message is shown after "Send link"
- Assumption: the email is sent when the button is pressed (inferred from the label)

## Open questions
- What should the user see after pressing "Send link"?
- What should the user see when the link has expired?
```
