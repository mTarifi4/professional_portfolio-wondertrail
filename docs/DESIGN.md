# StoryBook MVP: system design

The MVP is a static React web app on AWS Amplify. It shows two premade comic-style books personalized
with the child's name, then a short quiz. There is no backend, database, login or runtime AI.

## 1. Scope and assumptions

**Does**
- Child enters name (max 12 characters) and age (6–12).
- Bookshelf shows 2 books (ages 6–8 and 9–12). The book matching the child's age is highlighted.
- The book opens as a two-page spread. Each page is 2 panels stacked top and bottom.
- Speech-bubble text is rendered on top of empty bubbles in the art. `{{name}}` is replaced with the child's name.
- Separate quiz screen: 3 multiple-choice questions, one attempt each, explanation shown, then a score.
- Desktop and tablet in landscape. Phones get a "use a larger screen" message; portrait tablets get "rotate to landscape".
- Shared as a password-protected link.

**Does not:** live AI, narration, accounts, saved progress, analytics, interests, branching, multiple languages,
portrait or phone layout.

**Fixed assumptions**

| Item | Value |
| --- | --- |
| Panel image | 1024 × 1024 px, WebP, with empty speech bubbles |
| Page | 2 panels stacked → 1:2 (1024 × 2048) |
| Spread | 2 pages side by side → 1:1 (2048 × 2048) |
| Cover | One per book, 1024 × 2048 (same shape as a page) |
| Bubble coordinates | Percent of the panel image (0–100), top-left origin |
| Name | Letters, spaces, hyphens, apostrophes; 1–12 chars; first letter capitalised; no word filter |
| Font | Comic Neue, self-hosted via `@fontsource/comic-neue` |
| Quiz | Exactly 3 questions per story |
| Pages per story | Any number; the code does not depend on it |

## 2. Architecture

```
Author content ──commit──▶ GitHub repo + CI ──push──▶ AWS Amplify Hosting ──serves──▶ Browser (React SPA)
(PNG art, story JSON)       (lint, typecheck,          (build, CDN, HTTPS,           ├─ domain layer: schema, personalize
                             test, build)               password, PR previews)        ├─ UI layer: 5 screens, book, quiz
                                                                                      └─ sessionStorage: child profile
```

Everything runs in the browser. Stories, images and code are built into static files.
Later, live AI would attach as API Gateway + Lambda calling Claude on Amazon Bedrock, replacing what
`personalize` returns. No other part would change.

## 3. User flow

Five screens in a straight line. Any route except `/` redirects to `/` when there is no profile.

| Route | Screen | Behaviour |
| --- | --- | --- |
| `/` | Welcome | Name + age form; saves the profile; goes to `/shelf` |
| `/shelf` | Bookshelf | "Hi {name}!", 2 covers, age match highlighted; click opens the book |
| `/read/:storyId` | Reader | Cover opens into spreads; flip by arrow keys, swipe or side-margin click; "Finish" on the last spread |
| `/quiz/:storyId` | Quiz | One question at a time; answer → correct/incorrect + explanation → next |
| `/results/:storyId` | Results | Score (e.g. 2 of 3), skills practiced; "Read the other book", "Start over" (clears profile) |

## 4. Data model

One zod schema defines a story. TypeScript types are inferred from it, and the same schema validates every
story file in tests. The shape:

```typescript
// src/domain/story.ts (types shown for reading; in code they are z.infer<> of the schema)
export type Skill = 'literacy' | 'vocabulary' | 'sel' | 'stem';

export interface Story {
  id: string;                              // URL slug, e.g. 'moon-garden'
  title: string;
  ageRange: { min: number; max: number };  // 6–8 or 9–12
  skills: Skill[];
  cover: ImageAsset;                       // 1:2, same shape as a page
  pages: Page[];                           // reading order, at least 1
  quiz: Quiz;
}

export interface Page {
  id: string;
  panels: [Panel, Panel];                  // top, bottom
}

export interface Panel {
  image: ImageAsset;                       // 1024 × 1024
  bubbles: SpeechBubble[];                 // 0..n
}

export interface ImageAsset {
  src: string;                             // '/stories/moon-garden/p1-top.webp'
  alt: string;
  width: number;                           // source px, used for aspect ratio only
  height: number;
}

export interface SpeechBubble {
  id: string;
  box: { x: number; y: number; width: number; height: number }; // % of panel, 0–100
  text: string;                            // may contain {{name}}
  maxChars: number;                        // limit after a 12-char name is inserted
}

export interface Quiz { questions: QuizQuestion[] }  // exactly 3

export interface QuizQuestion {
  id: string;
  prompt: string;                          // may contain {{name}}
  options: string[];                       // 2–4
  correctIndex: number;
  skill: Skill;
  explanation: string;
}

export interface ChildProfile { name: string; age: number }
```

