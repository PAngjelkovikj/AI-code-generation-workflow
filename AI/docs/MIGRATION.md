# Migration guide

This file records what changed in each version of each skill, whether the change breaks anything, and what you need to do to upgrade. Read it before updating a skill you already use.

Current versions are listed in `SKILLS.md`. Skill versions are tracked in the docs and in this file, not inside the skill files themselves.

## Versioning rules

Each skill has its own version number: `MAJOR.MINOR.PATCH`.

- **MAJOR:** a breaking change. Output formats, required inputs, IDs, or behavior that other skills or users depend on have changed. Existing workflows may need changes.
- **MINOR:** new behavior that is backward compatible. Existing workflows keep working.
- **PATCH:** wording fixes, clarifications, and corrections with no change in behavior.

Every change to a skill must update this file and the version table and change log in `SKILLS.md` in the same commit. The commit hash of an entry is filled in by the next commit, because a commit cannot contain its own hash. A version is never edited after it has been pushed: a later correction gets its own entry.

## Compatibility

| Orchestrator | ticket-writer | design-analyzer | figma-design-analyzer | Notes |
|--------------|---------------|-----------------|-----------------------|-------|
| 1.5 | 1.3.1 | 1.1 | 1.1 | Current. |
| 1.4 | 1.3.1 | 1.1 | 1.1 | Superseded by orchestrator 1.5. |
| 1.4 | 1.3 | 1.1 | 1.1 | Superseded by ticket-writer 1.3.1. |
| 1.4 | 1.3 | 1.1 | 1.0 | Superseded by figma-design-analyzer 1.1. |
| 1.4 | 1.2 | 1.1 | 1.0 | Superseded by ticket-writer 1.3. |
| 1.3 | 1.2 | 1.1 | not available | Superseded by orchestrator 1.4. |
| 1.3 | 1.1 | 1.0 | not available | Superseded by ticket-writer 1.2 and design-analyzer 1.1. |
| 1.2 | 1.0 | not available | not available | Superseded by orchestrator 1.3. |
| 1.1 | 1.0 | not available | not available | Superseded by orchestrator 1.2. |
| 1.0 | 1.0 | not available | not available | Superseded by orchestrator 1.1. |

## How to upgrade a skill

1. Pull the latest version of the repository.
2. Read the entries below for every version between your current one and the latest. Follow each "Action required" line.
3. Rebuild the packages: `python3 AI/scripts/package.py`.
4. In Claude, delete the old version of the skill (Customize, then Skills), then upload the new ZIP from `AI/dist/`. In other AI tools, replace the pasted `SKILL.md` and reference files with the new ones. Step-by-step instructions for non-technical users are in `INSTALLATION.md`.
5. Start a new chat so the updated skill is loaded.

---

## codegen-orchestrator

### 1.5 (from 1.4)

Commit: `42003aa`. Date: 2026-12-05.

**Added**
- A one-time connector setup at the start of every workflow, before the delivery setup. The orchestrator asks which delivery mode (Jira or manual) and which design tools (Miro, Figma, both, or none) are wanted, and checks only the connectors those answers need.
- A connector registry table in `SKILL.md`: for each connector, the skill that uses it, what it is needed for, and the fallback without it. Add a row to support a new connector.
- A read-only availability check, a table of connected and missing connectors, and guidance to connect any missing one (in Claude, the connect option from the connector directory; the user signs in). A missing connector is never mandatory: the user connects it and has it re-checked, or continues with the fallback.
- A late check: if a design from an unchecked tool turns up later in the run, that connector is checked then.
- A `Connectors` line in the workflow state block, with examples.
- Two entries in "What to avoid": claiming any connection without checking, and making a connector mandatory or asking for credentials to connect it.
- A "Requirements" section in the README listing the connectors and what happens without them.

**Changed**
- The Jira delivery setup no longer repeats the connector check. It relies on the result of the connector setup and falls back to manual mode if no Jira tool was found.
- The skill description mentions the connector check.

