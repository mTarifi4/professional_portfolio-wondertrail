# Prompt 07: Add a real story (M15). Run once per story.

> Before pasting: put the story's art in `art/<story-id>/` (`cover.png|jpg|svg`, `page-1.png|jpg`, `page-2…`)
> and the story text in `docs/content/<story-id>.md` (format below).
> Then paste into Claude Code, filling in the two values:
> `Read prompts/07-real-story.md and follow it. Story id: <story-id>. Age range: <6-8 or 9-12>.`

## Context
Read `CLAUDE.md`, then `docs/DESIGN.md` sections 4 and 8, and `docs/PROGRESS.md`.
Prompts 01–06 should be merged (01–04 are the minimum).

## Content draft format (`docs/content/<story-id>.md`, written by me)
```
# <Title>
Description: <one sentence for the bookshelf>
Skills: vocabulary, sel, stem
Cover alt: <one sentence describing the cover>

## page-1
Alt: <one sentence describing the whole page>
- inside [x, y, width, height] Text for an empty bubble drawn in the art, may use {{name}}
- cover [x, y, width, height] Text that replaces dialogue printed in the art
- caption [x, y, width, height] Narration in a caption box

## page-2
Alt: ...
(no bubbles)

## Quiz
1. <prompt> | <option A>* | <option B> | <option C> | skill: stem | <explanation>
2. ...
3. ...
```
`*` marks the correct option. Box numbers are percentages of the page image (0–100). Each page is one image
with its panels drawn in; every page of a story must be the same size.

## Goal
Turn my art and draft into a validated story JSON, replacing the current story for the same age range.

## Sub-tasks (one commit each)
1. **Check inputs:** there is a cover, the pages run `page-1` … `page-N` with no gaps, and the draft has a section
   for every page. List anything missing or ambiguous and **stop to ask me** before going further.
2. **Images:** `npm run assets -- <story-id>`. Fix nothing in the art; if the script reports a problem (for example
   pages of different sizes), stop and tell me which file. Use the printed pixel sizes in the JSON.
3. **JSON:** write `src/content/<story-id>.json` from the draft. Page ids are `p<n>`; bubble ids are
   `<story-short-name>-p<n>-b<k>`; each bubble's `mode` comes from the draft line.
   Set each bubble's `maxChars` to its personalized length with `WORST_CASE_NAME` plus about 15%, rounded up, and
   tell me any bubble where that looks tight for its box size.
4. **Replace the old story:** delete the current story JSON for this age range and its `public/stories/<id>/`
   images, and nothing else.
5. **Validate:** `npm test` (content rules). Then run `npm run dev`, open the book with `?debug=1`, and walk me through
   any bubble where the text hits the font floor or the outline looks misaligned with the art. Ask me to
   eyeball it too, and apply the coordinate fixes I give you.

## Out of scope
Code changes. If the content needs one (e.g. a new token), stop and ask.

## Acceptance criteria
- Content tests pass; the old story for this age range is gone; the bookshelf shows the new cover and title.
- Every bubble was checked in debug mode with the 12-character name.

## Git
Branch `content/<story-id>`. PR title: `content: add <Title> (<age range>)`. Commit the draft markdown too.
Set the matching M15 row in PROGRESS.md.

## Finish
Follow the CLAUDE.md workflow.
