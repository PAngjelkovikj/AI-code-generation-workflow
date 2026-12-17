# Installation and setup guide

This guide is for people who are not technical. You do not need to write code or use a terminal. It shows how to "install" the workflow in Claude, and how to use it with other AI assistants.

## What you are setting up

The workflow is a small set of instruction files, called skills. An AI assistant reads them and then follows them. You give it your requirements (and, if you have one, a design). It asks you questions, writes a ticket, and stops for your approval at every step. It never creates anything in Jira until you approve the exact content. If you want, it then writes the tests for the ticket first and then the code that has to pass them, in a project you already have, again stopping for your approval.

There are eight skills:

| Skill | What it does | Needed? |
|-------|--------------|---------|
| `codegen-orchestrator` | Runs the whole workflow and asks for your approval at each step | Yes, always |
| `ticket-writer` | Turns your requirements into a ticket | Yes, always |
| `design-analyzer` | Reads a design from Miro, or from pictures | Only if you have a Miro design or pictures |
| `figma-design-analyzer` | Reads a design from Figma | Only if you have a Figma design |
| `project-setup` | Checks your Next.js project and helps you set it up (Node version, test tools, config files, the automatic checks on GitHub) | Only if you want tests and code, and your project is new or not ready |
| `test-writer` | Writes the automated tests for an approved ticket, before the code | Only if you want tests (a ticket can say it needs none) |
| `code-generator` | Writes the code for an approved ticket in your existing project, so that the tests pass | Only if you want the code, not just the ticket |
| `validator` | Checks the generated code (tests, the workflow's standards, every acceptance criterion), has the code fixed in a short loop, and hands you the pull request to review | Only if you want the code checked before you merge it. Install it together with `code-generator` |

If you are unsure, install all eight. Skills you do not use do no harm.

## Before you start

You need:
- A Claude account (the free plan works for skills; see the note under Part 2).
- A computer to download and upload files. Installing is easiest on a computer, not a phone.
- Optional: a Jira account if you want tickets created for you. Without it, the workflow gives you text to copy into Jira yourself.
- Optional: a Miro or Figma account if your designs live there.
- Optional, only for tests and code generation: an existing project in a GitHub repository, with its test tools already set up (the workflow does not create a project or install its test tools). The checks run on GitHub, or on your computer if you install Node.js (see Part 3).

You do not need any of the optional items to try the workflow.

## Part 1: Get the files

1. Open the project page on GitHub: https://github.com/PAngjelkovikj/AI-code-generation-workflow
2. Click the green **Code** button, then **Download ZIP**.
3. Open the downloaded file and extract it (on Windows right-click, **Extract All**; on a Mac, double-click it).
4. Open the extracted folder, then open `AI`, then `skills`. You will see eight folders: `code-generator`, `codegen-orchestrator`, `design-analyzer`, `figma-design-analyzer`, `project-setup`, `test-writer`, `ticket-writer` and `validator`.

## Part 2: Install in Claude

### Step 1: Make one ZIP file for each skill

Claude needs each skill as its own ZIP file.

1. In the `skills` folder, right-click the `codegen-orchestrator` folder.
   - **Windows:** choose **Send to**, then **Compressed (zipped) folder**.
   - **Mac:** choose **Compress "codegen-orchestrator"**.
2. You now have `codegen-orchestrator.zip` next to the folder.
3. Repeat for `ticket-writer`, `design-analyzer`, `figma-design-analyzer`, `project-setup`, `test-writer`, `code-generator` and `validator`.

Check: if you open one of the ZIP files, you should see the skill's folder, and inside it a file called `SKILL.md`. If you see the files directly without the folder, zip the folder again by right-clicking the folder itself, not the files inside it.

(If you are comfortable with a terminal, run `python3 AI/scripts/package.py` from the project folder instead. It checks the skills and creates the eight ZIP files in `AI/dist`.)

### Step 2: Turn on the setting Claude needs

Skills need Claude's "code execution and file creation" feature.
1. In Claude, open **Settings**, then **Capabilities**.
2. Turn on **Code execution and file creation** (it may be called **Create and edit files**).

If you use a Team or Enterprise plan, an owner of your organization has to turn this on, and skill uploads must be allowed for your role. If the upload option does not appear in the next step, ask them.

### Step 3: Upload the skills

1. Go to **Customize**, then **Skills** (or open claude.ai/customize/skills).
2. Click the **+** button, then **+ Create skill**, then **Upload a skill**.
3. Choose one ZIP file. Repeat for each of the eight.
4. Make sure the switch next to each skill is on.

Start with `codegen-orchestrator` and `ticket-writer`. Add the two design skills if you need them, and `project-setup`, `test-writer` and `code-generator` if you want tests and code, and `validator` if you want the generated code checked before you merge it.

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
   - Before the first stage, it checks what the stages you want will need: that their skills are installed, how it can reach GitHub, and your local tools if you will run commands yourself. It tells you what is missing and how to fix it, and lets you continue with a fallback. It never asks for a password or token.
   - It asks whether you want tests and code too. If you only want the ticket, say so and the workflow ends here. If you want them, see Part 3.
4. To approve, write "approved" (or "yes, go ahead"). To change something, say what to change.

Tips:
- A link to a Figma design must point to a specific frame. In Figma, right-click the frame and choose **Copy link to selection**.
- If you have no design, just say so. That stage is skipped.
- If an answer is unclear, the workflow asks. It does not guess.

## Part 3: Generating tests and code (optional)

This part is only for the test and code stages. You can skip it if you only want tickets. The order is tests first: the tests are written from the approved ticket, and then the code is written to make them pass.

**What you need**
- An existing project. The workflow writes tests and code into a project that is already set up (for example a Next.js app). It does not create one. If you do not have one, ask a developer to create it once, using the technology your ticket names. The project also needs its test tools (Vitest and Playwright in this repository's project). If they are missing, the workflow offers the project setup stage (see below) and does not start the test stage until the project is ready.
- A place where the AI can reach the project. In Claude Code, the project folder is the folder you opened. In a normal Claude chat, the project has to be available to Claude (for example as a connected GitHub repository, or attached files). If it cannot reach it, it tells you.
- Node.js 24 (version 24.15 or later) installed on your computer, to run the checks below. Download it from nodejs.org if you do not have it. The project's `.nvmrc` file names the version.

**Setting up the project (once per project)**
If you do not have a project yet, or it is not ready for tests, the workflow offers the project setup stage. It:
1. Reads your project and shows a checklist: what is present, what is missing, and what it cannot see (such as GitHub settings, which it asks you about).
2. For a new project, shows you the command to create a Next.js project (`npx create-next-app@latest`) and the answers to give. You run it and tell the AI when it is done.
3. Shows a plan: the small files it will write on a separate setup branch (Node version file, test configuration, two example tests, the GitHub checks file), and the commands you run yourself. The AI does not install packages: you run one install command in the project folder, then commit the two files it changes (`package.json` and `package-lock.json`) together with the new files.
4. Checks that the four commands pass (lint, component tests, build, browser tests), either from your report or from the checks on GitHub, and says whether the project is ready.
You do this once for a project, not for every ticket. Two settings on GitHub are yours to make in the browser: Actions turned on, and (recommended) a rule on `main` that requires a pull request and the check.

**What happens**
1. The workflow asks where the project is.
2. **Tests first (stage 3).** It reads the project and your ticket, and shows you a test plan: for every acceptance criterion in the ticket, which test checks it, or that it needs a manual check (for example, whether the design matches). Nothing is written until you approve the plan. It then writes only test files on the ticket's branch and shows you a report. These tests cannot pass yet, because the code does not exist; the report says so. If the ticket says it needs no tests, this step is skipped.
3. **Code (stage 4).** It shows a second plan, now for the code: which files it will write and what each one is for, and which tests they must satisfy. The code stage never edits the tests. If it thinks a test is wrong, it tells you.
4. For every new interface component, it adds the component to the project's **Component Catalog** page (at `/component-catalog` when you run the project) and asks you whether the component should also get a page of its own, at `/component-catalog/<component-name>`. You answer yes or no.
5. It saves the tests and the code on one branch, named after the Jira ticket (for example `feature/SCRUM-6-build-a-responsive-configurable-feature-cards-section-in-react`). Your main branch is never touched. After the code is written, the report names, for every requirement in the ticket, the file that implements it, and shows the test results.
6. It checks the work with the project's commands: the component tests (`npm test`), the browser tests (`npm run test:e2e`), `lint` and `build`. If the AI can run them itself, it does. Many cloud environments cannot, and then the checks run automatically on GitHub once you approve saving the work to a branch (see below).
7. You approve the result, or ask for changes.

**The automatic checks on GitHub (no setup on your computer)**
The repository contains a workflow that runs the project's checks on every branch whose name starts with `feature/`: lint, the component tests, the build and the browser tests. When the AI cannot run the checks, it asks whether it may save its work to the ticket branch on GitHub. Say yes, and GitHub starts the checks by itself. (A branch that changes nothing under `Code/`, such as one for the skills or docs, finishes the check in seconds without running lint or build, and shows green.)
1. Open the repository on GitHub and click the **Actions** tab. The run for your branch appears at the top: a green tick means all the checks passed, a red cross means something failed. (GitHub Actions has to be switched on for the repository; it is by default.)
2. Tell the AI "it is green". If it is red, open the run, open the step that failed (Lint, a test step or Build), copy the text of the error and paste it into the chat.
3. The AI fixes the code, asks before saving the fix to the branch, and the checks run again.

Some setups let the AI read the result itself, and then it only asks you to confirm.

**Running the checks yourself (alternative)**
If you prefer, or the workflow is not available, the AI gives you the exact commands to run on your own computer:
1. Get the new files onto your computer: update your local copy (in GitHub Desktop, choose **Fetch origin** and switch to the ticket branch; in a terminal, run `git fetch` and `git switch feature/SCRUM-6-build-a-responsive-configurable-feature-cards-section-in-react`, using your ticket key).
2. Open a terminal in the project folder. On Windows, open the folder in File Explorer, click the address bar, type `cmd` and press Enter. On a Mac, right-click the folder and choose **New Terminal at Folder**.
3. Type each command from the AI and press Enter. They look like this:
   ```
   npm install
   npm run lint
   npm test
   npm run build
   npm run test:e2e
   ```
   The first time, install the test browser with `npx playwright install chromium`. `npm test` runs the component tests and `npm run test:e2e` runs the browser tests.
   (`npm install` is only needed the first time or when the AI says so.)
4. If everything finishes without errors, tell the AI "both passed".
5. If there are errors, copy the whole text of the error and paste it into the chat. The AI fixes the code and tells you what changed. Repeat the checks.

The workflow does not count the code stage as finished until you report the result. You can choose to accept the code without the checks, but the workflow then records that it was not checked.

The workflow never saves its work to your repository on its own. It asks first, and it only ever saves to the ticket's own branch.

## Part 4: Use it with other AI assistants

The skills are plain text files, so other assistants can use them too. What differs is how you load them.

### Claude Code (for developers)

Copy the eight skill folders from `AI/skills` into the `.claude/skills` folder in your home directory (or into `.claude/skills` inside a project to share them with a team). They load on their own, and you can also type `/codegen-orchestrator`. If you are signed in to Claude Code with the same account as claude.ai, skills you turned on in Claude also appear there.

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
| The upload says the description cannot contain XML tags, or is too long | Update to the latest skills (orchestrator 1.8.1, test-writer 1.0.2, code-generator 1.3.1 or later; the validation stage needs orchestrator 1.11, code-generator 1.4 and the validator) and make new ZIP files. `python3 AI/scripts/package.py` reports the problem before you upload |
| The upload is rejected | Check that the ZIP contains the skill folder (with `SKILL.md` inside), not loose files. Check that the folder name was not changed. |
| There is no upload option | Turn on code execution (Part 2, Step 2). On Team or Enterprise plans, ask an owner to allow skill uploads. |
| Claude does not use the workflow | Check that the skills are switched on, start a new chat, and say "Use the codegen workflow". |
| A connector does not show up | Start a new chat after connecting. Check that you finished the sign-in. |
| Jira does not work | Choose manual mode and continue. You lose nothing. |
| The workflow says a board status is missing | Add or rename the status in Jira (To Do, In Progress, In Test, Done), then ask it to check again. |
| The test stage says the project has no test setup | Accept the project setup stage the workflow offers (see Part 3). It guides you; you run the install command yourself. |
| The install command stops with a dependency conflict (`ERESOLVE`) | Do not add `--force` or `--legacy-peer-deps`. Paste the full message into the chat. A known cause is an old `@types/node` version; the setup raises it to 24. |
| The workflow says a stage skill is missing | Upload that skill (Part 2, Step 3) or paste its `SKILL.md`, then start a new chat. The uploaded skills are copies and do not update when the repository changes. |
| The tests fail before any code exists | This is expected in the test-first order. The code stage then writes code that makes them pass. |
| A test or install fails on your computer but passes on GitHub | Check your Node version with `node -v`. The project needs Node 24.15 or later (see the `.nvmrc` file). |
| Figma or Miro cannot be read | Give pictures, a PDF or a text description instead. For Figma, check that your account can open the file. |

## Staying safe

- Never type a password, token or key into the chat. Connect apps only through Claude's connect screen.
- The workflow only reads your Miro and Figma designs. It never changes them.
- Nothing is created in Jira until you approve the exact content.
- Skills are instructions. Only install skills from sources you trust, and read them first if you are unsure.
