# Progress

Update this file in every PR: set the status, link the PR, add notes on anything that deviates from DESIGN.md.

Status values: `Not started` · `In progress` · `In review` · `Done`

| Module | Name | Prompt | Status | PR | Notes |
| --- | --- | --- | --- | --- | --- |
| M14 | Deployment | 00-setup | In progress | | repo, CI and amplify.yml done; Amplify console steps pending |
| M1 | Story schema | 01-domain | In review | #1 | Story id must be a URL slug; objects are strict (unknown keys rejected) |
| M2 | Personalization | 01-domain | In review | #1 | |
| M3 | Profile (domain part) | 01-domain | In review | #1 | Names also accept the curly apostrophe (’) that tablet keyboards type |
| M13 | Asset script + placeholders | 02-content-pipeline | In review | #2 | Placeholder art draws bubbles from the story JSON's own boxes, so the two cannot drift |
| M4 | Content loader | 02-content-pipeline | In review | #2 | Also exports `parseStoryFile` (used by its test) |
| M12 | Content tests | 02-content-pipeline | In review | #2 | Rules live in `tests/contentRules.ts`; rule 8 also flags stray braces like `{{name}` |
| M8 | Panel renderer | 03-panel-renderer | In review | #3 | Font 5.5→2.5cqw in 0.25 steps; checked in desktop Chrome only (iPad check skipped, PC-first demo) |
| M11 | Debug mode | 03-panel-renderer | In review | #3 | |
| M9 | Book reader | 04-book-reader | In review | #4, #5 | Own CSS 3D flip; `ReaderScreen` added in #5 |
| M3 | Profile (UI part) | 05-app-shell | In review | #5 | Also `useRequiredProfile()` for screens behind the guard |
| M5 | App shell | 05-app-shell | In review | #5 | Routes live in `AppRoutes.tsx` so tests can use a memory router |
| M6 | Welcome screen | 05-app-shell | In review | #5 | Age is 7 large radio tiles |
| M7 | Bookshelf | 05-app-shell | In review | #5 | |
| M10 | Quiz and results | 06-quiz-results | In review | #6 | A wrong answer's verdict names the right one, so it is not conveyed by colour alone |
| M15 | Story content: ages 6–8 | 09-wondertrail | In review | #8 | Cookie Scout, art from Storybook-Studio; `cover` bubbles over printed dialogue |
| M15 | Story content: ages 9–12 | 09-wondertrail | In review | #8 | Cookie Scout and the Quantum Maze, art from Storybook-Studio; `inside` bubbles |
| — | Demo hardening | 08-demo-hardening | In review | #7 | Run with placeholder stories; see follow-ups below |
| — | Match Storybook-Studio (WonderTrail) | 09-wondertrail | In review | #8 | Full-page art model, bubble modes, WonderTrail look, hero picker; changes M1, M3, M6–M10, M13 |

## Follow-ups

Open items from the prompt 08 audit and the build, in priority order.

| Item | Why it is open |
| --- | --- |
| Eyeball every bubble of both real stories with `?debug=1` | Coordinates come from Studio and fit the 12-letter name by measurement; a human check of alignment is still due |
| Amplify console steps (M14) | Manual by design: app, SPA rewrite, password, PR previews (START-HERE.md) |
| Check on a real iPad in landscape | Skipped for the PC-first demo; swipe and the 3D turn are untested on a device |
| Move focus to the new screen's heading on route change | Helps screen-reader users; low impact for the PC demo |

## Decisions log

| Date | Decision | Why |
| --- | --- | --- |
| 2026-10-30 | React 18.3.1 with react-router 7.18 | react-router 8 needs React ≥ 19.2.7; React stays pinned until prompt 04's page-flip spike |
| 2026-10-30 | TypeScript 6.0, not 7.0 | typescript-eslint 8 supports TypeScript < 6.1 only |
| 2026-10-30 | ESLint set up by hand; Vite template's oxlint removed | create-vite 9 ships oxlint, but DESIGN.md specifies ESLint + Prettier |
| 2026-10-30 | `@testing-library/dom` added as a dev dependency | Required peer of `@testing-library/react` 16 |
| 2026-11-19 | iPad checks skipped for prompts 03–04; demo targets desktop PC first | Owner's call; tablet layout rules stay in DESIGN.md but are untested on a device |
| 2026-11-19 | Page flip: own CSS 3D `rotateY` turn; `react-pageflip` not installed | Last release 2022, depends on unpinned `page-flip@latest`; own flip has no dependency, full control of sizing, keys and a11y, and does not block a React 19 upgrade. Decided without the iPad spike (PC-first demo) |
| 2026-11-19 | Match Storybook-Studio: brand WonderTrail, its paper-and-violet look, its two stories and art | Owner's choice (full match). Kept our 3D page turn, URL routes, content rules and inline form errors |
| 2026-11-19 | A page is one full image with bubbles; bubble `mode` is `inside`, `cover` or `caption` | All real art is full 3:4 pages with panels drawn in; Cookie Scout has dialogue printed in the art, so it needs `cover` patches |
| 2026-11-19 | `@fontsource/nunito` added | Owner-approved; matches Studio, self-hosted (no Google Fonts call) |
| 2026-11-19 | Profile gains `avatarId`; welcome has a hero picker | Owner-approved; matches Studio. Old saved profiles without it are ignored |
| 2026-11-19 | Bubble font 4cqw → 1.75cqw floor | Full-page art makes bubbles smaller relative to the page; the longest Quantum Maze line needs the lower floor with a 12-letter name |
| 2026-11-19 | Small-screen and portrait message is a 4-second warning over the app, not a block; narrow layouts stack | Owner's request: the app should open after the warning (e.g. in a narrow preview pane) |
