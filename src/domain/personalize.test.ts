import { describe, expect, it } from 'vitest';
import { validStory } from './fixtures/validStory';
import { NAME_TOKEN, WORST_CASE_NAME, personalize } from './personalize';

function deepFreeze<T>(value: T): T {
  if (value !== null && typeof value === 'object') {
    Object.values(value).forEach(deepFreeze);
    Object.freeze(value);
  }
  return value;
}

const frozenStory = deepFreeze(structuredClone(validStory));
const result = personalize(frozenStory, { name: 'Ava' });

describe('personalize', () => {
  it('replaces the token in bubble text', () => {
    expect(result.pages[0]!.panels[0].bubbles[0]!.text).toBe("Hi, I'm Ava!");
  });

  it('replaces every token in a string', () => {
    expect(result.pages[1]!.panels[0].bubbles[0]!.text).toBe('Ava, look! Ava found a seed.');
  });

  it('replaces the token in quiz prompts, options and explanations', () => {
    const [first, second] = result.quiz.questions;
    expect(first!.prompt).toBe('What did Ava find?');
    expect(first!.explanation).toBe('Ava found a seed on page 2.');
    expect(second!.options).toEqual(['In soil', 'In Ava’s pocket']);
  });

  it('leaves text without a token untouched', () => {
    expect(result.pages[1]!.panels[1].bubbles[0]!.text).toBe('Wow!');
    expect(result.title).toBe(validStory.title);
  });

  it('leaves no token behind anywhere', () => {
    expect(JSON.stringify(result)).not.toContain(NAME_TOKEN);
  });

  it('does not mutate the input', () => {
    expect(frozenStory).toEqual(validStory);
    expect(result).not.toBe(frozenStory);
  });

  it('inserts a name literally, even if it contains replacement patterns', () => {
    const story = personalize(validStory, { name: "$&$'" });
    expect(story.pages[0]!.panels[0].bubbles[0]!.text).toBe("Hi, I'm $&$'!");
  });

  it('exports the worst-case name as 12 wide letters', () => {
    expect(WORST_CASE_NAME).toBe('W'.repeat(12));
  });
});
