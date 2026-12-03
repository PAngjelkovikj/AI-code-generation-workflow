# Part 2 schema: AI-readable spec

Purpose: give a code-generating AI everything it needs, in a structure with no ambiguity. Output it as a single fenced YAML block. Every field is required unless marked optional. Use `none` for empty fields, never leave them blank.

```yaml
spec_version: "1.0"
ticket:
  id: <Jira key if known, otherwise TBD>
  title: <same as the Summary in Part 1>
  type: story

goal: <one sentence stating the outcome>

context:
  background: <short description of the system and why this change exists>
  stack:
    language: <e.g. TypeScript>
    framework: <e.g. Express>
    other: <databases, libraries, services, or none>
  conventions: <code style, naming, testing framework, folder layout, or none>
  design_refs: [D-1, D-2]      # optional: design items from the approved design summary, or none

scope:
  in_scope:
    - <item>
  out_of_scope:
    - <item>

requirements:
  - id: REQ-1
    statement: <one atomic, testable requirement using "must">
    priority: must            # must | should | could
    covers: [AC-1, SC-1]      # acceptance criteria and scenarios from Part 1
  - id: REQ-2
    statement: ...
    priority: must
    covers: [AC-2, SC-2]

interfaces:                    # APIs, functions, events, UI components, or none
  - name: <e.g. POST /password-reset>
    kind: http                # http | function | event | cli | ui | other
    input:
      <field>: <type and constraints>
    output:
      success: <shape and status>
      errors:
        - condition: <when>
          result: <status or error shape>

data_model:                    # entities and fields touched, or none
  - entity: <name>
    fields:
      <field>: <type, constraints>
    changes: new              # new | modify | none

behavior:
  rules:
    - <business rule, stated precisely>
  edge_cases:
    - case: <situation>
      expected: <result>
  error_handling: <how errors are reported and logged>

non_functional:
  performance: <measurable target, or none>
  security: <requirements, or none>
  other: <or none>

tests:                         # one test per scenario at minimum, or write `tests: none` if the user chose no automated tests for this ticket (see rule 7)
  - id: T-1
    scenario: SC-1
    type: unit                # unit | integration | e2e
    given: <setup>
    when: <action>
    then: <expected assertion>

deliverables:
  files:
    - path: <file to create or modify>
      action: create          # create | modify
      purpose: <what it contains>
  documentation:
    - <README section, API doc, inline docs, or none>

constraints:
  must_not:
    - <thing the generated code must not do>
  assumptions:
    - <assumption carried over from Part 1>

open_questions: []             # must be empty before code generation starts
```

## Rules

1. **Traceability.** Scenarios are numbered SC-1, SC-2 in the order they appear in Part 1 ("Scenario 1" in Part 1 is SC-1 in Part 2). Acceptance criteria keep their AC-n IDs. Every requirement lists the AC and SC IDs it covers.
2. **Atomic requirements.** One requirement, one testable statement, using "must".
3. **No prose padding.** Short, exact statements. No marketing language, no hedging.
4. **No new requirements.** If it is not in Part 1, it is not in Part 2.
5. **Explicit types.** State types, formats, ranges, and limits for every field.
6. **Open questions must be empty** before the ticket is approved for code generation. If something is unresolved, ask the user instead.
7. **Tests mirror scenarios.** Every scenario has at least one test entry, unless the user chose no automated tests for this ticket. The choice is made per ticket, by asking. In that case write `tests: none` with a comment that the scenarios are verified manually.
8. **Portable.** Plain YAML with no tool-specific syntax so any AI can read it.
9. **Design traceability.** When a design summary was used, `design_refs` lists the design items (D-n) the spec relies on, and a requirement may cite D-n IDs in `covers`. Use `none` when there is no design.
