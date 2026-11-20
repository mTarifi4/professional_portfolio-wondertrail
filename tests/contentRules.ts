import { NAME_TOKEN, WORST_CASE_NAME, personalize } from '../src/domain/personalize';
import { StorySchema, type SpeechBubble, type Story } from '../src/domain/story';

/** The age bands the bookshelf offers. Each needs exactly one story. */
export const AGE_RANGES = [
  { min: 6, max: 8 },
  { min: 9, max: 12 },
] as const;

const QUIZ_LENGTH = 3;
const PERCENT_MAX = 100;

type Indexable = Record<PropertyKey, unknown>;

function isIndexable(value: unknown): value is Indexable {
  return typeof value === 'object' && value !== null;
}

function idOf(item: unknown): unknown {
  return isIndexable(item) ? item.id : undefined;
}

const ITEM_LABELS: Record<string, (index: number, item: unknown) => string> = {
  pages: (index, item) => `page ${String(idOf(item) ?? index + 1)}`,
  bubbles: (index, item) => `bubble ${String(idOf(item) ?? index + 1)}`,
  questions: (index, item) => `question ${String(idOf(item) ?? index + 1)}`,
  options: (index) => `option ${index + 1}`,
};

/** Turns a data path like `pages.0.bubbles.1.box` into "page p1 › bubble p1-b2 › box". */
export function describePath(data: unknown, path: readonly PropertyKey[]): string {
  const parts: string[] = [];
  let node = data;
  path.forEach((key, i) => {
    node = isIndexable(node) ? node[key] : undefined;
    const label = ITEM_LABELS[String(path[i - 1])];
    if (typeof key === 'number' && label) {
      parts.pop();
      parts.push(label(key, node));
    } else {
      parts.push(String(key));
    }
  });
  return parts.join(' › ');
}

interface PlacedBubble {
  where: string;
  bubble: SpeechBubble;
}

function bubblesOf(story: Story): PlacedBubble[] {
  return story.pages.flatMap((page) =>
    page.bubbles.map((bubble) => ({
      where: `${story.id} › page ${page.id} › bubble ${bubble.id}`,
      bubble,
    })),
  );
}

function duplicates(values: readonly string[]): string[] {
  const seen = new Set<string>();
  return [...new Set(values.filter((value) => seen.size === seen.add(value).size))];
}

/** Rule 1: every file parses against StorySchema. Returns the stories that did. */
export function parseStoryFiles(files: Record<string, unknown>): {
  stories: Story[];
  problems: string[];
} {
  const stories: Story[] = [];
  const problems: string[] = [];
  for (const [file, data] of Object.entries(files)) {
    const result = StorySchema.safeParse(data);
    if (result.success) {
      stories.push(result.data);
    } else {
      for (const issue of result.error.issues) {
        problems.push(`${file} › ${describePath(data, issue.path)}: ${issue.message}`);
      }
    }
  }
  return { stories, problems };
}

/** Rule 2: story ids are unique and there is exactly one story per age range. */
export function checkStorySet(stories: readonly Story[]): string[] {
  const problems = duplicates(stories.map((story) => story.id)).map(
    (id) => `Story id ${id} is used by more than one story`,
  );
  const format = (range: { min: number; max: number }) => `${range.min}–${range.max}`;
  const allowed = AGE_RANGES.map(format);
  for (const story of stories) {
    if (!allowed.includes(format(story.ageRange))) {
      problems.push(
        `${story.id} › ageRange ${format(story.ageRange)} is not one of ${allowed.join(', ')}`,
      );
    }
  }
  for (const range of allowed) {
    const matching = stories.filter((story) => format(story.ageRange) === range);
    if (matching.length === 0) {
      problems.push(`No story for ages ${range}`);
    } else if (matching.length > 1) {
      problems.push(
        `More than one story for ages ${range}: ${matching.map((s) => s.id).join(', ')}`,
      );
    }
  }
  return problems;
}

/** Rule 3: every image src exists under public/. */
export function checkImages(stories: readonly Story[], exists: (src: string) => boolean): string[] {
  return stories.flatMap((story) =>
    [
      { where: `${story.id} › cover`, src: story.cover.src },
      ...story.pages.map((page) => ({
        where: `${story.id} › page ${page.id}`,
        src: page.image.src,
      })),
    ]
      .filter(({ src }) => !exists(src))
      .map(({ where, src }) => `${where}: image ${src} not found under public/`),
  );
}

