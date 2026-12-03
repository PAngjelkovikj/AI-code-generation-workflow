# Skills documentation

Living document for the thesis project "End-to-End AI Workflow for Automated Code Generation". Every skill created in the workflow is documented here. Update this file whenever a skill is added or changed.

## Overview

The workflow turns technical requirements and designs into generated code and documentation. Each stage is a skill. One orchestrator skill governs all stages, runs them in order, and stops at manual checkpoints where the AI confirms details with the user before moving on.

```
User input -> [Orchestrator] -> Stage 1: ticket-writer -> checkpoint -> (future stages) -> code and documentation
```

### Status

| Skill | Role | Status | Version |
|-------|------|--------|---------|
| `codegen-orchestrator` | Governs the workflow | Created | 1.0 |
| `ticket-writer` | Stage 1: requirements to ticket | Created | 1.0 |
| (future stages) | Design review, code generation, tests, documentation | Not yet defined | - |

---

## codegen-orchestrator

**Role.** Controls the workflow. It runs stages in order, passes each approved output to the next stage, tracks state, and enforces checkpoints.

**Triggers when.** The user wants to go from requirements or designs to a ticket, and later to code and documentation.

**Inputs.** The user's source material and approvals.

**Outputs.** A workflow state block shown at each checkpoint, and the approved output of each stage.

**Key behaviors.**
- Runs one stage at a time and never starts a stage before the previous one is approved.
- Requires explicit user approval at each checkpoint.
- Never invents missing inputs; asks the user instead.
- Keeps a visible workflow state block (statuses: pending, in progress, awaiting approval, approved, needs changes).
- Uses a stage registry table; adding a stage means adding a row.

**Files.**
- `SKILL.md`: instructions and stage registry.
- `references/workflow-state-template.md`: the state block format with an example.

**How to extend.** Create the new stage skill, add a row to the stage registry in `SKILL.md` (skill name, input, output, checkpoint), and add the stage to the state template and to the table above.

---

## ticket-writer (Stage 1)

**Role.** Converts technical requirements and designs into a Jira-ready ticket with two parts that describe the same work.

**Triggers when.** The user provides requirements, a design, or a feature idea and wants a ticket, or when the orchestrator reaches stage 1.

**Inputs.** Requirements, designs, constraints, tech stack, and answers to the skill's clarifying questions.

**Outputs.**
- **Part 1, human-readable:** issue type, summary, description, Given/When/Then scenarios, acceptance criteria, dev notes, QA notes, assumptions, open questions.
- **Part 2, AI-readable:** a YAML spec with goal, context, scope, atomic requirements, interfaces, data model, behavior rules, edge cases, tests, deliverables, constraints, and open questions.

**Process.**
1. Read the input.
2. Ask up to 5 clarifying questions if anything would change the ticket's meaning.
3. Draft Part 1, then Part 2.
4. Run a consistency check: every acceptance criterion maps to a scenario, IDs match across parts, no vague terms, no hidden open questions.
5. Checkpoint: show the ticket, assumptions, and open questions; wait for approval.

**Design decisions.**
- The AI-readable part is included by default because it is the input for code generation. It can be skipped if the user says the ticket is for humans only.
- IDs link both parts: scenarios (SC-n), acceptance criteria (AC-n), requirements (REQ-n), tests (T-n).
- The AI spec is plain YAML so any AI can read it without tool-specific syntax.
- Open questions must be empty before the ticket is approved for code generation.

**Files.**
- `SKILL.md`: instructions.
- `references/ticket-template.md`: Part 1 template and writing rules.
- `references/ai-spec-schema.md`: Part 2 schema and rules.
- `references/example-ticket.md`: a complete worked example (password reset by email).

---

## Compatibility notes

- Skills follow the open Agent Skills format: a folder with a `SKILL.md` that starts with `name` and `description`, plus optional reference files. Claude imports them as ZIP files.
- The skills contain no Claude-specific tool calls, so they can be used with other AI tools. Where a platform cannot load skills by name, paste the `SKILL.md` content into the system prompt or project instructions and attach the reference files.
- The orchestrator refers to stage skills by name. On platforms without named skills, give the AI the relevant stage `SKILL.md` when that stage starts.

## Change log

| Date | Change |
|------|--------|
| 2026-12-03 | Created `codegen-orchestrator` 1.0 and `ticket-writer` 1.0 |
| 2026-12-03 | Moved skills, docs and scripts under `AI/`; added empty `Code/` folder for generated code |
