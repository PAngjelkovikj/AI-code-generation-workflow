# End-to-End AI Workflow for Automated Code Generation

A set of portable skills that turn technical requirements and designs into a Jira-ready ticket (and, in later stages, generated code and documentation). One orchestrator skill governs the stages and enforces manual checkpoints.

## Contents

```
skills/
  codegen-orchestrator/   governs the workflow
  ticket-writer/          stage 1: requirements to ticket
docs/
  SKILLS.md               documentation of every skill
scripts/
  package.py              validates skills and builds one ZIP per skill
dist/                     generated ZIPs (not tracked by git)
```

## Building the packages

```
python3 scripts/package.py
```

This checks that each skill's folder name matches its `name` field, then writes one ZIP per skill into `dist/`.

## Importing into Claude

1. Build the packages, then open Settings, then the skills section, and upload each ZIP from `dist/` separately (feature availability depends on your plan).
2. Turn both skills on.
3. Start a chat and say you want to turn requirements into a ticket. The orchestrator takes over and runs the workflow.

## Using with other AIs

Each skill is a folder with a plain-markdown `SKILL.md` and reference files. If the tool does not support skills, paste the orchestrator `SKILL.md` into the system prompt or project instructions, and supply the stage skill files when that stage starts.

## Adding a stage

See "How to extend" under the orchestrator in `docs/SKILLS.md`.
