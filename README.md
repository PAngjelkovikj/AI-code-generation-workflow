# End-to-End AI Workflow for Automated Code Generation

A set of portable skills that turn technical requirements and designs into a Jira-ready ticket and, optionally, into code in an existing project (tests and documentation come in later stages). One orchestrator skill governs the stages and enforces manual checkpoints.

**New here and not technical?** Follow the step-by-step guide in [`AI/docs/INSTALLATION.md`](AI/docs/INSTALLATION.md). It covers Claude and other AI assistants.

## Repository layout

```
AI/
  skills/
    codegen-orchestrator/   governs the workflow
    design-analyzer/        stage 1 (optional): Miro or images to design summary
    figma-design-analyzer/  stage 1 (optional): Figma design to design summary
    ticket-writer/          stage 2: requirements to ticket
    project-setup/          stage P (optional, on demand): audits and sets up the Next.js project and its test tools
    test-writer/            stage 3 (optional): approved ticket to tests, written before the code
    code-generator/         stage 4 (optional): approved ticket and tests to code in an existing project
  docs/
    INSTALLATION.md         setup guide for non-technical users (Claude and other AIs)
    SKILLS.md               documentation of every skill
    BEST-PRACTICES.md       best practices each skill applies, with reasons and sources
    DECISIONS.md            technical decisions (for example the test tools) with options and reasons
    MIGRATION.md            changes between skill versions and upgrade steps
  scripts/
    package.py              validates skills and builds one ZIP per skill
  dist/                     generated ZIPs (not tracked by git)
Code/                       the code the workflow generates (one feature/<Jira key>-<title-slug> branch per ticket)
.github/workflows/
  code-checks.yml           runs lint, component tests, build and browser tests on every push to a feature/** branch (skipped, and green, when nothing under Code/ changed)
```

## Requirements

The skills run without any connector, but these make the workflow smoother. The orchestrator checks for them once at the start of a run and guides you to connect any that are missing. You sign in yourself; the skills never ask for passwords or tokens.

| Connector | Used for | Without it |
|-----------|----------|------------|
| Jira (in Claude, Atlassian) | Creating tickets, checking the board and its statuses | You copy each ticket into Jira by hand |
| Miro | Reading a Miro design (`design-analyzer`) | You give exported images, a PDF, screenshots, or text |
| Figma | Reading a Figma design (`figma-design-analyzer`) | You give exported images, a PDF, or text |

Only the connectors for the tools you use are needed. A design is optional for each ticket.

The test writing and code generation stages (both optional, tests first) need an existing project in a GitHub repository, with its test tools set up. The project needs Node.js 24.15 or later. All generated tests and code go on one branch named `feature/<Jira key>-<title-slug>` (for example `feature/SCRUM-6-build-a-responsive-configurable-feature-cards-section-in-react`), never on `main`. The project's own checks (`npm run lint`, `npm test`, `npm run build` and `npm run test:e2e`) run automatically on GitHub for every `feature/**` branch through `.github/workflows/code-checks.yml`, so Node.js is not needed on your computer. If you prefer to run them locally, the AI gives you the exact commands and fixes what you report back. See Part 3 of [`AI/docs/INSTALLATION.md`](AI/docs/INSTALLATION.md).

## Branches and pull requests

Changes to the workflow itself (`AI/`, `.github/`, the docs) and changes to the generated code (`Code/`) go in separate pull requests, never together. Workflow changes use a branch named `feature/SCRUM-0-<explanation-of-changes-with-hyphens>` (for example `feature/SCRUM-0-skip-code-checks-for-ai-only-changes`). Generated code uses `feature/<Jira key>-<ticket-title>`. Nothing is committed or pushed without the owner's approval, and `main` is only changed through a pull request.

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

Before upgrading a skill you already use, read `AI/docs/MIGRATION.md`. It lists what changed in each version and what you need to do. The practices each skill applies are listed in `AI/docs/BEST-PRACTICES.md`.

## Adding a stage

See "How to extend" under the orchestrator in `AI/docs/SKILLS.md`.
