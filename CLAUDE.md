# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

# WonderTrail MVP: instructions for Claude Code

## What this project is
A static React web app for an investor demo. A child enters a name and age, picks one of two
premade comic-style storybooks, reads it with their name in the speech bubbles, then answers a
3-question quiz.

- **Source of truth:** `docs/DESIGN.md`. Read the sections a task names before planning.
- **Module status:** `docs/PROGRESS.md`. Update it in every PR.
- **Task prompts:** `prompts/`. Each one builds a set of modules from DESIGN.md (M1–M15).
- **Human runbook:** `START-HERE.md`. Build order and the manual AWS Amplify console steps (never automate those).

## Hard constraints
- No backend, database, auth, analytics, or AI/LLM calls at runtime.
- No new dependencies beyond the "Tech stack" table in DESIGN.md. If you think one is needed, ask first.
- Story content is data in `src/content/*.json`. Never hard-code story text in components.
- Targets: desktop and tablet in landscape. Phones and portrait get a message screen.
- `art/` (source PNGs) is git-ignored. Only the WebP output in `public/stories/` is committed.

## Commands
| Command | Does |
| --- | --- |
| `npm run dev` | Dev server (`npm run dev -- --host` to test on an iPad on the same Wi-Fi) |
| `npm run build` | Production build to `dist/` |
| `npm run preview` | Serve the production build |
| `npm run lint` | ESLint |
| `npm run typecheck` | TypeScript, no emit |
| `npm test` | Vitest, single run |
| `npm run test:watch` | Vitest, watch mode |
| `npx vitest run <file>` | One test file; add `-t "<test name>"` for a single test |
| `npm run format` | Prettier write |
| `npm run assets -- <story-id>` | Convert `art/<story-id>/*.png` to WebP in `public/stories/<story-id>/` |
| `npm run placeholders` | Generate grey placeholder art for `src/content/placeholder-*.json` stories |

Only some of these exist until their prompt has run. Never call a script that does not exist yet.

## Architecture rules
- `src/domain/` is pure TypeScript. No React and no browser APIs (`window`, `sessionStorage`, DOM).
- Types are inferred from the zod schema in `src/domain/story.ts` (`z.infer`). Never hand-write duplicate types.
- Only `personalize()` touches `{{name}}`. Components always receive final, personalized text.
- Bubble positions are percentages (0–100) of the page image. Use them directly as CSS `%`. Never convert to pixels in JS.
- Each module's files and public contract are listed in DESIGN.md "Modules and contracts". If a contract
  must change, update DESIGN.md in the same PR and call it out in the PR description.
- Keep it MVP-simple: no global state library, no plugin systems, no abstractions for features that are out of scope.

## Runtime map
- Routes: `/` → `/shelf` → `/read/:storyId` → `/quiz/:storyId` → `/results/:storyId`. Every route except `/`
  redirects to `/` when there is no profile (`RequireProfile`).
- Data path: `src/content/*.json` → parsed with `StorySchema` in `src/content/index.ts` → `personalize()` in the
  screen → components.
- State: the profile is a React context backed by `sessionStorage` key `storybook.profile`. The quiz passes its
  `QuizResult` to results via router state. Nothing else is persisted.
- URL flags: `?debug=1` outlines bubble boxes and uses `WORST_CASE_NAME`. `?playground=pages|book` renders M8/M9
  outside the app flow, in dev builds only; it must never ship in production.
- The page flip is our own CSS 3D turn (prompt 04 decision); `react-pageflip` is not used. React is on 18.3.

## Code conventions
- TypeScript `strict` and `noUncheckedIndexedAccess`. No `any`. No non-null `!` outside tests.
- Function components, named exports, one component per file, `PascalCase.tsx`. Hooks are `useX.ts`.
- Styling: CSS Modules (`Component.module.css`). Shared tokens (colours, spacing, font) live in `src/ui/theme.css`.
- Tests: Vitest + Testing Library. Unit tests sit next to the file as `*.test.ts(x)`. Content tests go in `tests/`.
- Accessibility: every image has `alt`, actions are `<button>`, the reader and quiz work with the keyboard.
- Comments explain *why*, not *what*.

## Workflow: divide and conquer (every task)
1. **Read** CLAUDE.md, the DESIGN.md sections the prompt names, and docs/PROGRESS.md.
2. **Plan, then wait.** Split the task into small sub-tasks. Each sub-task should be independently testable
   and ideally under 150 changed lines. List the files you will touch and any open questions.
   **Wait for my approval before writing code.**
3. **Build one sub-task at a time:** write or adjust tests, implement, run `npm run lint && npm run typecheck && npm test`, then commit.
   Do not start the next sub-task until the current one is green and committed.
4. **Finish:** run the full checks (below), update docs/PROGRESS.md, push, open the PR.
5. **Report:** what was built, how I can verify it by hand, deviations from DESIGN.md, and follow-ups.

## Git rules
- Never commit to or push `main` directly. The only exception is the initial scaffold in prompt 00.
- Start every task from an up-to-date main: `git checkout main && git pull --ff-only && git checkout -b <branch>`.
- Branch names: `feat/<NN>-<slug>`, `fix/<slug>`, `chore/<slug>`, `content/<story-id>`.
- Conventional commits, one logical change each: `feat(m8): position bubbles by percent`, `test(m1): reject boxes outside panel`.
- Before every push, all of these must pass: `npm run lint && npm run typecheck && npm test && npm run build`.
- Open the PR with `gh pr create`, filling in `.github/pull_request_template.md`. **Do not merge.** I review and merge.
- Never force-push shared branches, rewrite published history, or commit secrets, `.env*` files, or `art/`.
- If the working tree is dirty, main has diverged, or `gh` is not authenticated, stop and tell me.

## Definition of done
- The prompt's acceptance criteria are met.
- lint, typecheck, tests and build pass locally, and CI is green on the PR.
- New logic has unit tests. New screens and components have at least a render test.
- docs/PROGRESS.md is updated. DESIGN.md is updated if a decision changed.
- For UI changes, you ran `npm run dev` and describe what you checked.

## When unsure
Ask, don't guess, on: contract changes, new dependencies, deleting files you did not create in this task,
and anything that changes what the child or investor sees beyond DESIGN.md.
