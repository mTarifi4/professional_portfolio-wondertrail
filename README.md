# StoryBook MVP

A static React web app for an investor demo. A child enters a name and age, picks one of two premade
comic-style storybooks, reads it with their name in the speech bubbles, then answers a 3-question quiz.
Everything runs in the browser; there is no backend. See [`docs/DESIGN.md`](docs/DESIGN.md) for the full design.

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
| `npm run format` | Prettier write |
| `npm run assets -- <story-id>` | Convert `art/<story-id>/*.png` to WebP in `public/stories/<story-id>/` (added in prompt 02) |
| `npm run placeholders` | Generate grey placeholder art for placeholder stories (added in prompt 02) |
