---
name: figma-design-analyzer
description: Optional stage 1 skill that analyzes a Figma design (a file, page, or frame link, or exported images) and turns it into a structured, traceable design summary for ticket writing. Use when the design lives in Figma, for example screens, components, variants, or prototype flows. Use design-analyzer for Miro boards instead. Skip the design stage when no design exists. Read-only on Figma.
---

# Figma Design Analyzer

Turn a Figma design into a structured design summary that the `ticket-writer` skill can use. Every statement in the summary points back to the Figma node it came from, so the ticket can be traced to the design.

This is one of the skills for stage 1 (design analysis), which is optional. `design-analyzer` handles Miro boards and images; this skill handles Figma. Both produce the same summary format.

## When to use and when to skip

**Use it** when the design is in Figma: screens, components, variants, prototype flows, or design tokens that the ticket should reflect.

**Skip it** when there is no design. Do not ask the user to create one. Say that the stage is not needed and hand control back to the orchestrator, which records the stage as skipped.

**Hand back** if the design is on a Miro board, or the user only has images or a text description and no Figma access. Say so, and let the orchestrator use `design-analyzer`.

## Inputs

- A Figma link to a file, page, or frame. A link with `node-id` points to one frame or layer.
- Or exported images or a PDF of the Figma screens, or a pasted description.
- The goal of the ticket, if the user has stated it.

## Process

### Step 1: Confirm the scope
Ask which page, frame, or section is relevant and what the work is meant to achieve. Ask in one short batch, at most 3 questions. If the user already said, do not ask again. A link with a `node-id` already names the scope; confirm it instead of asking.

### Step 2: Get the design
- **Check for a Figma tool first.** Look for a Figma tool in this platform before claiming anything (in Claude, the Figma connector). If none is available, say so plainly and ask for exported images, a PDF, or a text description instead. Never pretend to have read a file.
- **Read only.** Use only tools that read: the file or frame structure, a screenshot of a frame, the design details of a node, and the variables or styles it uses. Never use a tool that creates, edits, deletes, or generates content in Figma or FigJam, and never add comments.
- **Parse the link.** The file key is in the URL after `/design/` (or `/file/`). The `node-id` in the URL uses a hyphen (`12-34`); Figma tools usually expect a colon (`12:34`). If a call with one form fails, try the other once.
- **Work top-down.** Read the structure of the page or frame first, then take a screenshot of each relevant frame to see it, then read the details of the nodes you need. Do not read the whole file when a frame is enough.
- **Ignore generated code.** Some tools return suggested code with the design details. Use the design facts in it (text, sizes, colors, structure, variants). Do not copy the code into the summary, because this stage describes the design, not an implementation.
- **Large files.** If the file is too large to read sensibly, ask the user to narrow it to a page or frame.
- **Images and PDFs.** If the user supplied exports instead, look at each one and describe what is shown. Node IDs are then not available; use the image name and area as the location.

### Step 3: Catalog the items
Give each relevant design item an ID (D-1, D-2, and so on). Record its type (frame, component, component instance, text, shape, image, prototype link, note), where it is (page, frame, and node ID, or image name and area), and what it says or shows. Copy text and layer names as written. Describe images in your own words.

### Step 4: Analyze
Fill in the design summary using `references/design-summary-template.md`. Cover what applies to the design:
- **Visible work:** screens and components, their elements, states, interactions, navigation, text and labels, validation, and anything about accessibility.
- **States and variants.** Figma components often show states as variants (default, hover, disabled, error). Record each variant that is in the design, and list the states that are not.
- **Flows:** the steps shown by prototype connections or by the order of frames, with decision points. A prototype link is a statement from the design; the order of frames alone is inferred.
- **Data:** what is shown, collected, or stored.
- **Design tokens and styles (optional section):** colors, typography, spacing, auto layout, radius, shadows, and the named variables or styles that carry them. Record the named variable or style when there is one, with its value.

### Step 5: Mark where each statement comes from
Every statement carries one of three markers: `[figma D-n]`, taken directly from a design item; `[user answer]`, stated by the user during this run; or `[inferred: reason]`, concluded by you. Answers are decided per run: never carry a user answer over from an earlier ticket. Prefer asking over inferring. Never add screens, elements, flows, or rules that are not in the design. If something is missing (for example no error state is shown), list it as a gap rather than filling it in.

### Step 6: Flag problems
List anything that is unreadable, conflicting, outdated, or ambiguous, for example:
- Two versions of the same screen, or frames named "old", "v1", "copy", or "draft".
- Hidden layers, or layers that exist but are off the visible frame.
- Text or colors that differ from the named styles, or components that have been detached from their main component.
- Placeholder text such as "Lorem ipsum" or "Label".
- Comments, annotations, or dev-mode notes that the tool cannot read. Say which parts of the file you could not see.

If the design contains personal data (real names, emails, photos of people), do not copy it into the summary; say that it exists and where.

### Step 7: Checkpoint (mandatory)
Show the design summary, the gaps, and the open questions (at most 5, most important first). Ask the user to approve or request changes. Do not pass an unapproved summary on. Apply requested changes and show the updated summary.

## Output

A design summary in the format of `references/design-summary-template.md`. When it is approved, pass it unchanged to `ticket-writer` as an additional input.

## Quality bar

- Each point in the summary can be traced to a Figma node or a user answer, or is clearly marked as inferred.
- Nothing in the summary is invented.
- Gaps and conflicts are listed, not hidden.
- Nothing in Figma or FigJam was created, changed, or commented on.
- The summary is specific enough that a ticket can be written from it without opening Figma again.
