# Migration guide

This file records what changed in each version of each skill, whether the change breaks anything, and what you need to do to upgrade. Read it before updating a skill you already use.

Current versions are listed in `SKILLS.md`. Skill versions are tracked in the docs and in this file, not inside the skill files themselves.

## Versioning rules

Each skill has its own version number: `MAJOR.MINOR.PATCH`.

- **MAJOR:** a breaking change. Output formats, required inputs, IDs, or behavior that other skills or users depend on have changed. Existing workflows may need changes.
- **MINOR:** new behavior that is backward compatible. Existing workflows keep working.
- **PATCH:** wording fixes, clarifications, and corrections with no change in behavior.

Every change to a skill must update this file and the version table and change log in `SKILLS.md` in the same commit.

## Compatibility

| Orchestrator | ticket-writer | Notes |
|--------------|---------------|-------|
| 1.2 | 1.0 | Current. |
| 1.1 | 1.0 | Superseded by orchestrator 1.2. |
| 1.0 | 1.0 | Superseded by orchestrator 1.1. |

## How to upgrade a skill

1. Pull the latest version of the repository.
2. Read the entries below for every version between your current one and the latest. Follow each "Action required" line.
3. Rebuild the packages: `python3 AI/scripts/package.py`.
4. In Claude, upload the new ZIP from `AI/dist/` to replace the old skill. In other AI tools, replace the pasted `SKILL.md` and reference files with the new ones.
5. Start a new chat so the updated skill is loaded.

---

## codegen-orchestrator

### 1.2 (from 1.1)

Commit: the commit that introduced this entry (see `git log AI/docs/MIGRATION.md`). Date: 2026-12-03.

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

### 1.0

Commit: `6462c93`. Date: 2026-12-03.

Initial release. Turns requirements and designs into a Jira-ready ticket with a human-readable part (Given/When/Then scenarios, acceptance criteria, dev notes, QA notes) and an AI-readable YAML spec. Includes a consistency check and a mandatory approval checkpoint.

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
