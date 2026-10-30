# Prompt 01: Domain layer (M1 story schema, M2 personalization, M3 profile rules)

> Paste into Claude Code: `Read prompts/01-domain.md and follow it.`

## Context
Read `CLAUDE.md`, then `docs/DESIGN.md` sections 1 (fixed assumptions), 4 (data model), 5 (rows M1–M3) and
8 (validation rules), and `docs/PROGRESS.md`.

## Goal
The pure TypeScript core in `src/domain/`: the story schema every other module builds on, the personalization
function, and the name/age rules. No React, no browser APIs, fully unit-tested.

## Sub-tasks (divide and conquer: one commit each, tests first)
1. **M1 `story.ts`:** `StorySchema` in zod, matching DESIGN.md section 4 exactly, with types exported via `z.infer`.
   Encode these rules in the schema (with clear error messages):
   - non-empty ids and strings; at least 1 page; `panels` is a tuple of exactly 2
   - box values within 0–100, `x + width ≤ 100`, `y + height ≤ 100`
   - `maxChars` positive integer; `ageRange.min ≤ ageRange.max`; `skills` non-empty
   - quiz has exactly 3 questions; 2–4 options; `correctIndex` points at an existing option
   - image `src` starts with `/stories/`
   Tests: a valid fixture (in `src/domain/fixtures/validStory.ts`) passes; one failing test per rule.
   Rules that need the file system or other stories (unique ids across stories, files exist, maxChars after
   personalization) belong to M12 in prompt 02. Do not add them here.
2. **M2 `personalize.ts`:** `personalize(story, child): Story`. Pure, returns a new object, never mutates the
   input. Replaces every `{{name}}` in bubble `text`, quiz `prompt`, `options` and `explanation`. Exports
   `NAME_TOKEN = '{{name}}'` and `WORST_CASE_NAME = 'WWWWWWWWWWWW'`.
   Tests: all four fields replaced, multiple tokens in one string, input unchanged (deep-freeze the fixture), no-token text untouched.
3. **M3 `profile.ts`:** `ChildProfileSchema`; `validateName(raw: string)` and `validateAge(raw: unknown)`, both
   returning `{ ok: true, value } | { ok: false, error }`.
   - Name: trim, collapse inner spaces, allow Unicode letters plus space, hyphen and apostrophe, 1–12 characters,
     capitalise the first letter. Errors are short, friendly and child-readable ("Please type your name").
   - Age: integer 6–12.
   Tests: valid names incl. `Zoë`, `Mary-Jane`, `O'Neil`; empty, too long, digits, emoji rejected; age bounds.

## Out of scope
Any UI, storage, the content loader, content tests.

## Acceptance criteria
- `src/domain/` imports only `zod` and each other. No React, no `window`/`sessionStorage`.
- Every rule above has a test; `npm test` is green.
- Exports match the M1–M3 contracts in DESIGN.md section 5.

## Git
Branch `feat/01-domain` from up-to-date `main`. PR title: `feat: domain layer (M1, M2, M3 rules)`.
Set M1, M2 and M3 (domain part) to `In review` in PROGRESS.md.

## Finish
Follow the CLAUDE.md workflow: plan → my approval → sub-tasks → full checks → PROGRESS.md → PR → report.
