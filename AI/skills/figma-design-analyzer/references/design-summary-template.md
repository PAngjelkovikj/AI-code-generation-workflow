# Design summary template

This is the same format that `design-analyzer` produces, so `ticket-writer` reads summaries from either skill in the same way. The one addition is the optional "Design tokens and styles" section. Remove sections that do not apply and write "none" where a section applies but is empty. Keep the IDs: D-n for design items, S-n for screens or components, F-n for flows.

Provenance markers: `[figma D-n]` (taken from a design item), `[user answer]` (the user stated it during this run), `[inferred: reason]` (concluded by the AI).

```
DESIGN SUMMARY
Source: <Figma file link and file name>
Scope: <page and frame names, or node IDs, that were analyzed>
Read on: <date>
Goal: <one sentence: what the work should achieve>

## Design items
| ID | Type | Location | Content |
|----|------|----------|---------|
| D-1 | frame | page "<page>" > "<frame>" (node <id>) | <what it contains> |
| D-2 | component instance | page "<page>" > "<frame>" (node <id>) | <name, variant and text as written> |
| D-3 | text | page "<page>" > "<frame>" (node <id>) | <text as written> |

## Screens and components
- S-1 <name> (D-1, D-2): <purpose>
  - Elements: <list, each marked [figma D-n], [user answer], or [inferred: reason]>
  - States shown: <default, empty, loading, error, success, hover, disabled - only those in the design, including component variants>
  - Interactions: <what the user can do and what happens, from prototype links or notes in the file>

## Flows
- F-1 <name>:
  1. <step> [figma D-n]
  2. <step> [figma D-n]
  Decision points: <condition and outcomes>

## Data shown or collected
- <field or data item>: <type or format if shown> [figma D-n]

## Rules and text
- <validation rule, message, or label> [figma D-n]

## Design tokens and styles (optional)
- Colors: <name or value, where used> [figma D-n]
- Typography: <font, size, weight, where used> [figma D-n]
- Spacing and layout: <auto layout direction, gaps, padding, sizes, grids> [figma D-n]
- Other: <radius, shadows, borders> [figma D-n]

## Non-visible design (architecture, sequences, interfaces)
- <component or interaction> [figma D-n]

## Gaps, conflicts and assumptions
- Gap: <what the design does not show, for example no error state>
- Conflict: <two items that disagree, with their IDs>
- Assumption: <anything inferred, with the reason>

## Open questions
- <question, or "none">
```

## Example (short)

Input: a Figma file with a page "Password reset" holding two frames, one component with two variants, and a text note.

```
DESIGN SUMMARY
Source: https://www.figma.com/design/<file key>/Password-reset
Scope: page "Password reset", frames "Request reset" and "Set new password"
Read on: 2026-12-04
Goal: Let a user reset a forgotten password by email.

## Design items
| ID | Type | Location | Content |
|----|------|----------|---------|
| D-1 | frame | page "Password reset" > "Request reset" (node 12:34) | Email field and a "Send link" button |
| D-2 | frame | page "Password reset" > "Set new password" (node 12:56) | Two password fields and a "Save" button |
| D-3 | component instance | "Request reset" (node 12:40) | Button "Send link", variant Default |
| D-4 | text | page "Password reset" (node 12:70) | "Link expires in 30 min" |

## Screens and components
- S-1 Request reset (D-1, D-3): the user asks for a reset link
  - Elements: email field [figma D-1], "Send link" button [figma D-3]
  - States shown: default only
  - Interactions: pressing "Send link" sends the email [inferred: button label and screen purpose]
- S-2 Set new password (D-2): the user chooses a new password
  - Elements: new password field, confirm password field, "Save" button [figma D-2]
  - States shown: default only

## Flows
- F-1 Reset password:
  1. User enters email on S-1 [figma D-1]
  2. User receives an email with a link [inferred: D-4 mentions a link]
  3. User opens the link and sets a new password on S-2 [figma D-2]
  Decision points: link older than 30 minutes [figma D-4]

## Data shown or collected
- Email address [figma D-1]
- New password and confirmation [figma D-2]

## Rules and text
- Link expires after 30 minutes [figma D-4]

## Design tokens and styles
- Colors: primary button fill #2563EB [figma D-3]
- Typography: button label Inter 16 semibold [figma D-3]

## Gaps, conflicts and assumptions
- Gap: no error state is shown for an unknown email or an expired link
- Gap: the button component has no hover or disabled variant
- Assumption: the email is sent when the button is pressed (inferred from the label)

## Open questions
- What should the user see after pressing "Send link"?
- What should the user see when the link has expired?
```
