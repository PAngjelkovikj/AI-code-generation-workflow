# Installation and setup guide

This guide is for people who are not technical. You do not need to write code or use a terminal. It shows how to "install" the workflow in Claude, and how to use it with other AI assistants.

## What you are setting up

The workflow is a small set of instruction files, called skills. An AI assistant reads them and then follows them. You give it your requirements (and, if you have one, a design). It asks you questions, writes a ticket, and stops for your approval at every step. It never creates anything in Jira until you approve the exact content.

There are four skills:

| Skill | What it does | Needed? |
|-------|--------------|---------|
| `codegen-orchestrator` | Runs the whole workflow and asks for your approval at each step | Yes, always |
| `ticket-writer` | Turns your requirements into a ticket | Yes, always |
| `design-analyzer` | Reads a design from Miro, or from pictures | Only if you have a Miro design or pictures |
| `figma-design-analyzer` | Reads a design from Figma | Only if you have a Figma design |

If you are unsure, install all four. Skills you do not use do no harm.

## Before you start

You need:
- A Claude account (the free plan works for skills; see the note under Part 2).
- A computer to download and upload files. Installing is easiest on a computer, not a phone.
- Optional: a Jira account if you want tickets created for you. Without it, the workflow gives you text to copy into Jira yourself.
- Optional: a Miro or Figma account if your designs live there.

You do not need any of the optional items to try the workflow.

## Part 1: Get the files

1. Open the project page on GitHub: https://github.com/PAngjelkovikj/AI-code-generation-workflow
2. Click the green **Code** button, then **Download ZIP**.
3. Open the downloaded file and extract it (on Windows right-click, **Extract All**; on a Mac, double-click it).
4. Open the extracted folder, then open `AI`, then `skills`. You will see four folders: `codegen-orchestrator`, `design-analyzer`, `figma-design-analyzer` and `ticket-writer`.

## Part 2: Install in Claude

### Step 1: Make one ZIP file for each skill

Claude needs each skill as its own ZIP file.

1. In the `skills` folder, right-click the `codegen-orchestrator` folder.
   - **Windows:** choose **Send to**, then **Compressed (zipped) folder**.
   - **Mac:** choose **Compress "codegen-orchestrator"**.
2. You now have `codegen-orchestrator.zip` next to the folder.
3. Repeat for `ticket-writer`, `design-analyzer` and `figma-design-analyzer`.

Check: if you open one of the ZIP files, you should see the skill's folder, and inside it a file called `SKILL.md`. If you see the files directly without the folder, zip the folder again by right-clicking the folder itself, not the files inside it.

(If you are comfortable with a terminal, run `python3 AI/scripts/package.py` from the project folder instead. It checks the skills and creates the four ZIP files in `AI/dist`.)

### Step 2: Turn on the setting Claude needs

Skills need Claude's "code execution and file creation" feature.
1. In Claude, open **Settings**, then **Capabilities**.
2. Turn on **Code execution and file creation** (it may be called **Create and edit files**).

If you use a Team or Enterprise plan, an owner of your organization has to turn this on, and skill uploads must be allowed for your role. If the upload option does not appear in the next step, ask them.

### Step 3: Upload the skills

1. Go to **Customize**, then **Skills** (or open claude.ai/customize/skills).
2. Click the **+** button, then **+ Create skill**, then **Upload a skill**.
3. Choose one ZIP file. Repeat for each of the four.
4. Make sure the switch next to each skill is on.

Start with `codegen-orchestrator` and `ticket-writer`. Add the two design skills if you need them.

### Step 4: Connect your tools (optional)

Connectors let Claude read and write in your other apps. You sign in yourself, in Claude's own screen. The skills never ask for your password and you should never type one into the chat.

| Connect | If you want to | If you skip it |
|---------|----------------|----------------|
| Atlassian (Jira) | Let the workflow create tickets in Jira and check your board | You copy each ticket into Jira yourself |
| Miro | Let the workflow read your Miro design | You give pictures, a PDF or a text description of the design |
| Figma | Let the workflow read your Figma design | You give pictures, a PDF or a text description of the design |

How to connect: in Claude open the connectors section of the settings (the menu name can differ slightly between versions), find the app, click **Connect**, and sign in. You do not have to do this in advance. The workflow checks at the start and tells you what is missing and how to connect it. After connecting, start a new chat so Claude picks the connection up.

