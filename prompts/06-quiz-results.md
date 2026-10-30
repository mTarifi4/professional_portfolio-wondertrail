# Prompt 06: Quiz and results (M10)

> Paste into Claude Code: `Read prompts/06-quiz-results.md and follow it.`

## Context
Read `CLAUDE.md`, then `docs/DESIGN.md` sections 1, 3 and 5 (row M10), and `docs/PROGRESS.md`.
Prompts 01–05 must be merged.

## Goal
Replace the `/quiz` and `/results` placeholders with the real quiz: 3 questions, one at a time, one attempt each,
feedback with an explanation, then a results screen.

## Sub-tasks (divide and conquer: one commit each)
1. **Scoring logic as pure functions** in `src/domain/quiz.ts`: `isCorrect(question, answerIndex)`,
   `scoreQuiz(quiz, answers): QuizResult`, and `skillsPracticed(quiz): Skill[]` (unique, in question order).
   Plus a `SKILL_LABELS` map for display: literacy → "Reading", vocabulary → "New words",
   sel → "Feelings & friends", stem → "Science & maths". Unit tests for each.
2. **`QuestionCard.tsx`:** prompt, options as large buttons. After a tap, all options lock; the chosen one is marked
   correct or incorrect, the correct one is always revealed, and the explanation appears with a "Next" button.
   Feedback is not colour-only (add an icon or word). Keyboard accessible. Tests: locking, correct/incorrect states.
3. **`QuizScreen.tsx`:** `/quiz/:storyId`; unknown id → `/shelf`; personalizes the quiz like the reader does; shows
   "Question 1 of 3" progress; after the last question navigates to `/results/:storyId` with `QuizResult` in
   router state. Tests: three answers → navigates with the right score.
4. **`ResultsScreen.tsx`:** no router state (e.g. after refresh) → redirect to `/quiz/:storyId`. Shows
   "{name}, you got 2 of 3!" with an encouraging line that varies by score, the skills practiced as badges, and
   two buttons: "Read the other book" (the other story's `/read/:id`) and "Start over" (clear profile → `/`).
   Tests: score shown; other-book link points at the other story.

## Out of scope
Saving results, retries, timers, sounds.

## Acceptance criteria
- Full loop in `npm run dev`: welcome → shelf → book → quiz → results → other book → quiz → results → start over.
- `scoreQuiz` and `skillsPracticed` are pure and tested; the screens only render.

## Git
Branch `feat/06-quiz-results`. PR title: `feat: quiz and results (M10)`. Update PROGRESS.md.
If `src/domain/quiz.ts` is a new contract, add it to the M10 row in DESIGN.md section 5.

## Finish
Follow the CLAUDE.md workflow.
