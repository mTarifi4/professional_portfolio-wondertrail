import { describe, expect, it } from 'vitest';
import { validStory } from './fixtures/validStory';
import {
  QuizResultSchema,
  SKILL_LABELS,
  encouragement,
  isCorrect,
  scoreQuiz,
  skillsPracticed,
} from './quiz';
import type { Quiz } from './story';

const { quiz } = validStory;
const [first] = quiz.questions;

describe('isCorrect', () => {
  it('accepts the correct option only', () => {
    expect(isCorrect(first!, 0)).toBe(true);
    expect(isCorrect(first!, 1)).toBe(false);
  });
});

describe('scoreQuiz', () => {
  it('counts every correct answer', () => {
    expect(scoreQuiz(quiz, [0, 0, 3])).toEqual({ answers: [0, 0, 3], score: 3, total: 3 });
  });

  it('counts a partly correct quiz', () => {
    expect(scoreQuiz(quiz, [0, 1, 0])).toEqual({ answers: [0, 1, 0], score: 1, total: 3 });
  });

  it('scores zero when nothing is right', () => {
    expect(scoreQuiz(quiz, [2, 1, 0]).score).toBe(0);
  });

  it('rejects a missing answer', () => {
    expect(() => scoreQuiz(quiz, [0, 0])).toThrow('Expected 3 answers, got 2');
  });

  it('produces a result the results screen accepts', () => {
    expect(QuizResultSchema.safeParse(scoreQuiz(quiz, [0, 1, 3])).success).toBe(true);
  });
});

describe('skillsPracticed', () => {
  it('lists each skill once, in question order', () => {
    expect(skillsPracticed(quiz)).toEqual(['vocabulary', 'stem', 'sel']);
  });

  it('removes repeats', () => {
    const repeated: Quiz = {
      questions: quiz.questions.map((question) => ({ ...question, skill: 'stem' })),
    };
    expect(skillsPracticed(repeated)).toEqual(['stem']);
  });
});

describe('SKILL_LABELS', () => {
  it('has a child-friendly label for every skill', () => {
    expect(SKILL_LABELS).toEqual({
      literacy: 'Reading',
      vocabulary: 'New words',
      sel: 'Feelings & friends',
      stem: 'Science & numbers',
    });
  });
});

describe('encouragement', () => {
  it.each([
    [3, 'Wow, every one right! You are a super reader!'],
    [2, 'Great reading! You really paid attention.'],
    [1, 'Good try! Every story makes you a stronger reader.'],
    [0, 'Nice try! Reading it again will help you spot the answers.'],
  ])('cheers on a score of %i of 3', (score, line) => {
    expect(encouragement({ score, total: 3 })).toBe(line);
  });
});

describe('QuizResultSchema', () => {
  it.each([
    ['too few answers', { answers: [0, 1], score: 1, total: 3 }],
    ['a score above the total', { answers: [0, 0, 0], score: 4, total: 3 }],
    ['a missing field', { answers: [0, 0, 0], total: 3 }],
    ['not an object', 'state'],
  ])('rejects %s', (_, value) => {
    expect(QuizResultSchema.safeParse(value).success).toBe(false);
  });
});
