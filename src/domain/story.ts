import { z } from 'zod';

const PERCENT_MAX = 100;
const QUIZ_LENGTH = 3;
const MIN_OPTIONS = 2;
const MAX_OPTIONS = 4;
const IMAGE_ROOT = '/stories/';
const SLUG_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

function nonBlank(label: string) {
  return z.string().regex(/\S/, { error: `${label} must not be empty` });
}

export const SkillSchema = z.enum(['literacy', 'vocabulary', 'sel', 'stem']);

export const ImageAssetSchema = z.strictObject({
  src: z.string().startsWith(IMAGE_ROOT, { error: `Image src must start with ${IMAGE_ROOT}` }),
  alt: nonBlank('Image alt'),
  width: z.number().int().positive(),
  height: z.number().int().positive(),
});

const percent = z.number().min(0).max(PERCENT_MAX);
const percentSize = z.number().positive().max(PERCENT_MAX);

export const BubbleBoxSchema = z
  .strictObject({ x: percent, y: percent, width: percentSize, height: percentSize })
  .refine((box) => box.x + box.width <= PERCENT_MAX, {
    error: 'Bubble box goes past the right edge of the panel (x + width > 100)',
    path: ['width'],
  })
  .refine((box) => box.y + box.height <= PERCENT_MAX, {
    error: 'Bubble box goes past the bottom edge of the panel (y + height > 100)',
    path: ['height'],
  });

const MAX_CHARS_ERROR = 'maxChars must be a positive whole number';

export const SpeechBubbleSchema = z.strictObject({
  id: nonBlank('Bubble id'),
  box: BubbleBoxSchema,
  text: nonBlank('Bubble text'),
  maxChars: z.number().int({ error: MAX_CHARS_ERROR }).positive({ error: MAX_CHARS_ERROR }),
});

export const PanelSchema = z.strictObject({
  image: ImageAssetSchema,
  bubbles: z.array(SpeechBubbleSchema),
});

export const PageSchema = z.strictObject({
  id: nonBlank('Page id'),
  panels: z.tuple([PanelSchema, PanelSchema], {
    error: 'A page needs exactly 2 panels (top and bottom)',
  }),
});

export const QuizQuestionSchema = z
  .strictObject({
    id: nonBlank('Question id'),
    prompt: nonBlank('Question prompt'),
    options: z
      .array(nonBlank('Answer option'))
      .min(MIN_OPTIONS, { error: `A question needs at least ${MIN_OPTIONS} options` })
      .max(MAX_OPTIONS, { error: `A question can have at most ${MAX_OPTIONS} options` }),
    correctIndex: z.number().int().nonnegative(),
    skill: SkillSchema,
    explanation: nonBlank('Explanation'),
  })
  .refine((question) => question.correctIndex < question.options.length, {
    error: 'correctIndex must point at one of the options',
    path: ['correctIndex'],
  });

export const QuizSchema = z.strictObject({
  questions: z
    .array(QuizQuestionSchema)
    .length(QUIZ_LENGTH, { error: `A quiz needs exactly ${QUIZ_LENGTH} questions` }),
});

export const AgeRangeSchema = z
  .strictObject({ min: z.number().int().positive(), max: z.number().int().positive() })
  .refine((range) => range.min <= range.max, {
    error: 'ageRange.min must not be greater than ageRange.max',
    path: ['max'],
  });

export const StorySchema = z.strictObject({
  id: z.string().regex(SLUG_PATTERN, {
    error: 'Story id must be a URL slug like "moon-garden"',
  }),
  title: nonBlank('Title'),
  ageRange: AgeRangeSchema,
  skills: z.array(SkillSchema).min(1, { error: 'A story needs at least one skill' }),
  cover: ImageAssetSchema,
  pages: z.array(PageSchema).min(1, { error: 'A story needs at least one page' }),
  quiz: QuizSchema,
});

export type Skill = z.infer<typeof SkillSchema>;
export type ImageAsset = z.infer<typeof ImageAssetSchema>;
export type BubbleBox = z.infer<typeof BubbleBoxSchema>;
export type SpeechBubble = z.infer<typeof SpeechBubbleSchema>;
export type Panel = z.infer<typeof PanelSchema>;
export type Page = z.infer<typeof PageSchema>;
export type QuizQuestion = z.infer<typeof QuizQuestionSchema>;
export type Quiz = z.infer<typeof QuizSchema>;
export type Story = z.infer<typeof StorySchema>;
