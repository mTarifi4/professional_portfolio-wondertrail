# Prompt 00: Project setup (M14)

> Paste into Claude Code, in the starter-kit folder:
> `Read prompts/00-setup.md and follow it.`

## Context
This folder already contains `CLAUDE.md`, `START-HERE.md`, `docs/` and `prompts/` from the starter kit. Do not
modify or delete them, except `docs/PROGRESS.md` (step 9). Read `CLAUDE.md` and `docs/DESIGN.md` sections 7 and 9 first.

## Goal
Turn this folder into a working Vite + React + TypeScript project, with lint, tests, CI and the Amplify build
config, and push it to a new private GitHub repo. The app itself only shows a placeholder page for now.

This is the **only** task that commits directly to `main`.

## Before anything else, check and stop if missing
- `node -v` is 22 or newer
- `git --version` works
- `gh auth status` shows a logged-in account
- The folder is not already a git repo (`git rev-parse` fails). If it is, stop and ask me.

Then ask me for the GitHub repo name (default `storybook-mvp`) and wait for my answer, together with your plan.

## Sub-tasks (this task lands as a single initial commit)
1. **Scaffold.** Create the Vite `react-ts` template in a temporary directory and move its files here, so nothing in
   `CLAUDE.md`, `docs/` or `prompts/` is overwritten. Run the scaffold so it cannot hang on interactive questions
   or auto-start a dev server. Pin `react`, `react-dom` to `^18.3` and the matching `@types/*`.
2. **Dependencies** (and nothing else):
   - runtime: `react-router`, `zod`, `@fontsource/comic-neue`
   - dev: `vitest`, `jsdom`, `@testing-library/react`, `@testing-library/jest-dom`, `@testing-library/user-event`,
     `prettier`, `eslint-config-prettier`, `tsx`, `sharp`, plus the ESLint packages the Vite template already uses.
   - Do **not** install `react-pageflip` yet; prompt 04 decides on it.
3. **TypeScript:** `strict` and `noUncheckedIndexedAccess` on for app and node configs. Include `scripts/` and
   `tests/` in a tsconfig, so `npm run typecheck` covers them.
4. **Scripts in package.json:** `dev`, `build`, `preview`, `lint`, `typecheck` (no emit, all tsconfig projects),
   `test` (`vitest run`), `test:watch`, `format`. Do not add `assets` or `placeholders` yet (prompt 02).
5. **Testing setup:** Vitest with jsdom, a setup file that loads `@testing-library/jest-dom/vitest`.
   ESLint flat config extended with `eslint-config-prettier`. A `.prettierrc` (single quotes, semi, width 100).
6. **App skeleton:**
   - Folders from DESIGN.md section 7 with `.gitkeep` where empty.
   - `src/ui/theme.css`: CSS variables for a small palette, spacing scale, and `font-family: 'Comic Neue'`
     (import `@fontsource/comic-neue/400.css` and `700.css` in `main.tsx`).
   - Move `App.tsx` to `src/ui/App.tsx`. Replace the Vite demo with a centred "StoryBook MVP" heading. Delete the demo assets.
   - `src/ui/App.test.tsx`: renders the heading.
7. **Repo files:**
   - `.gitignore`: add `art/`, `.env*`, `coverage/`.
   - `.github/workflows/ci.yml`: on `pull_request` and on `push` to `main`; Node 22; `npm ci`, `npm run lint`,
     `npm run typecheck`, `npm test`, `npm run build`.
   - `.github/pull_request_template.md`: sections "Modules", "What changed", "How to verify by hand",
     "Deviations from DESIGN.md", and a checklist (lint/typecheck/test/build pass, PROGRESS.md updated, DESIGN.md updated if needed).
   - `amplify.yml`: frontend build with `npm ci` in preBuild, `npm test` and `npm run build` in build,
     artifacts from `dist`, cache `node_modules`.
   - `README.md`: one paragraph on what the app is, the commands table from CLAUDE.md, and a link to `docs/DESIGN.md`.
8. **Verify:** `npm run lint && npm run typecheck && npm test && npm run build` all pass. Run `npm run dev` briefly and confirm the page loads.
9. **Progress:** set M14 to `In progress` in `docs/PROGRESS.md` with the note "repo, CI and amplify.yml done; Amplify console steps pending".
10. **Git and GitHub:**
    - `git init -b main`, commit everything as `chore: scaffold project`.
    - `gh repo create <name> --private --source=. --remote=origin --push`.
    - Confirm the CI workflow run starts on GitHub (`gh run list`).

## Out of scope
Any app features, story schema, routing. The Amplify console setup (I do it by hand, see START-HERE.md).

## Acceptance criteria
- The private repo exists on GitHub, `main` holds one commit, and CI passes on it.
- `npm run dev` shows the placeholder page in Comic Neue.
- `CLAUDE.md`, `START-HERE.md`, `docs/DESIGN.md` and `prompts/` are not modified by this setup run.

## Finish
Report the repo URL, the CI run result, and remind me to do the Amplify console steps in START-HERE.md.