Example story file, trimmed to one page and one question:

```json
{
  "id": "moon-garden",
  "title": "The Moon Garden",
  "ageRange": { "min": 6, "max": 8 },
  "skills": ["vocabulary", "sel", "stem"],
  "cover": { "src": "/stories/moon-garden/cover.webp", "alt": "A child planting seeds under a full moon", "width": 1024, "height": 2048 },
  "pages": [
    {
      "id": "p1",
      "panels": [
        {
          "image": { "src": "/stories/moon-garden/p1-top.webp", "alt": "...", "width": 1024, "height": 1024 },
          "bubbles": [
            { "id": "p1-top-1", "box": { "x": 51, "y": 9, "width": 35, "height": 18 }, "text": "Hi, I'm {{name}}! Want to grow a garden on the Moon?", "maxChars": 70 }
          ]
        },
        { "image": { "src": "/stories/moon-garden/p1-bottom.webp", "alt": "...", "width": 1024, "height": 1024 }, "bubbles": [] }
      ]
    }
  ],
  "quiz": {
    "questions": [
      { "id": "q1", "prompt": "Why did the seeds need a glass dome?", "options": ["To keep air in", "To keep rain out", "To look pretty"], "correctIndex": 0, "skill": "stem", "explanation": "The Moon has no air, so plants need a sealed dome." }
    ]
  }
}
```

## 5. Modules and contracts

Once M1 and a placeholder story are merged, every other piece can be built against them.

| # | Module | Main files | Contract | Depends on |
| --- | --- | --- | --- | --- |
| M1 | Story schema | `src/domain/story.ts` | `StorySchema` (zod) + inferred `Story`, `Page`, `Panel`, `SpeechBubble`, `ImageAsset`, `Quiz`, `QuizQuestion`, `Skill` | — |
| M2 | Personalization | `src/domain/personalize.ts` | `personalize(story, child): Story`, pure, replaces `{{name}}` in bubbles, prompts, options, explanations. Exports `NAME_TOKEN`, `WORST_CASE_NAME` | M1 |
| M3 | Profile | `src/domain/profile.ts`, `src/ui/profile/ProfileProvider.tsx`, `useProfile.ts` | `ChildProfileSchema`; `validateName(raw)` and `validateAge(raw)` return `{ ok: true, value } \| { ok: false, error }`; `useProfile() → { profile, setProfile, clear }` backed by `sessionStorage`; `useRequiredProfile() → ChildProfile` for screens behind `RequireProfile` | — |
| M4 | Content loader | `src/content/index.ts` | `stories: Story[]` (sorted by `ageRange.min`), `getStory(id): Story \| undefined`; parses each JSON with `StorySchema` | M1 |
| M5 | App shell | `src/ui/App.tsx`, `AppRoutes.tsx`, `RequireProfile.tsx`, `ScreenSizeGate.tsx` | Routes from section 3; redirect to `/` without profile; phone / portrait message | M3 |
| M6 | Welcome screen | `src/ui/screens/WelcomeScreen.tsx` | Form → `setProfile` → navigate `/shelf` | M3, M5 |
| M7 | Bookshelf | `src/ui/screens/BookshelfScreen.tsx`, `BookCover.tsx` | Lists `stories`; highlights the `ageRange` match; links to `/read/:id` | M3, M4 |
| M8 | Panel renderer | `PanelView.tsx`, `BubbleText.tsx`, `useFitText.ts` | `<PanelView panel={Panel} debug?={boolean} />`: image + positioned, auto-fitting text | M1 |
| M9 | Book reader | `src/ui/screens/ReaderScreen.tsx`, `Book.tsx`, `PageView.tsx`, `usePreloadImages.ts`, `usePersonalizedStory.ts` | `<Book story={Story} onFinish={() => void} />`: cover, spreads, page flip, preload. `usePersonalizedStory(id)` is shared with the quiz | M2, M4, M8 |
| M10 | Quiz and results | `src/domain/quiz.ts`, `QuizScreen.tsx`, `QuestionCard.tsx`, `ResultsScreen.tsx` | Quiz emits `QuizResult { answers: number[]; score: number; total: number }` via router state to results, which validates it with `QuizResultSchema`. `quiz.ts` (pure): `isCorrect`, `scoreQuiz`, `skillsPracticed`, `encouragement`, `SKILL_LABELS` | M2, M4 |
| M11 | Debug mode | `src/ui/hooks/useDebug.ts` | `useDebug(): boolean` from `?debug=1`; M8 outlines boxes; screens personalize with `WORST_CASE_NAME` | M2, M8 |
| M12 | Content tests | `tests/content.test.ts` | Fails the build on any rule in section 8 | M1, M2, M4 |
| M13 | Asset scripts | `scripts/to-webp.ts`, `scripts/make-placeholders.ts` | `npm run assets`, `npm run placeholders` | — |
| M14 | Deployment | `amplify.yml`, `.github/workflows/ci.yml`, Amplify console | Build on push; SPA rewrite; branch password; PR previews | — |
| M15 | Story content | `src/content/*.json`, `public/stories/<id>/` | Two story files that pass M12 | M1, M13 |