/** Rule 4: every bubble box stays inside its page. */
export function checkBoxes(stories: readonly Story[]): string[] {
  return stories.flatMap((story) =>
    bubblesOf(story).flatMap(({ where, bubble: { box } }) => {
      const problems: string[] = [];
      const values = Object.entries(box).filter(([, v]) => v < 0 || v > PERCENT_MAX);
      for (const [key, value] of values) {
        problems.push(`${where}: box.${key} is ${value}, must be within 0–100`);
      }
      if (box.x + box.width > PERCENT_MAX) {
        problems.push(
          `${where}: box goes past the right edge (x ${box.x} + width ${box.width} > 100)`,
        );
      }
      if (box.y + box.height > PERCENT_MAX) {
        problems.push(
          `${where}: box goes past the bottom edge (y ${box.y} + height ${box.height} > 100)`,
        );
      }
      return problems;
    }),
  );
}

/** Rule 5: bubble ids are unique within a story. */
export function checkBubbleIds(stories: readonly Story[]): string[] {
  return stories.flatMap((story) =>
    duplicates(bubblesOf(story).map(({ bubble }) => bubble.id)).map(
      (id) => `${story.id} › bubble id ${id} is used more than once`,
    ),
  );
}

/** Rule 6: with the widest 12-letter name inserted, each bubble fits its maxChars. */
export function checkBubbleLengths(stories: readonly Story[]): string[] {
  return stories.flatMap((story) =>
    bubblesOf(personalize(story, { name: WORST_CASE_NAME }))
      .map(({ where, bubble }) => ({ where, bubble, length: [...bubble.text].length }))
      .filter(({ bubble, length }) => length > bubble.maxChars)
      .map(
        ({ where, bubble, length }) =>
          `${where}: text is ${length} characters with a 12-letter name, over maxChars ${bubble.maxChars}`,
      ),
  );
}

/** Rule 7: each quiz has exactly 3 questions and every correctIndex points at an option. */
export function checkQuiz(stories: readonly Story[]): string[] {
  return stories.flatMap((story) => {
    const { questions } = story.quiz;
    const problems =
      questions.length === QUIZ_LENGTH
        ? []
        : [`${story.id} › quiz has ${questions.length} questions, needs exactly ${QUIZ_LENGTH}`];
    for (const question of questions) {
      if (
        !Number.isInteger(question.correctIndex) ||
        !(question.correctIndex in question.options)
      ) {
        problems.push(
          `${story.id} › question ${question.id}: correctIndex ${question.correctIndex} does not point at one of its ${question.options.length} options`,
        );
      }
    }
    return problems;
  });
}

function stringsIn(
  node: unknown,
  path: PropertyKey[] = [],
): { path: PropertyKey[]; text: string }[] {
  if (typeof node === 'string') {
    return [{ path, text: node }];
  }
  if (Array.isArray(node)) {
    return node.flatMap((item, index) => stringsIn(item, [...path, index]));
  }
  if (isIndexable(node)) {
    return Object.entries(node).flatMap(([key, value]) => stringsIn(value, [...path, key]));
  }
  return [];
}

/** Rule 8: no `{{…}}` token other than `{{name}}`. Stray braces are flagged too, to catch `{{name}` typos. */
export function checkTokens(stories: readonly Story[]): string[] {
  return stories.flatMap((story) =>
    stringsIn(story)
      .filter(({ text }) => /[{}]/.test(text.replaceAll(NAME_TOKEN, '')))
      .map(
        ({ path, text }) =>
          `${story.id} › ${describePath(story, path)}: "${text}" has a token other than ${NAME_TOKEN} or a stray brace`,
      ),
  );
}

/** Rule 9: every page of a story has the same pixel size, so the two halves of a spread line up. */
export function checkPageSizes(stories: readonly Story[]): string[] {
  return stories.flatMap((story) => {
    const [first, ...rest] = story.pages;
    if (!first) return [];
    const { width, height } = first.image;
    return rest
      .filter((page) => page.image.width !== width || page.image.height !== height)
      .map(
        (page) =>
          `${story.id} › page ${page.id}: image is ${page.image.width} × ${page.image.height}, but page ${first.id} is ${width} × ${height}`,
      );
  });
}