**Breaking:** No. Workflow state blocks from 1.4 lack the `Connectors` line; add it or let the orchestrator ask at the next checkpoint.

**Action required**
- Replace the orchestrator with the new version. No change is needed in the stage skills.

### 1.4 (from 1.3)

Commit: `2383c82`. Date: 2026-12-04.

**Added**
- Stage 1 now has one skill per design source. A rule for choosing it: a Figma link or Figma exports go to `figma-design-analyzer`; a Miro link, plain images or a pasted description go to `design-analyzer`. If the design is split across both, each runs in turn and both approved summaries go to the ticket stage.
- A "what to avoid" entry against running the wrong design skill for the source.

**Changed**
- The per-ticket design question now also asks where the design lives (Miro, Figma, exported images, or none).
- The stage 1 registry row lists both skills. The state template shows which skill ran, and the source can be a Figma link.
- The handoff rule and the read-only rule cover Figma.

**Breaking:** No. Workflows that use only Miro or no design behave as before.

**Action required**
- Replace the orchestrator and upload `figma-design-analyzer` 1.0. To let it read Figma files, connect the Figma connector. Without it, the skill asks for exported images, a PDF, or a text description.

### 1.3 (from 1.2)

Commit: `0664e8c`. Date: 2026-12-03.

**Added**
- An optional first stage, design analysis (`design-analyzer`), in the stage registry. The registry table gains an "Optional" column.
- For every ticket, the orchestrator asks whether a design exists (a Miro board link, exported images, or none). If the user says none, the stage is marked `skipped` with a reason and the workflow goes straight to the ticket stage.
- A new `skipped` status for optional stages, and a new core rule that optional stages need an explicit answer and are never made mandatory.
- Handoff of the approved design summary to `ticket-writer` as an additional input.
- Two entries in "What to avoid": making the design stage mandatory or skipping it without asking, and changing anything on a Miro board.

**Changed**
- The ticket stage is now stage 2 (it was stage 1). The state template shows both stages and has examples with a design and without one.
- The skill description mentions the optional design stage.
- "Before stage 1" became "Before the first stage" in the delivery setup and board check.
- Fixed a misplaced bullet in the Jira delivery setup: the option for where the AI spec goes had been nested under the lookup fallback.

**Breaking:** No change in behavior for work without a design. Workflow state blocks written under 1.2 call the ticket stage "Stage 1"; relabel it "Stage 2" and add a "Stage 1 - Design analysis" block marked `skipped`.

**Action required**
- Replace the orchestrator, and also upload `ticket-writer` 1.1 and `design-analyzer` 1.0. `ticket-writer` 1.0 still works with orchestrator 1.3 but ignores the design summary.
- To let `design-analyzer` read Miro boards, connect the Miro connector. Without it, the skill asks for exported images, a PDF, screenshots, or a text description.

### 1.2 (from 1.1)

Commit: `e56d35c`. Date: 2026-12-03.

**Changed**
- Jira delivery setup no longer asks the user to type the project key and other values. It looks up the accessible sites, the projects the user can create issues in, and the project's issue types with read-only Jira calls, and lets the user pick. If only one option exists, the user confirms it.
- If a lookup fails or returns nothing, the orchestrator tells the user and asks for the value directly, as in 1.1.
- Labels, components, epic or parent, and assignee are asked about only if the user wants them.

**Breaking:** No. The board check, delivery step, and state block are unchanged.

**Action required**
- Replace the orchestrator with the new version. No change is needed to `ticket-writer`.
- In Claude, the Atlassian connector must be connected for the lookups to work. Without it, the orchestrator falls back to manual mode or typed values.

### 1.1 (from 1.0)

Commit: `3ae1bce`. Date: 2026-12-03.

