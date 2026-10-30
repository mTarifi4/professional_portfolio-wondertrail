# Prompt 04: Book reader (M9), with the page-flip decision

> Paste into Claude Code: `Read prompts/04-book-reader.md and follow it.`

## Context
Read `CLAUDE.md`, then `docs/DESIGN.md` sections 5 (row M9), 6 (book geometry, page flip, loading) and 10, and
`docs/PROGRESS.md`. Prompts 01–03 must be merged.

## Goal
`<Book story onFinish />`: the cover, then two-page spreads of stacked panels, with a page-flip animation, keyboard,
swipe and click navigation, and image preloading. Built in a dev playground; prompt 05 wires it into the app.

## Phase 1: page-flip spike (stop for a decision)
1. On the feature branch, install `react-pageflip` and build the smallest possible demo in
   `src/ui/dev/BookPlayground.tsx` (`?playground=book`, dev only) using the placeholder story's pages, rendered with
   `PanelView`.
2. Check: works with React 18.3 in StrictMode, no console errors, flips by click and keyboard, text stays aligned
   during and after a flip, acceptable on iPad Safari (ask me to test on the iPad via `npm run dev -- --host`).
3. **Stop and report** pros/cons and your recommendation: keep `react-pageflip`, or uninstall it and build the
   CSS 3D `rotateY` fallback. **Wait for my decision.** Record it in the PROGRESS.md decisions log.

## Phase 2: build (one commit per sub-task)
1. **`PageView.tsx`:** one page = two `PanelView`s stacked, 1:2 aspect ratio, no gap. Blank page variant for odd page counts.
2. **Spread layout:** a pure function `toSpreads(pages)` → `[left, right | blank][]`, unit-tested for odd and even counts.
3. **`Book.tsx`:** cover alone first, opening animates into spread 1; flip with the chosen approach; spread sized to
   `min(viewport height, viewport width)` minus margins (DESIGN.md section 6), with previous/next controls in the
   side margins; arrow keys and swipe; a "Finish" button on the last spread calls `onFinish`. Previous/next are real
   `<button>`s with labels.
4. **`usePreloadImages.ts`:** preloads the 4 panel images of the next spread; the cover shows a loading state until loaded.
5. **Playground:** `?playground=book` shows `Book` for either placeholder story (a selector) personalized with
   `WORST_CASE_NAME` when `?debug=1` is set, otherwise with a sample name.
6. Tests: `toSpreads`; `Book` renders the cover first, advances on the next button and arrow key, and shows
   "Finish" only on the last spread (mock or bypass the animation in tests if needed).

## Out of scope
Routes, `ReaderScreen` wiring, profile (prompt 05).

## Acceptance criteria
- The phase 1 decision was approved by me and is logged.
- Whole placeholder book is readable start to finish on desktop Chrome and iPad Safari, no blank flashes on flip.
- Bubble text stays aligned on every spread and after resizing the window.

## Git
Branch `feat/04-book-reader`. PR title: `feat: book reader with page flip (M9)`. Update PROGRESS.md.
If `react-pageflip` was dropped, make sure it is not in `package.json`, and update DESIGN.md sections 6 and 7.

## Finish
Follow the CLAUDE.md workflow, with the extra phase 1 stop above.
