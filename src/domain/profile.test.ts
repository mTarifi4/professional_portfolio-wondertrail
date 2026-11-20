import { describe, expect, it } from 'vitest';
import { ChildProfileSchema, validateAge, validateName } from './profile';

describe('validateName', () => {
  it.each([
    ['Zoë', 'Zoë'],
    ['Mary-Jane', 'Mary-Jane'],
    ["O'Neil", "O'Neil"],
    ['O’Neil', 'O’Neil'],
    ['ana', 'Ana'],
    ['  sam  ', 'Sam'],
    ['ana   maria', 'Ana maria'],
    ['élodie', 'Élodie'],
    ['WWWWWWWWWWWW', 'WWWWWWWWWWWW'],
  ])('accepts %j as %j', (raw, expected) => {
    expect(validateName(raw)).toEqual({ ok: true, value: expected });
  });

  it('counts a decomposed accent as one letter', () => {
    const decomposed = 'Zoë';
    expect(validateName(decomposed)).toEqual({ ok: true, value: 'Zoë' });
  });

  it.each(['', '   '])('asks for a name when given %j', (raw) => {
    expect(validateName(raw)).toEqual({ ok: false, error: 'Please type your name' });
  });

  it('rejects names longer than 12 characters', () => {
    expect(validateName('Alexandrinaaa')).toEqual({
      ok: false,
      error: 'Names can be up to 12 letters',
    });
  });

  it.each(['Sam2', 'Sam 😀', '-Sam', "'Sam", 'Sam!', '<b>'])('rejects %j', (raw) => {
    expect(validateName(raw)).toEqual({ ok: false, error: 'Please use letters only' });
  });
});

describe('validateAge', () => {
  it.each([6, 9, 12])('accepts %s', (age) => {
    expect(validateAge(age)).toEqual({ ok: true, value: age });
  });

  it('accepts a numeric string from a form field', () => {
    expect(validateAge('7')).toEqual({ ok: true, value: 7 });
  });

  it.each([5, 13])('rejects %s as out of range', (age) => {
    expect(validateAge(age)).toEqual({ ok: false, error: 'WonderTrail is for ages 6 to 12' });
  });

  it.each([undefined, null, '', 'seven', 7.5, Number.NaN, '7.5'])(
    'asks for an age when given %j',
    (raw) => {
      expect(validateAge(raw)).toEqual({ ok: false, error: 'Please pick your age' });
    },
  );
});

describe('ChildProfileSchema', () => {
  it('accepts a profile the validators would produce', () => {
    expect(
      ChildProfileSchema.safeParse({ name: 'Mary-Jane', age: 7, avatarId: 'red-panda' }).success,
    ).toBe(true);
  });

  it.each([
    { name: 'sam', age: 7, avatarId: 'red-panda' },
    { name: 'Sam2', age: 7, avatarId: 'red-panda' },
    { name: 'Sam', age: 4, avatarId: 'red-panda' },
    { name: 'Sam', age: '7', avatarId: 'red-panda' },
    { name: 'Sam', age: 7, avatarId: '' },
    { name: 'Sam', age: 7 },
  ])('rejects %j', (profile) => {
    expect(ChildProfileSchema.safeParse(profile).success).toBe(false);
  });
});
