# StoryBook MVP starter kit: start here

This kit lets one engineer build the StoryBook MVP with Claude Code, one module group at a time, with each
piece landing as a reviewed pull request on GitHub and deploying to AWS Amplify.

## What's in the kit
| File | Purpose |
| --- | --- |
| `CLAUDE.md` | Standing rules Claude Code reads every session: architecture, conventions, git workflow, definition of done |
| `docs/DESIGN.md` | The system design, the source of truth for every prompt |
| `docs/PROGRESS.md` | Module tracker and decisions log, updated in every PR |
| `prompts/00`–`08` | Build prompts, run in order |
| `prompts/change-template.md` | Template for fixes and changes once the MVP is built |

## Prerequisites (once)
- Node.js 22 or newer, git, and the GitHub CLI logged in (`gh auth login`)
- Claude Code installed and signed in
- An AWS account with access to AWS Amplify

## Build order
Each prompt depends on the ones before it being **merged**.

| # | Prompt | Builds | Branch | Needs from you |
| --- | --- | --- | --- | --- |
| 00 | `00-setup.md` | Project, tooling, CI, GitHub repo, `amplify.yml` | `main` | Repo name; then the Amplify console steps below |
| 01 | `01-domain.md` | Story schema, personalization, name/age rules | `feat/01-domain` | Plan approval |
| 02 | `02-content-pipeline.md` | Image scripts, placeholder stories, loader, content tests | `feat/02-content-pipeline` | Plan approval |
| 03 | `03-panel-renderer.md` | Panel + bubble text rendering, debug mode | `feat/03-panel-renderer` | iPad check |
| 04 | `04-book-reader.md` | Book, spreads, page flip, preloading | `feat/04-book-reader` | Page-flip go/no-go, iPad check |
| 05 | `05-app-shell.md` | Routes, profile, welcome, bookshelf, reader screen | `feat/05-app-shell` | Click-through |
| 06 | `06-quiz-results.md` | Quiz and results | `feat/06-quiz-results` | Click-through |
| 07 | `07-real-story.md` (×2) | Real story content, one run per story | `content/<story-id>` | Art + text draft |
| 08 | `08-demo-hardening.md` | Error handling, loading, a11y, demo checklist | `chore/08-demo-hardening` | Pick fixes, final walk-through |

Prompt 07 can run as soon as 01–04 are merged, whenever art for a story is ready.

## Step 0: set up
1. Unzip this kit into a new, empty folder (e.g. `~/code/storybook-mvp`) and `cd` into it.
2. Run `claude`, then paste: `Read prompts/00-setup.md and follow it.`
3. Give it the repo name when asked, approve its plan, and let it finish. It creates the private GitHub repo and pushes.
4. Do the Amplify console steps below, then tell Claude Code (or mark M14 `Done` in a later PR).

## The routine for every later prompt
1. `git checkout main && git pull`
2. Start a fresh Claude Code session (`claude`, or `/clear` in an open one). A fresh session per prompt keeps it focused.
3. Paste the one-liner at the top of the prompt file, e.g. `Read prompts/01-domain.md and follow it.`
4. **Review the plan.** Check that it is split into small sub-tasks and touches only the files you expect.
   Reply "approved" or ask for changes.
5. Let it work. It commits after each green sub-task and stops when it needs you (decisions, iPad checks).
6. **Review the PR on GitHub:** CI is green, read the diff, open the Amplify preview URL and click through.
7. Squash-merge, delete the branch, and move to the next prompt.

When Claude Code asks for permission to run commands, allow `npm`, `git` and `gh`. Avoid running it with all
permission checks turned off.

## Amplify console steps (once, after prompt 00)
1. AWS console → **AWS Amplify** → **Create new app** → **GitHub**. Authorize Amplify's GitHub app for the new repo.
2. Pick the repo and the `main` branch. Amplify detects `amplify.yml`. **Save and deploy.**
3. **Hosting → Rewrites and redirects** → add a rule so app routes survive a refresh:
   - Source: `</^[^.]+$|\.(?!(css|gif|ico|jpg|js|png|txt|svg|woff|woff2|ttf|map|json|webp)$)([^.]+$)/>`
   - Target: `/index.html`
   - Type: `200 (Rewrite)`
4. **Hosting → Access control** → set a username and password for `main`.
5. **Hosting → Previews** → enable pull request previews for `main`, so every PR gets its own URL.
6. Open the `amplifyapp.com` URL, log in with the password, and check that you see the placeholder page.

## After the MVP
Use `prompts/change-template.md` for every fix or change. Same routine: fresh session, plan, approve, PR, review, merge.