## 6. Rendering spec

The book is a square spread scaled to the viewport. Bubble text is HTML positioned by percentage on top of
each panel image. M8 and M9 are the riskiest pieces.

**Book geometry**
- Spread is a 1:1 square, sized to `min(viewport height, viewport width) − margins`. On a landscape tablet the
  side margins hold the previous/next controls.
- Page is 1:2: two 1:1 panels stacked with no gap (gutters are drawn into the art).
- The cover is shown alone, centred, before the first spread. Opening it animates into the first spread.
- With an odd number of pages, the last spread gets a blank right page.

**Bubble overlay (M8)**

```tsx
<div className={styles.panel} style={{ position: 'relative', aspectRatio: '1 / 1', containerType: 'inline-size' }}>
  <img src={panel.image.src} alt={panel.image.alt} />
  {panel.bubbles.map(b => (
    <BubbleText key={b.id} text={b.text}
      style={{ left: `${b.box.x}%`, top: `${b.box.y}%`, width: `${b.box.width}%`, height: `${b.box.height}%` }} />
  ))}
</div>
```

- Font size is in container-query units (`cqw`), so text scales exactly with the panel.
- `useFitText` shrinks the font in steps until the text fits its box, down to a floor. It runs after
  `document.fonts.ready`, and again when the text or the container size changes.
- Text is centred horizontally and vertically. Boxes are the inner writable area of each drawn bubble.

**Page flip (M9)**
- Our own CSS 3D `rotateY` flip (decided in prompt 04; see docs/PROGRESS.md). `react-pageflip` was dropped:
  its last release was in 2022 and it depends on `page-flip@latest`, unpinned.
- One leaf, hinged at the spine, turns over the right half. Turning forward rotates it 0° → −180°, turning
  back −180° → 0°. The closed book is the same model with the cover on the right and the spread shifted
  left by a quarter, so opening the cover uses the same turn.
- Input: arrow keys, swipe, and the previous/next buttons in the side margins. Input is ignored mid-turn.
  `prefers-reduced-motion` makes the turn instant.

**Loading**
- Panels are WebP. The next spread's 4 images are preloaded, so a flip never shows a blank page.
- The cover shows a loading state until its image has loaded.

**Debug mode (M11, `?debug=1`)** outlines every bubble box with its id and uses `WORST_CASE_NAME`
(`WWWWWWWWWWWW`), to check coordinates and text length by eye.

**Dev playground (dev builds only)** `?playground=panels` and `?playground=book` render placeholder content
outside the app flow, for building M8 and M9 before the app shell exists. They are never included in
production builds.

## 7. Tech stack and repo layout

One Vite + React + TypeScript repo. `src/domain/` has no React imports, so M1–M3 are plain functions that are
easy to test and could later move to a server.