**Added**
- One-time delivery setup at the start of the workflow: connect to Jira or deliver tickets manually. The choice can be changed at any time.
- Jira board check (Jira mode, read-only): choose the board, then verify it has the statuses To Do, In Progress, In Test and Done. Gaps must be resolved, mapped, or explicitly accepted before any ticket is created. The required statuses are listed in a table in `SKILL.md` and can be edited.
- Delivery step after each approved ticket. In Jira mode it previews the issue, waits for approval, creates it, records the key, and fills the real key into the AI spec's `ticket.id`. In manual mode it presents two copy-ready blocks and optionally asks for the Jira key.
- Two new core rules: never write to Jira without approval, and never handle credentials.
- New workflow state fields: delivery mode, Jira target, board check result, and Jira key per stage.

**Changed**
- The skill description now mentions delivery and the board check.
- The "What to avoid" list gained entries for Jira writes without approval, creating tickets before the board check, and changing boards or workflows.

**Breaking:** No.

**Action required**
- Replace the orchestrator with the new version. No change is needed to `ticket-writer`.
- Workflows already in progress under 1.0 can continue. Their state blocks lack the new fields; add `Delivery mode: manual` and `Board check: n/a` to keep them consistent, or let the orchestrator ask the delivery question at the next checkpoint.
- To use Jira mode, the Atlassian connector (or an equivalent Jira tool) must be connected in your AI platform.

### 1.0

Commit: `6462c93`. Date: 2026-12-03.

Initial release. Runs stages in order from a stage registry, enforces manual approval checkpoints, and keeps a visible workflow state block. Stage 1 is `ticket-writer`.

---

## ticket-writer

### 1.3.1 (from 1.3)

Commit: `d1305ec`. Date: 2026-12-04.

**Changed**
- Wording only. The skill description lists the new Part 1 order (scenarios last), and the description and Step 1 name both design skills, `design-analyzer` and `figma-design-analyzer`, as sources of the design summary.

**Breaking:** No.

**Action required**
- Replace the skill with the new version if you want the corrected description.

### 1.3 (from 1.2)

Commit: `2383c82`. Date: 2026-12-04.

**Changed**
- Part 1 section order. The Scenarios section moves from after the Description to the end of Part 1, after Open questions and directly before Part 2. The new order is Summary, Description, Acceptance criteria, Dev notes, QA notes, Assumptions, Open questions, Scenarios.
- The ticket template and the worked example follow the new order.

**Breaking:** No. The content, the IDs (Scenario n, AC-n, SC-n, REQ-n) and Part 2 are unchanged; only the position of one section moves. Tickets created under 1.2 stay valid and need no edits. Acceptance criteria still refer to scenarios by number, now before the scenarios appear.

**Action required**
- Replace the skill with the new version.

### 1.2 (from 1.1)

Commit: `85bdaf9`. Date: 2026-12-04.

**Added**
- A test-approach question asked on every run: whether the ticket needs automated tests (which kinds and framework) or none with manual verification. The answer is never reused from an earlier ticket and never assumed.
- `tests: none` is allowed in the AI spec when the user chose no automated tests for the ticket. QA notes then say the scenarios are verified manually.
- A consistency check that the `tests` section matches the chosen test approach.
- Design summary items marked `[user answer]` are treated as confirmed facts.

**Changed**
- Schema rule 7 ("Tests mirror scenarios") now has the `tests: none` exception.

**Breaking:** No. Existing tickets stay valid. Workflows that relied on the skill not asking about tests will now get one extra question per ticket.

**Action required**
- Replace the skill with the new version. Consumers of the AI spec must accept `tests: none`.

### 1.1 (from 1.0)

Commit: `0664e8c`. Date: 2026-12-03.

**Added**
- An optional input: the approved design summary from `design-analyzer`. Behavior taken from it cites design items (D-n). Items the summary marks as inferred, and gaps it lists, become assumptions or open questions. The skill never adds screens, elements or flows that are not in the design.
- An optional `context.design_refs` field in the AI spec, and a traceability rule (rule 9) in the schema. Requirements may cite D-n IDs in `covers`. `spec_version` stays `1.0` because the field is optional.
- A consistency check that behavior taken from a design cites its design items.

