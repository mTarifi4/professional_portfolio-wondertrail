# Prompt 03: Panel renderer (M8) and debug mode (M11)

> Paste into Claude Code: `Read prompts/03-panel-renderer.md and follow it.`

## Context
Read `CLAUDE.md`, then `docs/DESIGN.md` sections 5 (rows M8, M11) and 6 (rendering spec), and `docs/PROGRESS.md`.
Prompts 01 and 02 must be merged.

## Goal
Render one panel: the image with speech-bubble text placed by percentage, scaling with the panel and shrinking
to fit its bubble. This is the riskiest UI piece, so it is built and checked in isolation, in a dev-only playground,
before the book or app shell exist.

## Sub-tasks (divide and conquer: one commit each)
1. **M11 `useDebug.ts`:** returns `true` when the URL has `?debug=1`. Reads `window.location.search` directly
   (no router yet). Test it.
2. **Fit logic as a pure function:** e.g. `nextFontSize({ current, fits, min, step })` in `src/ui/hooks/fitText.ts`,
   fully unit-tested, so the layout-dependent hook stays thin (jsdom cannot measure layout).
3. **M8 `useFitText.ts`:** given an element ref and the text, starts from a maximum font size in `cqw`, steps down
   until `scrollHeight ≤ clientHeight` and `scrollWidth ≤ clientWidth`, and stops at a floor. Runs after
   `document.fonts.ready`, when the text changes, and when the element resizes (`ResizeObserver`).
   Pick sensible max/min/step values for 1024 × 1024 panels and put them in named constants.
4. **M8 `BubbleText.tsx`:** absolutely positioned by the box percentages (DESIGN.md section 6), text centred
   horizontally and vertically, Comic Neue, dark text, no background (the art has the white bubble).
   Words break normally; a single long word may break anywhere rather than overflow. In debug mode, show an
   outline and the bubble id. Tests: style percentages come from the box; debug outline shown only in debug mode.
5. **M8 `PanelView.tsx`:** the structure in DESIGN.md section 6 (`aspect-ratio: 1 / 1`, `container-type: inline-size`),
   image fills the panel, one `BubbleText` per bubble. Tests: renders image alt and one element per bubble.
6. **Dev playground** `src/ui/dev/PanelPlayground.tsx`, shown only when `import.meta.env.DEV` and
   `?playground=panels`: a name input (default `WORST_CASE_NAME`), a width slider (300–1000 px) for the panel
   container, and every panel of both placeholder stories, personalized with the typed name.
   Make sure the playground is not in the production bundle (check `dist/` after `npm run build`).

## Out of scope
Page layout, spreads, page flip, routing, real art.

## Acceptance criteria
- In the playground, text stays inside the placeholder bubbles at every slider width and with a 12-character name.
- `?playground=panels&debug=1` shows each bubble's outline and id.
- Checked on an iPad on the same Wi-Fi via `npm run dev -- --host`. If you cannot do this yourself, ask me to,
  and wait for my result before opening the PR.
- The playground code is absent from the production build.

## Git
Branch `feat/03-panel-renderer`. PR title: `feat: panel renderer and debug mode (M8, M11)`. Update PROGRESS.md.

## Finish
Follow the CLAUDE.md workflow. In the report, include the chosen font-size constants and how text looked on the iPad.
