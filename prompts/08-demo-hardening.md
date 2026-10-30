# Prompt 08: Demo hardening

> Paste into Claude Code: `Read prompts/08-demo-hardening.md and follow it.`

## Context
Read `CLAUDE.md`, all of `docs/DESIGN.md`, and `docs/PROGRESS.md`. Run this after both real stories are merged
(or with placeholders, if art is late).

## Goal
Make the demo hard to break when an investor opens the link cold, on their own device and Wi-Fi.

## Sub-tasks (divide and conquer: one commit each)
1. **Audit first, then stop:** run the app and review the code against DESIGN.md. Produce a short list of gaps
   (behaviour, edge cases, a11y, performance, copy) ranked by demo impact. **Wait for me to pick which to fix.**
   Always include checks for the items below.
2. **Error boundary:** a friendly full-screen "Oops, let's start again" with a button back to `/`, so no white screen.
3. **Loading:** nothing on screen jumps or shows broken images while loading; covers and first spread feel instant on a
   throttled "Fast 4G" connection in dev tools. Report the total image weight per story; if any image is over
   300 KB, suggest a lower WebP quality for `npm run assets`.
4. **Keyboard and a11y pass:** full flow possible with Tab/Enter/arrow keys; visible focus styles; images have alt;
   page titles change per screen (e.g. "The Moon Garden · StoryBook").
5. **Meta:** favicon, `<title>`, theme colour, and `noindex` (the demo should not appear in search engines).
6. **Production check:** `npm run build && npm run preview`; confirm the dev playgrounds are absent and there are
   no console errors or warnings on any screen.
7. **Docs:** `README.md` gets "Run locally", "Add a story" (points to prompt 07) and "Deploy" sections.
   Add `docs/DEMO-CHECKLIST.md`: browsers/devices to test (Chrome desktop, Safari macOS, iPad Safari landscape,
   a phone to see the gate), the password flow, a full click-through script, and what to do if something breaks live.

## Out of scope
New features from the DESIGN.md "Does not" list.

## Acceptance criteria
- The fixes I picked in step 1 are done; the rest are listed in PROGRESS.md as follow-ups.
- `docs/DEMO-CHECKLIST.md` exists and I have walked through it on the Amplify URL.

## Git
Branch `chore/08-demo-hardening`. PR title: `chore: demo hardening`. Update PROGRESS.md.

## Finish
Follow the CLAUDE.md workflow, with the extra stop after the audit.