**Changed**
- The skill description mentions the design summary input.
- Without a design summary the skill works from the requirements alone and never asks for a design.

**Breaking:** No. Existing tickets and AI specs stay valid; the new field is optional.

**Action required**
- Replace the skill with the new version. Consumers of the AI spec can ignore `design_refs` if they do not need it.

### 1.0

Commit: `6462c93`. Date: 2026-12-03.

Initial release. Turns requirements and designs into a Jira-ready ticket with a human-readable part (Given/When/Then scenarios, acceptance criteria, dev notes, QA notes) and an AI-readable YAML spec. Includes a consistency check and a mandatory approval checkpoint.

---

## figma-design-analyzer

### 1.1 (from 1.0)

Commit: `d1305ec`. Date: 2026-12-04.

Changes from the first live test on a Figma frame (a three-card "Features" section).

**Added**
- A working order of reads (structure, screenshot, variables, comments, design details) and a note to open a session first when the Figma connector asks for one. The session records the work and does not change the file.
- A rule to use the structure tool's node IDs as locations. The code-style design-details output labels nodes with the IDs of their main components, which are not the nodes in the frame.
- Comments are read, and only those that change the design's meaning are listed.
- A rule to write "none" when variables or comments come back empty.
- "No flows readable" is always listed as a gap unless the user describes the flows, because the tools used do not expose prototype connections.

**Changed**
- The generated-code rule now says what to do with the design-details tool's own instructions: follow its loading rule, do not copy or download anything from the code, and ignore its instructions to implement the design.

**Breaking:** No. The summary format is unchanged.

**Action required**
- Replace the skill with the new version.

### 1.0

Commit: `2383c82`. Date: 2026-12-04.

Initial release. A stage 1 skill (optional stage) that analyzes a Figma design (a file, page or frame link, or exported images) and produces the same design summary as `design-analyzer`, with Figma node IDs as locations and `[figma D-n]` markers. Adds an optional "Design tokens and styles" section, records component variants as states, and flags hidden layers, detached components, draft frames and placeholder text. Read-only on Figma: it never uses tools that create or generate content, never adds comments, and does not copy generated code into the summary.

`ticket-writer` 1.2 accepts its summaries without changes; it ignores the optional tokens section.

It was written before the Figma connector was connected, from the connector's tool list. The first live test followed in the same session; see 1.1.

---

## design-analyzer

### 1.1 (from 1.0)

Commit: `85bdaf9`. Date: 2026-12-04.

**Added**
- A third provenance marker, `[user answer]`, for facts the user stated during the run. User answers are decided per run and never carried over from an earlier ticket.

**Changed**
- The summary template and quality bar mention the new marker.

**Breaking:** No. Summaries with only `[board D-n]` and `[inferred]` markers stay valid.

**Action required**
- Replace the skill with the new version. Use `ticket-writer` 1.2 so `[user answer]` items are treated as confirmed.

### 1.0

Commit: `0664e8c`. Date: 2026-12-03.

Initial release. An optional stage that analyzes a design (a Miro board, exported images or screenshots, or a pasted description) and produces a structured design summary: numbered design items (D-n), screens and components, flows, data, rules and text, non-visible design, gaps, assumptions and open questions. Every statement is marked as taken from the board or inferred. It is read-only on Miro, never invents design elements, flags personal data instead of copying it, and has a mandatory approval checkpoint.

---

## Template for new entries

Copy this under the skill's heading, newest version first.

```
### X.Y.Z (from A.B.C)

Commit: `<short hash>`. Date: YYYY-MM-DD.

**Added**
- ...

**Changed**
- ...

**Removed**
- ...

**Breaking:** Yes or No. If yes, say exactly what breaks.

**Action required**
- What users must do to upgrade, or "None".
```
