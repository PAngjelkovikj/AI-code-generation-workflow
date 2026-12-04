# End-to-End AI Workflow for Automated Code Generation

A set of portable skills that turn technical requirements and designs into a Jira-ready ticket (and, in later stages, generated code and documentation). One orchestrator skill governs the stages and enforces manual checkpoints.

**New here and not technical?** Follow the step-by-step guide in [`AI/docs/INSTALLATION.md`](AI/docs/INSTALLATION.md). It covers Claude and other AI assistants.

## Repository layout

```
AI/
  skills/
    codegen-orchestrator/   governs the workflow
    design-analyzer/        stage 1 (optional): Miro or images to design summary
    figma-design-analyzer/  stage 1 (optional): Figma design to design summary
    ticket-writer/          stage 2: requirements to ticket
  docs/
    INSTALLATION.md         setup guide for non-technical users (Claude and other AIs)
    SKILLS.md               documentation of every skill
    MIGRATION.md            changes between skill versions and upgrade steps
  scripts/
    package.py              validates skills and builds one ZIP per skill
  dist/                     generated ZIPs (not tracked by git)
Code/                       reserved for the code the workflow generates
```

## Requirements

The skills run without any connector, but these make the workflow smoother. The orchestrator checks for them once at the start of a run and guides you to connect any that are missing. You sign in yourself; the skills never ask for passwords or tokens.

| Connector | Used for | Without it |
|-----------|----------|------------|
| Jira (in Claude, Atlassian) | Creating tickets, checking the board and its statuses | You copy each ticket into Jira by hand |
| Miro | Reading a Miro design (`design-analyzer`) | You give exported images, a PDF, screenshots, or text |
| Figma | Reading a Figma design (`figma-design-analyzer`) | You give exported images, a PDF, or text |

Only the connectors for the tools you use are needed. A design is optional for each ticket.

## Building the packages

```
python3 AI/scripts/package.py
```

This checks that each skill's folder name matches its `name` field, then writes one ZIP per skill into `AI/dist/`.

## Importing into Claude

1. Build the packages, then open Customize, then Skills (claude.ai/customize/skills), click + then Create skill then Upload a skill, and upload each ZIP from `AI/dist/` separately. Code execution must be turned on in Settings, then Capabilities.
2. Turn the skills on. The design stage is optional; the orchestrator skips it when you say a ticket has no design.
3. Start a new chat and say you want to turn requirements into a ticket. The orchestrator checks your connectors, then runs the workflow.

The full, plain-language version of these steps is in [`AI/docs/INSTALLATION.md`](AI/docs/INSTALLATION.md).

## Using with other AIs

Each skill is a folder with a plain-markdown `SKILL.md` and reference files. Claude Code reads the folders directly from its `.claude/skills` folder. If a tool does not support skills, paste the orchestrator `SKILL.md` into the system prompt or project instructions, and supply the stage skill files when that stage starts. [`AI/docs/INSTALLATION.md`](AI/docs/INSTALLATION.md) has the steps for Claude Code, ChatGPT and any other assistant.

## Updating skills

Before upgrading a skill you already use, read `AI/docs/MIGRATION.md`. It lists what changed in each version and what you need to do.

## Adding a stage

See "How to extend" under the orchestrator in `AI/docs/SKILLS.md`.
