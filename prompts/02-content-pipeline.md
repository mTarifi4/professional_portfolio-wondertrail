# Prompt 02: Content pipeline (M13 asset scripts, M4 content loader, M12 content tests, placeholder stories)

> Paste into Claude Code: `Read prompts/02-content-pipeline.md and follow it.`

## Context
Read `CLAUDE.md`, then `docs/DESIGN.md` sections 1, 4, 5 (rows M4, M12, M13) and 8, and `docs/PROGRESS.md`.
Prompt 01 must be merged (M1, M2 exist in `src/domain/`).

## Goal
Get story data flowing: scripts that produce WebP images, two placeholder stories so UI work can start before
real art exists, a loader that validates stories at import, and tests that enforce every content rule.

## Sub-tasks (divide and conquer: one commit each)
1. **M13 `scripts/make-placeholders.ts`** (`npm run placeholders`): with `sharp`, generates grey WebP placeholder
   art into `public/stories/<id>/` for the two placeholder stories below. Each panel is 1024 × 1024 with a large
   label ("placeholder-young · p1 top") and one or two white rounded-rectangle "bubbles" drawn at fixed percent
   positions defined in one place in the script, so the JSON can reuse the same numbers. The cover is 1024 × 2048
   with the story title. The script is deterministic and safe to re-run.
2. **M13 `scripts/to-webp.ts`** (`npm run assets -- <story-id>`): converts `art/<story-id>/*.png` to WebP
   (quality about 82) in `public/stories/<story-id>/`. Fails with a clear message if a `p*-top`/`p*-bottom` panel
   is not 1024 × 1024 or `cover` is not 1024 × 2048. Prints each output file and its size.
3. **Placeholder stories** `src/content/placeholder-young.json` (ages 6–8) and `src/content/placeholder-older.json`
   (ages 9–12): 3 pages each, bubbles matching the placeholder art, short sample text using `{{name}}` in some
   bubbles, and 3 quiz questions covering different skills. Run `npm run placeholders` and commit the images.
4. **M4 `src/content/index.ts`:** loads every `src/content/*.json` with `import.meta.glob` (eager), parses each with
   `StorySchema`, and throws an error naming the file and the zod issue if one is invalid. Exports `stories`
   (sorted by `ageRange.min`) and `getStory(id)`. Test: both placeholders load; `getStory('nope')` is `undefined`.
5. **M12 `tests/content.test.ts`:** implement all 8 rules from DESIGN.md section 8 against the real files
   (rule 3 checks files on disk under `public/`; rule 6 uses `personalize` with `WORST_CASE_NAME`). Each failure
   message names the story, page and bubble id so a content author can fix it without reading code.
   Prove each rule works with a small in-test bad fixture, then run it on the real stories.

## Out of scope
Any UI. Real story content (prompt 07).

## Acceptance criteria
- `npm run placeholders` and `npm run assets -- <id>` work; a wrong-sized PNG makes `assets` fail clearly.
- `npm test` runs the content tests and they pass on both placeholder stories.
- Breaking a placeholder JSON (e.g. box `x: 90, width: 20`) makes `npm test` fail with a message naming the bubble.

## Git
Branch `feat/02-content-pipeline`. PR title: `feat: content pipeline and placeholder stories (M4, M12, M13)`.
Update PROGRESS.md.

## Finish
Follow the CLAUDE.md workflow: plan → my approval → sub-tasks → full checks → PROGRESS.md → PR → report.
