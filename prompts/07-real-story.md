# Prompt 07: Add a real story (M15). Run once per story.

> Before pasting: put the story's PNGs in `art/<story-id>/` (`cover.png`, `p1-top.png`, `p1-bottom.png`, ...)
> and the story text in `docs/content/<story-id>.md` (format below).
> Then paste into Claude Code, filling in the two values:
> `Read prompts/07-real-story.md and follow it. Story id: <story-id>. Age range: <6-8 or 9-12>.`

## Context
Read `CLAUDE.md`, then `docs/DESIGN.md` sections 4 and 8, and `docs/PROGRESS.md`.
Prompts 01–06 should be merged (01–04 are the minimum).

## Content draft format (`docs/content/<story-id>.md`, written by me)
```
# <Title>
Skills: vocabulary, sel, stem
Cover alt: <one sentence describing the cover>

## p1-top
Alt: <one sentence describing the image>
- [x, y, width, height] Bubble text, may use {{name}}
- [x, y, width, height] Another bubble

## p1-bottom
Alt: ...
(no bubbles)

## Quiz
1. <prompt> | <option A>* | <option B> | <option C> | skill: stem | <explanation>
2. ...
3. ...
```
`*` marks the correct option. Box numbers are percentages of the panel (0–100).

## Goal
Turn my art and draft into a validated story JSON, replacing the placeholder story for the same age range.

## Sub-tasks (one commit each)
1. **Check inputs:** every page has a `-top` and `-bottom` image, there is a `cover.png`, and the draft has a section
   for every image. List anything missing or ambiguous and **stop to ask me** before going further.
2. **Images:** `npm run assets -- <story-id>`. Fix nothing in the art; if a size is wrong, stop and tell me which file.
3. **JSON:** write `src/content/<story-id>.json` from the draft. Bubble ids are `<page>-<top|bottom>-<n>`.
   Set each bubble's `maxChars` to its personalized length with `WORST_CASE_NAME` plus about 15%, rounded up, and
   tell me any bubble where that looks tight for its box size.
4. **Replace the placeholder:** delete the placeholder story JSON and its `public/stories/placeholder-*/` images
   for this age range only.
5. **Validate:** `npm test` (content rules). Then run `npm run dev`, open the book with `?debug=1`, and walk me through
   any bubble where the text hits the font floor or the outline looks misaligned with the drawn bubble. Ask me to
   eyeball it too, and apply the coordinate fixes I give you.

## Out of scope
Code changes. If the content needs one (e.g. a new token), stop and ask.

## Acceptance criteria
- Content tests pass; the placeholder for this age range is gone; the bookshelf shows the new cover and title.
- Every bubble was checked in debug mode with the 12-character name.

## Git
Branch `content/<story-id>`. PR title: `content: add <Title> (<age range>)`. Commit the draft markdown too.
Set the matching M15 row in PROGRESS.md.

## Finish
Follow the CLAUDE.md workflow.
