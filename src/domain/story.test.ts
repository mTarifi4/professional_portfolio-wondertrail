import { describe, expect, it } from 'vitest';
import { validStory } from './fixtures/validStory';
import { StorySchema, type Story } from './story';

function issuesFor(story: unknown): string[] {
  const result = StorySchema.safeParse(story);
  return result.success ? [] : result.error.issues.map((issue) => issue.message);
}

function withChange(change: (story: Story) => void): Story {
  const story = structuredClone(validStory);
  change(story);
  return story;
}

function firstBubble(story: Story) {
  return story.pages[0]!.bubbles[0]!;
}

function firstQuestion(story: Story) {
  return story.quiz.questions[0]!;
}

describe('StorySchema', () => {
  it('accepts the valid fixture unchanged', () => {
    expect(StorySchema.parse(validStory)).toEqual(validStory);
  });

  describe('ids and strings', () => {
    it('rejects a story id that is not a URL slug', () => {
      const story = withChange((s) => (s.id = 'Moon Garden'));
      expect(issuesFor(story)).toContain('Story id must be a URL slug like "moon-garden"');
    });

    it('rejects a blank description', () => {
      const story = withChange((s) => (s.description = ''));
      expect(issuesFor(story)).toContain('Description must not be empty');
    });

    it('rejects a blank title', () => {
      const story = withChange((s) => (s.title = '   '));
      expect(issuesFor(story)).toContain('Title must not be empty');
    });

    it('rejects a blank page id', () => {
      const story = withChange((s) => (s.pages[0]!.id = ''));
      expect(issuesFor(story)).toContain('Page id must not be empty');
    });

    it('rejects a blank bubble id', () => {
      const story = withChange((s) => (firstBubble(s).id = ''));
      expect(issuesFor(story)).toContain('Bubble id must not be empty');
    });

    it('rejects blank bubble text', () => {
      const story = withChange((s) => (firstBubble(s).text = ' '));
      expect(issuesFor(story)).toContain('Bubble text must not be empty');
    });

    it('rejects blank image alt text', () => {
      const story = withChange((s) => (s.cover.alt = ''));
      expect(issuesFor(story)).toContain('Image alt must not be empty');
    });

    it('rejects blank quiz strings', () => {
      const story = withChange((s) => {
        firstQuestion(s).prompt = '';
        firstQuestion(s).explanation = '';
        firstQuestion(s).options[1] = '';
      });
      expect(issuesFor(story)).toEqual(
        expect.arrayContaining([
          'Question prompt must not be empty',
          'Explanation must not be empty',
          'Answer option must not be empty',
        ]),
      );
    });

    it('rejects unknown keys so typos in content files are caught', () => {
      expect(issuesFor({ ...validStory, subtitle: 'Extra' })).toHaveLength(1);
    });
  });

  describe('pages', () => {
    it('rejects a story with no pages', () => {
      const story = withChange((s) => (s.pages = []));
      expect(issuesFor(story)).toContain('A story needs at least one page');
    });

    it('rejects a page image outside /stories/', () => {
      const story = withChange((s) => (s.pages[0]!.image.src = '/art/page-1.webp'));
      expect(issuesFor(story)).toContain('Image src must start with /stories/');
    });
  });

  describe('bubble modes', () => {
    it.each(['inside', 'cover', 'caption'] as const)('accepts %s', (mode) => {
      const story = withChange((s) => (firstBubble(s).mode = mode));
      expect(issuesFor(story)).toEqual([]);
    });

    it('rejects an unknown mode', () => {
      const story = withChange((s) => ((firstBubble(s) as { mode: string }).mode = 'cloud'));
      expect(issuesFor(story)).not.toHaveLength(0);
    });
  });

  describe('bubble boxes', () => {
    it('rejects values outside 0–100', () => {
      const story = withChange((s) => (firstBubble(s).box.y = -1));
      expect(issuesFor(story)).not.toHaveLength(0);
    });

    it('rejects a box that goes past the right edge', () => {
      const story = withChange((s) => Object.assign(firstBubble(s).box, { x: 90, width: 20 }));
      expect(issuesFor(story)).toContain(
        'Bubble box goes past the right edge of the panel (x + width > 100)',
      );
    });

    it('rejects a box that goes past the bottom edge', () => {
      const story = withChange((s) => Object.assign(firstBubble(s).box, { y: 85, height: 20 }));
      expect(issuesFor(story)).toContain(
        'Bubble box goes past the bottom edge of the panel (y + height > 100)',
      );
    });

    it('accepts a box that touches the panel edges exactly', () => {
      const story = withChange((s) =>
        Object.assign(firstBubble(s).box, { x: 0, y: 0, width: 100, height: 100 }),
      );
      expect(issuesFor(story)).toEqual([]);
    });
  });

  describe('maxChars', () => {
    it.each([0, -5, 2.5])('rejects %s', (maxChars) => {
      const story = withChange((s) => (firstBubble(s).maxChars = maxChars));
      expect(issuesFor(story)).toContain('maxChars must be a positive whole number');
    });
  });

  describe('story metadata', () => {
    it('rejects an age range where min is greater than max', () => {
      const story = withChange((s) => (s.ageRange = { min: 9, max: 6 }));
      expect(issuesFor(story)).toContain('ageRange.min must not be greater than ageRange.max');
    });

    it('rejects an empty skills list', () => {
      const story = withChange((s) => (s.skills = []));
      expect(issuesFor(story)).toContain('A story needs at least one skill');
    });

    it('rejects an unknown skill', () => {
      const story = withChange((s) => ((s.skills as string[]) = ['cooking']));
      expect(issuesFor(story)).not.toHaveLength(0);
    });

    it('rejects an image src outside /stories/', () => {
      const story = withChange((s) => (s.cover.src = '/images/cover.webp'));
      expect(issuesFor(story)).toContain('Image src must start with /stories/');
    });
  });

  describe('quiz', () => {
    it.each([2, 4])('rejects a quiz with %s questions', (count) => {
      const story = withChange((s) => {
        const question = firstQuestion(s);
        s.quiz.questions = Array.from({ length: count }, (_, i) => ({ ...question, id: `q${i}` }));
      });
      expect(issuesFor(story)).toContain('A quiz needs exactly 3 questions');
    });

    it('rejects fewer than 2 options', () => {
      const story = withChange((s) => {
        firstQuestion(s).options = ['Only one'];
      });
      expect(issuesFor(story)).toContain('A question needs at least 2 options');
    });

    it('rejects more than 4 options', () => {
      const story = withChange((s) => {
        firstQuestion(s).options = ['A', 'B', 'C', 'D', 'E'];
      });
      expect(issuesFor(story)).toContain('A question can have at most 4 options');
    });

    it('rejects a correctIndex that points past the options', () => {
      const story = withChange((s) => (firstQuestion(s).correctIndex = 3));
      expect(issuesFor(story)).toContain('correctIndex must point at one of the options');
    });
  });
});
