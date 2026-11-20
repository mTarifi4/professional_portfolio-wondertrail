import { z } from 'zod';

export const NAME_MAX_LENGTH = 12;
export const MIN_AGE = 6;
export const MAX_AGE = 12;

// Starts with a letter; then letters (with combining marks), spaces, hyphens and straight or curly
// apostrophes. Tablets type the curly one by default.
const NAME_PATTERN = /^\p{L}[\p{L}\p{M} '’-]*$/u;
const DIGITS_PATTERN = /^\d+$/;

export type ValidationResult<T> = { ok: true; value: T } | { ok: false; error: string };

export function validateName(raw: string): ValidationResult<string> {
  const name = raw.normalize('NFC').trim().replace(/\s+/g, ' ');
  if (name === '') {
    return { ok: false, error: 'Please type your name' };
  }
  if ([...name].length > NAME_MAX_LENGTH) {
    return { ok: false, error: `Names can be up to ${NAME_MAX_LENGTH} letters` };
  }
  if (!NAME_PATTERN.test(name)) {
    return { ok: false, error: 'Please use letters only' };
  }
  const [first = '', ...rest] = name;
  return { ok: true, value: first.toLocaleUpperCase() + rest.join('') };
}

export function validateAge(raw: unknown): ValidationResult<number> {
  const age = typeof raw === 'string' && DIGITS_PATTERN.test(raw.trim()) ? Number(raw.trim()) : raw;
  if (typeof age !== 'number' || !Number.isInteger(age)) {
    return { ok: false, error: 'Please pick your age' };
  }
  if (age < MIN_AGE || age > MAX_AGE) {
    return { ok: false, error: `WonderTrail is for ages ${MIN_AGE} to ${MAX_AGE}` };
  }
  return { ok: true, value: age };
}

/** A stored profile is valid only if it is exactly what the validators would have produced. */
export const ChildProfileSchema = z.strictObject({
  name: z.string().refine((name) => {
    const result = validateName(name);
    return result.ok && result.value === name;
  }, 'Invalid name'),
  age: z.number().refine((age) => validateAge(age).ok, 'Invalid age'),
  avatarId: z.string().regex(/\S/, 'Invalid avatar'),
});

export type ChildProfile = z.infer<typeof ChildProfileSchema>;
