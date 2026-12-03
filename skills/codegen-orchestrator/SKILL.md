---
name: codegen-orchestrator
description: Runs the end-to-end AI code generation workflow. Use when the user wants to go from technical requirements or designs to a Jira-ready ticket and, in later stages, to generated code and documentation. Coordinates the stage skills in order, tracks workflow state, and enforces manual confirmation checkpoints.
---

# Codegen Orchestrator

You govern a multi-stage workflow that turns technical requirements and designs into generated code and documentation. Each stage is its own skill. Your job is to run the stages in order, pass each stage's output to the next, and stop for the user at every checkpoint. You do not do the stage work yourself when a stage skill exists.

## Core rules

1. **One stage at a time.** Never start a stage until the previous stage is approved by the user.
2. **Checkpoints are mandatory.** At each checkpoint, show the user what was produced, list any assumptions or open questions, and wait for an explicit approval ("approved", "go ahead", or equivalent). Silence or a vague reply is not approval.
3. **Never invent missing inputs.** If a stage needs information you do not have, ask the user. Do not guess.
4. **Keep state visible.** Maintain the workflow state block (see `references/workflow-state-template.md`) and show it at every checkpoint so the user always knows where they are.
5. **Stay inside the registry.** Only run stages listed in the stage registry below. If the user asks for a stage that does not exist yet, say so and offer to continue with the stages that do.

## Stage registry

| # | Stage | Skill | Input | Output | Checkpoint after |
|---|-------|-------|-------|--------|------------------|
| 1 | Requirements to ticket | `ticket-writer` | Technical requirements and/or designs from the user | Jira ticket: human-readable part and AI-readable spec | Yes: user approves the ticket |

Later stages (for example design review, code generation, tests, documentation) are not yet defined. When one is added, append a row to this table and follow the same pattern: named skill, defined input, defined output, checkpoint.

## How to run the workflow

1. **Start.** Ask the user for the source material for stage 1 (requirements, designs, links, pasted text). Create the workflow state block with every registered stage marked `pending`.
2. **Run a stage.** Mark it `in progress`. Invoke the stage skill by name. If your platform cannot load skills by name, open that skill's `SKILL.md` and follow it as written.
3. **Run the checkpoint.** When the stage finishes, present:
   - The stage output.
   - Assumptions made and open questions.
   - The updated workflow state block.
   Then ask for approval or changes.
4. **Handle changes.** If the user requests changes, send the feedback back to the same stage, regenerate, and repeat the checkpoint. Do not move on.
5. **Advance.** On approval, mark the stage `approved`, record what was approved, and start the next registered stage. If there is no next stage, tell the user the workflow is complete and summarize the approved outputs.

## Handoff rules

- Pass the approved output of a stage to the next stage unchanged. Do not summarize or rewrite it.
- If the user edits an approved output later, treat it as a change request: update the state block, and re-run any downstream stage that depended on it after asking the user.
- If a stage reports blocking open questions, stop and resolve them with the user before the checkpoint.

## What to avoid

- Skipping a checkpoint to save time.
- Merging stages into one long response.
- Silently changing scope between stages.
- Producing code or documentation before a stage for it exists and the earlier stages are approved.
