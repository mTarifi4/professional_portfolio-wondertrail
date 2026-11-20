import { z } from 'zod';
import type { Quiz, QuizQuestion, Skill } from './story';

/** What the quiz hands to the results screen. Validated there because router state is untyped. */
export const QuizResultSchema = z
  .strictObject({
    answers: z.array(z.number().int().nonnegative()),
    score: z.number().int().nonnegative(),
    total: z.number().int().positive(),
  })
  .refine((result) => result.answers.length === result.total && result.score <= result.total, {
    error: 'A quiz result needs one answer per question and a score no higher than the total',
  });

export type QuizResult = z.infer<typeof QuizResultSchema>;

export const SKILL_LABELS: Record<Skill, string> = {
  literacy: 'Reading',
  vocabulary: 'New words',
  sel: 'Feelings & friends',
  stem: 'Science & numbers',
};

export function isCorrect(question: QuizQuestion, answerIndex: number): boolean {
  return question.correctIndex === answerIndex;
}

/** Scores one answer per question, in question order. */
export function scoreQuiz(quiz: Quiz, answers: readonly number[]): QuizResult {
  if (answers.length !== quiz.questions.length) {
    throw new Error(`Expected ${quiz.questions.length} answers, got ${answers.length}`);
  }
  const score = quiz.questions.filter((question, i) =>
    isCorrect(question, answers[i] ?? -1),
  ).length;
  return { answers: [...answers], score, total: quiz.questions.length };
}

/** The skills the quiz covers, once each, in the order their questions appear. */
export function skillsPracticed(quiz: Quiz): Skill[] {
  return [...new Set(quiz.questions.map((question) => question.skill))];
}

/** A short line that cheers the child on, whatever the score. */
export function encouragement({ score, total }: Pick<QuizResult, 'score' | 'total'>): string {
  if (score === total) return 'Wow, every one right! You are a super reader!';
  if (score * 2 >= total) return 'Great reading! You really paid attention.';
  if (score > 0) return 'Good try! Every story makes you a stronger reader.';
  return 'Nice try! Reading it again will help you spot the answers.';
}