| Concern | Choice |
| --- | --- |
| Build | Vite + TypeScript |
| UI | React 18.3 (no longer pinned by the page flip; may move to 19) |
| Routing | React Router (latest, declarative mode with `BrowserRouter`) |
| Validation | zod |
| Page flip | Own CSS 3D `rotateY` flip (no library) |
| Styling | CSS Modules + `src/ui/theme.css` |
| Font | `@fontsource/comic-neue` |
| Tests | Vitest + React Testing Library + jsdom |
| Lint/format | ESLint (flat config) + Prettier |
| Scripts | `tsx` to run TypeScript scripts, `sharp` for images (dev dependencies) |
| CI | GitHub Actions: lint, typecheck, test, build |
| Hosting | AWS Amplify Hosting |

```text
art/<story-id>/             # source PNGs (git-ignored)
public/
  stories/<story-id>/       # cover.webp, p1-top.webp, p1-bottom.webp, ...
scripts/                    # M13 to-webp.ts, make-placeholders.ts
src/
  domain/                   # M1 story.ts, M2 personalize.ts, M3 profile.ts
  content/                  # M4 index.ts, M15 <story-id>.json
  ui/
    App.tsx                 # M5
    theme.css
    profile/                # M3 ProfileProvider
    screens/                # M6 Welcome, M7 Bookshelf, M9 Reader, M10 Quiz + Results
    components/             # M7 BookCover, M8 PanelView + BubbleText, M9 Book + PageView, M10 QuestionCard
    hooks/                  # useFitText, usePreloadImages, useDebug
    dev/                    # playgrounds (dev only)
tests/content.test.ts       # M12
amplify.yml                 # M14
.github/workflows/ci.yml    # M14
```

State: the profile lives in a React context backed by `sessionStorage` (key `storybook.profile`). Quiz answers
stay in the quiz screen and pass to results via router state. No global store.

## 8. Content format and validation

A story is added by putting its art in `art/<story-id>/`, running `npm run assets`, and committing one JSON
file. The build fails if the file breaks any rule below.

**Art delivery**
- Panels: 1024 × 1024 PNG with empty bubbles, named `p<page>-top.png` and `p<page>-bottom.png`.
- Cover: 1024 × 2048 PNG named `cover.png`.
- Bubble boxes: x, y, width, height as percent of the panel (0–100), measured on the bubble's inner writable area.

**Validation rules (M12)**
1. The file parses against `StorySchema`.
2. Story ids are unique, and there is exactly one story per age range (6–8 and 9–12).
3. Every image `src` exists under `public/`.
4. Every bubble box stays inside 0–100 (`x + width ≤ 100`, `y + height ≤ 100`).
5. Bubble ids are unique within a story.
6. After `personalize` with `WORST_CASE_NAME`, each bubble's text length ≤ `maxChars`.
7. Each quiz has exactly 3 questions, and `correctIndex` points at an existing option.
8. No `{{…}}` token other than `{{name}}` appears anywhere.

## 9. Deployment

AWS Amplify Hosting builds and serves the site on every push to `main`, behind a password.

- **Build:** `amplify.yml` runs `npm ci`, `npm test`, `npm run build`; output `dist/`.
- **SPA rewrite:** non-file paths → `/index.html` (200), so `/read/moon-garden` survives a refresh. Set in the console.
- **Access:** Amplify access control (username/password) on `main`.
- **Previews:** pull request previews enabled, so each PR gets its own URL.

## 10. Risks and fallbacks

| Risk | Fallback | Module |
| --- | --- | --- |
| Page flip misbehaves on a device | Own CSS 3D flip, so it can be fixed in place; `prefers-reduced-motion` turns it off | M9 |
| Text overflows bubbles with long names | `maxChars` test, auto-shrink font, debug mode | M8, M11, M12 |
| Wrong bubble coordinates | Fix in JSON via debug mode, redeploy | M11, M15 |
| Art arrives late | Placeholder stories stay until real art lands | M13, M15 |
| Final art size differs from 1024 × 1024 | No code change while panels stay square; percent coordinates are size-independent | M8 |
| Investor opens on a phone | "Use a tablet or computer" screen | M5 |
| Slow Wi-Fi during demo | WebP, preload next spread, loading state on cover | M9, M13 |