For Jira, the workflow also checks that your board has these four statuses: To Do, In Progress, In Test and Done. If one is missing it tells you and lets you decide. It never changes your board.

### Step 5: Run it for the first time

1. Start a new chat.
2. Write something like: "I want to turn requirements into a Jira ticket. Use the codegen workflow."
3. Answer the questions. The workflow goes in this order:
   - It asks whether you want Jira or manual copying, and which design tools you use.
   - It asks whether this ticket has a design, and where it is (a link, pictures, or none).
   - If there is a design, it reads it and shows you a summary. You approve it or ask for changes.
   - It asks a few questions about your requirements, then shows you the ticket. You approve it or ask for changes.
   - It shows what it is about to create in Jira (or the text to copy). It creates nothing until you say yes.
4. To approve, write "approved" (or "yes, go ahead"). To change something, say what to change.

Tips:
- A link to a Figma design must point to a specific frame. In Figma, right-click the frame and choose **Copy link to selection**.
- If you have no design, just say so. That stage is skipped.
- If an answer is unclear, the workflow asks. It does not guess.

## Part 3: Use it with other AI assistants

The skills are plain text files, so other assistants can use them too. What differs is how you load them.

### Claude Code (for developers)

Copy the four skill folders from `AI/skills` into the `.claude/skills` folder in your home directory (or into `.claude/skills` inside a project to share them with a team). They load on their own, and you can also type `/codegen-orchestrator`. If you are signed in to Claude Code with the same account as claude.ai, skills you turned on in Claude also appear there.

### ChatGPT

ChatGPT has a skills feature for some plans (it is listed for Business, Enterprise, Healthcare and Edu, depending on your workspace settings). If you have it: open **Plugins** in the sidebar, choose the **Skills** tab, click **Add**, then **Upload from your computer**, and upload the skill files. If you do not have it, or the upload is not accepted, use the copy-and-paste method below. Review what you upload; ChatGPT may mark a skill "Needs Review" before you can use it.

### Any other AI assistant (copy and paste)

This works with any assistant that lets you paste text.
1. Open `AI/skills/codegen-orchestrator/SKILL.md` in a text editor (Notepad, TextEdit) and copy everything.
2. Paste it as the first message of a new chat, or into the assistant's custom instructions or project instructions if it has them. Add: "Follow these instructions as a workflow."
3. When the workflow reaches a stage, it will name the skill it needs. Open that skill's `SKILL.md` (and the files in its `references` folder) and paste them in.
4. Without connectors the assistant cannot read Miro or Figma or create Jira tickets. Choose manual mode, and give designs as pictures, a PDF or a text description. The workflow gives you the ticket as text to copy into Jira.

Pasting is slower, but the rules and the approval steps work the same way.

## Updating to a newer version

1. Download the project again (Part 1) and read `AI/docs/MIGRATION.md`. It lists what changed in each version and what to do.
2. In Claude, open **Customize**, then **Skills**, and delete the old version of each skill you are replacing (switch it off, open the **...** menu next to it, then **Delete**).
3. Make new ZIP files and upload them (Part 2, Steps 1 and 3).
4. Start a new chat.

## If something goes wrong

| Problem | What to try |
|---------|-------------|
| The upload is rejected | Check that the ZIP contains the skill folder (with `SKILL.md` inside), not loose files. Check that the folder name was not changed. |
| There is no upload option | Turn on code execution (Part 2, Step 2). On Team or Enterprise plans, ask an owner to allow skill uploads. |
| Claude does not use the workflow | Check that the skills are switched on, start a new chat, and say "Use the codegen workflow". |
| A connector does not show up | Start a new chat after connecting. Check that you finished the sign-in. |
| Jira does not work | Choose manual mode and continue. You lose nothing. |
| The workflow says a board status is missing | Add or rename the status in Jira (To Do, In Progress, In Test, Done), then ask it to check again. |
| Figma or Miro cannot be read | Give pictures, a PDF or a text description instead. For Figma, check that your account can open the file. |

## Staying safe

- Never type a password, token or key into the chat. Connect apps only through Claude's connect screen.
- The workflow only reads your Miro and Figma designs. It never changes them.
- Nothing is created in Jira until you approve the exact content.
- Skills are instructions. Only install skills from sources you trust, and read them first if you are unsure.
