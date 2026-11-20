import type { ChildProfile } from './profile';
import type { Page, QuizQuestion, Story } from './story';

export const NAME_TOKEN = '{{name}}';

/** The widest name the form accepts: 12 of the widest letter. Used by debug mode and content tests. */
export const WORST_CASE_NAME = 'WWWWWWWWWWWW';

/** Returns a copy of the story with every `{{name}}` replaced. The input is never mutated. */
export function personalize(story: Story, child: Pick<ChildProfile, 'name'>): Story {
  // A replacer function, not a string, so `$` sequences in a name are never treated as patterns.
  const fill = (text: string) => text.replaceAll(NAME_TOKEN, () => child.name);

  const fillPage = (page: Page): Page => ({
    ...page,
    bubbles: page.bubbles.map((bubble) => ({ ...bubble, text: fill(bubble.text) })),
  });

  const fillQuestion = (question: QuizQuestion): QuizQuestion => ({
    ...question,
    prompt: fill(question.prompt),
    options: question.options.map(fill),
    explanation: fill(question.explanation),
  });

  return {
    ...story,
    pages: story.pages.map(fillPage),
    quiz: { ...story.quiz, questions: story.quiz.questions.map(fillQuestion) },
  };
}
