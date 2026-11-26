# WonderTrail MVP

A static React web app for an investor demo. A child picks a story hero, enters a name and age, picks one of two
premade comic-style storybooks, reads it with their name in the speech bubbles, then answers a 3-question quiz.
Everything runs in the browser; there is no backend. See [`docs/DESIGN.md`](docs/DESIGN.md) for the full design.

## Run locally

Needs Node.js 22 or newer.

```sh
npm ci
npm run dev
```

Open http://localhost:5173. Useful URL flags:

| URL | Shows |
| --- | --- |
| `/?debug=1` (any screen) | Bubble boxes outlined with their ids; text uses the widest 12-letter name `WWWWWWWWWWWW` |
| `/?playground=pages` | Every page of every story at an adjustable width (dev server only) |
| `/?playground=book` | The book reader for either story, outside the app flow (dev server only) |

To check the production build: `npm run build && npm run preview`, then open http://localhost:4173.

## Add a story

Stories are data: one JSON file in `src/content/` plus WebP images in `public/stories/<story-id>/`.
Follow [`prompts/07-real-story.md`](prompts/07-real-story.md), which covers the art naming, the text draft format and
the checks. In short:

1. Put a cover (`cover.png`, `.jpg` or `.svg`) and one image per page (`page-1.jpg`, `page-2.jpg`, …, all the
   same size, panels drawn in) in `art/<story-id>/`.
2. Run `npm run assets -- <story-id>` to write the WebP files and print their sizes. It stops and names any
   missing, misnamed or differently sized file.
3. Write `src/content/<story-id>.json` (see the example in DESIGN.md section 4).
4. Run `npm test`. The content tests name the story, page and bubble for any problem.
5. Check every bubble by eye with `?debug=1`.

There must be exactly one story per age range (6–8 and 9–12); remove the old story for the range you replace.
Each bubble has a `mode`: `inside` (empty drawn bubble), `cover` (hides dialogue printed in the art) or `caption`.

## Deploy

AWS Amplify Hosting builds `main` on every push using [`amplify.yml`](amplify.yml) (`npm ci`, `npm test`,
`npm run build`) and serves `dist/` behind a password. The one-time console setup (SPA rewrite rule, access
control, pull request previews) is in [`START-HERE.md`](START-HERE.md). Every pull request gets its own preview URL.

Before a demo, walk through [`docs/DEMO-CHECKLIST.md`](docs/DEMO-CHECKLIST.md) on the deployed URL.

## Commands

| Command | Does |
| --- | --- |
| `npm run dev` | Dev server (`npm run dev -- --host` to test on a tablet on the same Wi-Fi) |
| `npm run build` | Production build to `dist/` |
| `npm run preview` | Serve the production build |
| `npm run lint` | ESLint |
| `npm run typecheck` | TypeScript, no emit |
| `npm test` | Vitest, single run (includes the content rules) |
| `npm run test:watch` | Vitest, watch mode |
| `npm run format` | Prettier write |
| `npm run assets -- <story-id>` | Convert `art/<story-id>/*.png` to WebP in `public/stories/<story-id>/` |
| `npm run placeholders` | Regenerate grey placeholder art for `src/content/placeholder-*.json` |
