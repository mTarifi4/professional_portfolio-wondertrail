# Prompt 05: App shell and screens (M3 UI, M5, M6, M7, Reader wiring)

> Paste into Claude Code: `Read prompts/05-app-shell.md and follow it.`

## Context
Read `CLAUDE.md`, then `docs/DESIGN.md` sections 1, 3 (user flow), 5 (rows M3, M5, M6, M7, M9) and 7 (state), and
`docs/PROGRESS.md`. Prompts 01–04 must be merged.

## Goal
The real app flow from welcome to the end of a book: profile storage, routes with a guard, the phone/portrait
gate, the welcome and bookshelf screens, and the reader screen around `<Book>`.

## Sub-tasks (divide and conquer: one commit each)
1. **M3 UI `ProfileProvider.tsx` + `useProfile()`:** context holding `ChildProfile | null`; `setProfile` and `clear`
   write to and remove from `sessionStorage` key `storybook.profile`; on start, read and validate it with
   `ChildProfileSchema`, ignoring corrupt data. Tests: round trip, corrupt value ignored, `clear` works.
2. **M5 routes in `App.tsx`:** `BrowserRouter` with the 5 routes from DESIGN.md section 3, an unknown route
   redirecting to `/`, and `RequireProfile` wrapping every route except `/`. Keep the dev playgrounds working
   (only in dev). Use temporary placeholder components for `/quiz` and `/results` (prompt 06 replaces them).
   Tests: no profile → redirected to `/`; with a profile → `/shelf` renders.
3. **M5 `ScreenSizeGate.tsx`:** wraps the app. If the shortest viewport side is under 600 px, show "StoryBook works
   best on a tablet or computer". Otherwise, if the viewport is portrait, show "Please turn your tablet sideways".
   Updates live on resize/orientation change. Test the decision as a pure function.
4. **M6 `WelcomeScreen.tsx`:** big friendly title, name input (`maxLength` 12), age as 7 large buttons (6–12) or a
   select, a "Start" button. Uses `validateName`/`validateAge`, shows their errors inline, then `setProfile` and
   navigates to `/shelf`. If a profile exists, prefill it. Tests: invalid name shows error; valid input navigates.
5. **M7 `BookshelfScreen.tsx` + `BookCover.tsx`:** "Hi {name}!", both covers from `stories`, the one whose
   `ageRange` contains the child's age highlighted with a "Just right for you" badge (the other still clickable).
   Each cover is a button that navigates to `/read/:id`. A small "Not you? Start over" link clears the profile.
   Tests: correct book highlighted for age 7 and age 10.
6. **M9 `ReaderScreen.tsx`:** reads `:storyId`, `getStory`, unknown id → `/shelf`; personalizes with the profile
   (or `WORST_CASE_NAME` when `useDebug()` is on), memoised; renders `<Book>`; `onFinish` → `/quiz/:storyId`;
   a small "Back to shelf" control. Test: unknown id redirects.
7. **Visual pass:** consistent look across Welcome, Bookshelf and Reader using `theme.css` tokens: warm, playful,
   large touch targets (at least 48 px), readable for ages 6–12. No new dependencies.

## Out of scope
Quiz and results content (prompt 06). Real stories.

## Acceptance criteria
- Full flow works in `npm run dev`: welcome → shelf → read the placeholder book → lands on the quiz placeholder.
- Refreshing on any route keeps the profile; deep-linking to `/shelf` without a profile goes to `/`.
- Phone-size and portrait windows show the right message (check with browser dev tools device mode).

## Git
Branch `feat/05-app-shell`. PR title: `feat: app shell, welcome, bookshelf, reader (M3, M5, M6, M7)`. Update PROGRESS.md.

## Finish
Follow the CLAUDE.md workflow. In the report, list what you checked by hand in the browser.
