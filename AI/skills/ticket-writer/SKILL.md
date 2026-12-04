---
name: ticket-writer
description: Turns technical requirements or designs into a Jira-ready ticket with two parts - a human-readable part (summary, description, acceptance criteria, dev notes, QA notes, assumptions, and Given/When/Then scenarios last) and an AI-readable spec structured for code generation. Use when the user provides requirements, a design, or a feature idea and wants a ticket, or when the codegen-orchestrator reaches the ticket stage. Uses an approved design summary from design-analyzer or figma-design-analyzer when one exists.
---

# Ticket Writer

Convert the user's technical requirements and designs into one ticket with two parts that describe the same work and stay consistent with each other.

- **Part 1: Human-readable ticket.** For people: product, developers, QA.
- **Part 2: AI-readable spec.** For a code-generating AI. Structured, unambiguous, and traceable to Part 1.

## Process

### Step 1: Read the input
Read everything the user provided. Identify the goal, the users or systems involved, constraints, and anything technical (stack, APIs, data, existing code).

**Design summary (optional input).** If an approved design summary from `design-analyzer` or `figma-design-analyzer` is provided, treat it as the source for behavior that the design shows (screens, flows, states, text, data). Rules for using it:
- Cite the design items (D-n) that a scenario, criterion, or requirement is based on.
- Do not add screens, elements, or flows that are not in the summary. If a requirement conflicts with the design, ask the user which one is right.
- Items the summary marks as `[user answer]` were stated by the user and are treated as confirmed facts. Items it marks as inferred, and gaps it lists, go under Assumptions or Open questions, not into the ticket as facts.

If there is no design summary, work from the requirements alone. Do not ask for a design; some work, such as a backend service, has none.

### Step 2: Ask before drafting
List what is missing or ambiguous. If anything would change the ticket's meaning, ask the user before drafting. Ask in one short numbered batch, at most 5 questions, ordered by importance. Typical gaps:
- The exact behavior in error cases and edge cases.
- Tech stack, language, framework, and conventions.
- Inputs, outputs, data shapes, and external interfaces.
- What is out of scope.
- Non-functional requirements (performance, security, accessibility).

**Test approach (asked every run).** Always ask, for every ticket, whether the work needs automated tests: which kinds (unit, integration, e2e) and which framework, or none with manual verification. Never reuse the answer from an earlier ticket and never assume it; skip the question only if the user already answered it for this ticket. This question counts toward the limit of 5.

If the input is otherwise complete, skip the other questions. For minor gaps, make a reasonable assumption and list it under "Assumptions" instead of asking.

### Step 3: Draft the ticket
Write Part 1 using `references/ticket-template.md`, then Part 2 using `references/ai-spec-schema.md`. Rules for Part 1:

- **Section order:** Summary, Description, Acceptance criteria, Dev notes, QA notes, Assumptions, Open questions, and Scenarios last. The scenarios are always the final section of Part 1, directly before Part 2. Number them Scenario 1, 2, 3 in the order they appear.

- **Summary:** one line, starting with a verb, under 100 characters.
- **Description:** two to four sentences: who needs what and why.
- **Scenarios (Given/When/Then):** one scenario per distinct behavior. Cover the main flow, each alternative flow, and each error or edge case. Each scenario has a short title, exactly one `When`, and observable `Then` outcomes. Use `And` for additional steps. Write in plain language and avoid implementation detail.
- **Acceptance criteria:** a numbered checklist (AC-1, AC-2, ...). Each criterion is testable with a clear pass or fail and traces to at least one scenario.
- **Dev notes:** technical guidance for developers: suggested approach, affected components, dependencies, data or API changes, risks. State these as guidance, not as new requirements.
- **QA notes:** what to test beyond the scenarios: test data, environments, regression areas, edge cases, non-functional checks. If the user chose no automated tests, state that the scenarios are verified manually.
- **Assumptions and open questions:** anything inferred or unresolved.

### Step 4: Decide whether Part 2 is needed
Include Part 2 by default, because it is the input for the code generation stage. Skip it only if the user says the ticket is for humans only. If skipped, say so in the checkpoint.

### Step 5: Consistency check
Before showing the draft, verify:
- Every acceptance criterion maps to at least one scenario, and every scenario is covered by a criterion.
- Part 2 contains no requirement that is missing from Part 1, and vice versa.
- Requirement IDs, scenario IDs, and AC IDs match between the two parts.
- No vague terms remain ("fast", "user-friendly", "appropriate") without a measurable definition.
- No open question is hidden inside the text.
- The `tests` section matches the test approach the user chose for this ticket: one test per scenario, or `none` if the user chose no automated tests.
- When a design summary was used, every behavior taken from it cites its design item (D-n), and `design_refs` in Part 2 lists the items used.

### Step 6: Checkpoint (mandatory)
Show the full ticket, then:
1. List the assumptions you made.
2. List any open questions.
3. Ask the user to approve or request changes.

Do not mark the ticket final until the user approves. Apply requested changes, re-run Step 5, and show the updated ticket.

## Output format

Deliver the ticket as markdown with two clearly separated sections, `## Part 1: Human-readable ticket` and `## Part 2: AI-readable spec`, so Part 1 can be pasted into Jira and Part 2 into a code block, comment, or attachment. Within Part 1, keep the section order from Step 3 (scenarios last). State the Jira issue type you assumed (Story by default).

## Quality bar

- One ticket describes one coherent unit of work. If the input is too large, propose a split into several tickets and ask the user how to proceed.
- Do not invent features, endpoints, or fields that the input does not support. Put unsupported ideas under open questions.
- Keep Part 1 readable to a non-engineer. Keep Part 2 exact.

See `references/example-ticket.md` for a complete example.
