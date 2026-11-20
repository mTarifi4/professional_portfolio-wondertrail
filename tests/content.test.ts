import { describe, expect, it } from 'vitest';
import { validStory } from '../src/domain/fixtures/validStory';
import type { Story } from '../src/domain/story';
import {
  checkBoxes,
  checkBubbleIds,
  checkBubbleLengths,
  checkImages,
  checkPageSizes,
  checkQuiz,
  checkStorySet,
  checkTokens,
  parseStoryFiles,
} from './contentRules';

const storyFiles = import.meta.glob<unknown>('/src/content/*.json', {
  eager: true,
  import: 'default',
});
// Lazy glob: only the keys (file paths) are used, nothing under public/ is imported.
const publicPrefix = '/public';
const publicFiles = new Set(
  Object.keys(import.meta.glob('/public/stories/**/*')).map((file) =>
    file.slice(publicPrefix.length),
  ),
);

function variant(change: (story: Story) => void): Story {
  const story = structuredClone(validStory);
  change(story);
  return story;
}

function firstBubble(story: Story) {
  return story.pages[0]!.bubbles[0]!;
}

const older = variant((s) => {
  s.id = 'test-older';
  s.ageRange = { min: 9, max: 12 };
});

describe('content rules catch bad content', () => {
  it('1: names the file and bubble when a story does not parse', () => {
    const broken = variant((s) => Object.assign(firstBubble(s).box, { x: 90, width: 20 }));
    expect(parseStoryFiles({ 'broken.json': broken }).problems).toEqual([
      'broken.json › page p1 › bubble p1-b1 › box › width: Bubble box goes past the right edge of the panel (x + width > 100)',
    ]);
  });

  it('2: rejects duplicate ids, a missing age range and an unknown age range', () => {
    const odd = variant((s) => {
      s.id = 'odd';
      s.ageRange = { min: 5, max: 7 };
    });
    expect(checkStorySet([validStory, validStory, odd])).toEqual([
      'Story id test-story is used by more than one story',
      'odd › ageRange 5–7 is not one of 6–8, 9–12',
      'More than one story for ages 6–8: test-story, test-story',
      'No story for ages 9–12',
    ]);
  });

  it('3: names the page whose image is missing', () => {
    const exists = (src: string) => src !== '/stories/test-story/page-2.webp';
    expect(checkImages([validStory], exists)).toEqual([
      'test-story › page p2: image /stories/test-story/page-2.webp not found under public/',
    ]);
  });

  it('4: names the bubble whose box leaves the page', () => {
    const story = variant((s) => Object.assign(firstBubble(s).box, { x: 90, width: 20, y: -1 }));
    expect(checkBoxes([story])).toEqual([
      'test-story › page p1 › bubble p1-b1: box.y is -1, must be within 0–100',
      'test-story › page p1 › bubble p1-b1: box goes past the right edge (x 90 + width 20 > 100)',
    ]);
  });

  it('5: rejects a repeated bubble id', () => {
    const story = variant((s) => (s.pages[1]!.bubbles[1]!.id = 'p1-b1'));
    expect(checkBubbleIds([story])).toEqual([
      'test-story › bubble id p1-b1 is used more than once',
    ]);
  });

  it('6: names the bubble that overflows maxChars with a 12-letter name', () => {
    const story = variant((s) => (firstBubble(s).maxChars = 20));
    expect(checkBubbleLengths([story])).toEqual([
      'test-story › page p1 › bubble p1-b1: text is 21 characters with a 12-letter name, over maxChars 20',
    ]);
  });

  it('7: rejects a wrong question count and a correctIndex with no option', () => {
    const story = variant((s) => {
      s.quiz.questions = s.quiz.questions.slice(0, 2);
      s.quiz.questions[0]!.correctIndex = 3;
    });
    expect(checkQuiz([story])).toEqual([
      'test-story › quiz has 2 questions, needs exactly 3',
      'test-story › question q1: correctIndex 3 does not point at one of its 3 options',
    ]);
  });

  it('8: rejects unknown tokens and broken name tokens', () => {
    const story = variant((s) => {
      firstBubble(s).text = 'Hi {{friend}}!';
      s.quiz.questions[0]!.options[1] = 'A {{name} rock';
    });
    expect(checkTokens([story])).toEqual([
      'test-story › page p1 › bubble p1-b1 › text: "Hi {{friend}}!" has a token other than {{name}} or a stray brace',
      'test-story › quiz › question q1 › option 2: "A {{name} rock" has a token other than {{name}} or a stray brace',
    ]);
  });

  it('9: names a page whose size differs from the first page', () => {
    const story = variant((s) => (s.pages[1]!.image.height = 1000));
    expect(checkPageSizes([story])).toEqual([
      'test-story › page p2: image is 900 × 1000, but page p1 is 900 × 1200',
    ]);
  });

  it('passes valid content through every rule', () => {
    const exists = () => true;
    const stories = [validStory, older];
    expect([
      ...checkStorySet(stories),
      ...checkImages(stories, exists),
      ...checkBoxes(stories),
      ...checkBubbleIds(stories),
      ...checkBubbleLengths(stories),
      ...checkQuiz(stories),
      ...checkTokens(stories),
      ...checkPageSizes(stories),
    ]).toEqual([]);
  });
});

describe('story content', () => {
  const { stories, problems } = parseStoryFiles(storyFiles);

  it('finds story files', () => {
    expect(Object.keys(storyFiles).length).toBeGreaterThan(0);
  });

  it.each([
    ['1. every file parses against StorySchema', () => problems],
    ['2. ids are unique and there is one story per age range', () => checkStorySet(stories)],
    [
      '3. every image exists under public/',
      () => checkImages(stories, (src) => publicFiles.has(src)),
    ],
    ['4. every bubble box stays inside its page', () => checkBoxes(stories)],
    ['5. bubble ids are unique within a story', () => checkBubbleIds(stories)],
    ['6. every bubble fits maxChars with a 12-letter name', () => checkBubbleLengths(stories)],
    ['7. every quiz has 3 questions with valid answers', () => checkQuiz(stories)],
    ['8. only the {{name}} token is used', () => checkTokens(stories)],
    ['9. every page of a story has the same size', () => checkPageSizes(stories)],
  ])('rule %s', (_, check) => {
    expect(check()).toEqual([]);
  });
});
