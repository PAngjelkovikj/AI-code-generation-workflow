---
name: design-analyzer
description: Optional stage that analyzes a design (a Miro board, exported images, screenshots, or a pasted description) and turns it into a structured, traceable design summary for ticket writing. Use when the work has a design, such as a visible component, screen, flow, or architecture diagram. Skip it when no design exists, such as a backend service described only by requirements. Read-only on Miro.
---

# Design Analyzer

Turn a design into a structured design summary that the `ticket-writer` skill can use. Every statement in the summary points back to the design item it came from, so the ticket can be traced to the design.

This stage is optional. Not every ticket has a design.

## When to use and when to skip

**Use it** when the user has a design for the work: UI components, screens, flows, wireframes, or architecture, sequence, and data-flow diagrams that the ticket should reflect.

**Skip it** when there is no design, for example a backend service, a refactor, or an integration described only by requirements. Do not ask the user to create a design. Say that the stage is not needed and hand control back to the orchestrator, which records the stage as skipped.

## Inputs

- A Miro board link, optionally with the name of the frame or area to look at.
- Or exported images, PDFs, screenshots, or a pasted description of the design.
- The goal of the ticket, if the user has stated it.

## Process

### Step 1: Confirm the scope
Ask which board, frame, or area is relevant and what the work is meant to achieve. Ask in one short batch, at most 3 questions. If the user already said, do not ask again.

### Step 2: Get the design
- **Miro board.** Check whether a Miro tool is available in this platform before claiming anything (in Claude, the Miro connector). If none is available, say so plainly and ask for exported images, a PDF, screenshots, or a text description instead. Never pretend to have read a board.
- **Read only.** List and read the items on the board. Never create, edit, move, or delete anything on the board, and never add comments.
- **Images and PDFs.** Look at each one and describe what is shown.
- **Large boards.** If the board is too large to read sensibly, ask the user to narrow it to a frame or area.

### Step 3: Catalog the items
Give each relevant design item an ID (D-1, D-2, and so on). Record its type (frame, sticky note, shape, connector, image, text, document, comment), where it is (frame name, item ID or link, or image name and area), and what it says or shows. Copy short labels as written. Describe images in your own words.

### Step 4: Analyze
Fill in the design summary using `references/design-summary-template.md`. Cover what applies to the design:
- **Visible work:** screens and components, their elements, states (empty, loading, error, success), interactions, navigation, text and labels, validation, and anything about accessibility.
- **Flows:** the steps a user or system goes through, with decision points.
- **Data:** what is shown, collected, or stored.
- **Non-visible design:** components, interfaces, sequences, and data flows, if the design is an architecture or sequence diagram.

### Step 5: Mark where each statement comes from
Every statement carries one of three markers: `[board D-n]`, taken directly from a design item; `[user answer]`, stated by the user during this run (in the scope questions or at the checkpoint); or `[inferred: reason]`, concluded by you. Answers are decided per run: never carry a user answer over from an earlier ticket. Prefer asking over inferring. Never add screens, elements, flows, or rules that are not in the design. If something is missing (for example no error state is shown), list it as a gap rather than filling it in.

### Step 6: Flag problems
List anything that is unreadable, conflicting, outdated, or ambiguous, such as two versions of the same screen, text that cannot be read, or arrows with no clear direction. If the design contains personal data, do not copy it into the summary; say that it exists and where.

### Step 7: Checkpoint (mandatory)
Show the design summary, the gaps, and the open questions (at most 5, most important first). Ask the user to approve or request changes. Do not pass an unapproved summary on. Apply requested changes and show the updated summary.

## Output

A design summary in the format of `references/design-summary-template.md`. When it is approved, pass it unchanged to `ticket-writer` as an additional input.

## Quality bar

- Each point in the summary can be traced to a design item or a user answer, or is clearly marked as inferred.
- Nothing in the summary is invented.
- Gaps and conflicts are listed, not hidden.
- The summary is specific enough that a ticket can be written from it without looking at the board again.
