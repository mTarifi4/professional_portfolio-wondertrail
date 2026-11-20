# WonderTrail MVP: system design

The MVP is a static React web app on AWS Amplify. It shows two premade comic-style books personalized
with the child's name, then a short quiz. There is no backend, database, login or runtime AI.

## 1. Scope and assumptions

**Does**
- Child picks a story hero (avatar), enters a name (max 12 characters) and an age (6–12).
- Bookshelf shows 2 books (ages 6–8 and 9–12). The book matching the child's age is highlighted.
- The book opens as a two-page spread. Each page is one comic image with its panels drawn in.
- Speech-bubble text is rendered on top of the art, either inside an empty drawn bubble or on a white patch
  that hides dialogue printed in the art. `{{name}}` is replaced with the child's name.
- Separate quiz screen: 3 multiple-choice questions, one attempt each, explanation shown, then a score.
- Designed for desktop and tablet in landscape. Phones and portrait tablets see a short warning ("works best on a
  tablet or computer" / "turn your tablet sideways") that fades after 4 seconds or on "Continue anyway"; the app
  underneath stacks into one column on narrow screens.
- Shared as a password-protected link.

**Does not:** live AI, narration, accounts, saved progress, analytics, interests, branching, multiple languages,
a layout designed for phones or portrait (narrow screens only get a stacked fallback).

**Fixed assumptions**

| Item | Value |
| --- | --- |
| Brand | WonderTrail |
| Page image | One WebP per page, any size; every page of a story has the same size (about 3:4 today) |
| Spread | 2 pages side by side, so twice as wide as one page |
| Cover | One per book, any portrait size; shown in the page's shape |
| Bubble coordinates | Percent of the page image (0–100), top-left origin |
| Name | Letters, spaces, hyphens, apostrophes; 1–12 chars; first letter capitalised; no word filter |
| Fonts | Nunito for the app, Comic Neue for bubble text; both self-hosted via `@fontsource` |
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
  id: string;                              // URL slug, e.g. 'cookie-crusader'
  title: string;
  description: string;                     // one sentence for the bookshelf
  ageRange: { min: number; max: number };  // 6–8 or 9–12
  skills: Skill[];
  cover: ImageAsset;
  pages: Page[];                           // reading order, at least 1
  quiz: Quiz;
}

export interface Page {
  id: string;
  image: ImageAsset;                       // the whole comic page, panels drawn in
  bubbles: SpeechBubble[];                 // 0..n
}

export interface ImageAsset {
  src: string;                             // '/stories/cookie-crusader/page-1.webp'
  alt: string;
  width: number;                           // source px, used for aspect ratio only
  height: number;
}

export type BubbleMode =
  | 'inside'                               // empty bubble drawn in the art; text sits inside it
  | 'cover'                                // dialogue printed in the art; a white patch hides it
  | 'caption';                             // rectangular narration box

export interface SpeechBubble {
  id: string;
  mode: BubbleMode;
  box: { x: number; y: number; width: number; height: number }; // % of the page, 0–100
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

export interface ChildProfile { name: string; age: number; avatarId: string }
```

Example story file, trimmed to one page and one question:

```json
{
  "id": "cookie-crusader",
  "title": "Cookie Scout",
  "description": "Join a masked kitchen hero to make chocolate cookies and learn safe baking steps.",
  "ageRange": { "min": 6, "max": 8 },
  "skills": ["literacy", "stem", "sel"],
  "cover": { "src": "/stories/cookie-crusader/cover.webp", "alt": "A smiling red panda hero wearing a red cape and blue mask.", "width": 896, "height": 1200 },
  "pages": [
    {
      "id": "p1",
      "image": { "src": "/stories/cookie-crusader/page-1.webp", "alt": "A masked red panda hero prepares a cookie mission.", "width": 896, "height": 1200 },
      "bubbles": [
        { "id": "cookie-p1-b1", "mode": "cover", "box": { "x": 7.5, "y": 5.6, "width": 29.8, "height": 15.3 }, "text": "Emergency, {{name}}! The Realm needs chocolate cookies.", "maxChars": 75 }
      ]
    }
  ],
  "quiz": {
    "questions": [
      { "id": "cookie-q1", "prompt": "What mission did {{name}} and Cookie Scout take on?", "options": ["Baking chocolate cookies", "Building a treehouse", "Finding a lost letter"], "correctIndex": 0, "skill": "literacy", "explanation": "The heroes teamed up to bake fresh chocolate cookies." }
    ]
  }
}
```

## 5. Modules and contracts

Once M1 and a story file are merged, every other piece can be built against them.

| # | Module | Main files | Contract | Depends on |
| --- | --- | --- | --- | --- |
| M1 | Story schema | `src/domain/story.ts` | `StorySchema` (zod) + inferred `Story`, `Page`, `SpeechBubble`, `BubbleMode`, `ImageAsset`, `Quiz`, `QuizQuestion`, `Skill` | — |
| M2 | Personalization | `src/domain/personalize.ts` | `personalize(story, child): Story`, pure, replaces `{{name}}` in bubbles, prompts, options, explanations. Exports `NAME_TOKEN`, `WORST_CASE_NAME` | M1 |
| M3 | Profile | `src/domain/profile.ts`, `src/ui/profile/ProfileProvider.tsx`, `useProfile.ts` | `ChildProfileSchema`; `validateName(raw)` and `validateAge(raw)` return `{ ok: true, value } \| { ok: false, error }`; `useProfile() → { profile, setProfile, clear }` backed by `sessionStorage`; `useRequiredProfile() → ChildProfile` for screens behind `RequireProfile` | — |
| M4 | Content loader | `src/content/index.ts` | `stories: Story[]` (sorted by `ageRange.min`), `getStory(id): Story \| undefined`; parses each JSON with `StorySchema` | M1 |
| M5 | App shell | `src/ui/App.tsx`, `AppRoutes.tsx`, `RequireProfile.tsx`, `ScreenSizeGate.tsx` | Routes from section 3; redirect to `/` without profile; phone / portrait warning that fades over the app | M3 |
| M6 | Welcome screen | `src/ui/screens/WelcomeScreen.tsx`, `src/content/avatars.ts` | Hero picker, name, age → `setProfile` → navigate `/shelf` | M3, M5 |
| M7 | Bookshelf | `src/ui/screens/BookshelfScreen.tsx`, `BookCover.tsx`, `CoverArt.tsx` | Lists `stories`; highlights the `ageRange` match; links to `/read/:id` | M3, M4 |
| M8 | Page renderer | `PageView.tsx`, `BubbleText.tsx`, `useFitText.ts` | `<PageView page={Page \| null} debug?={boolean} />`: page art + positioned, auto-fitting text styled by bubble mode | M1 |
| M9 | Book reader | `src/ui/screens/ReaderScreen.tsx`, `Book.tsx`, `PageView.tsx`, `usePreloadImages.ts`, `usePersonalizedStory.ts` | `<Book story={Story} readerName={string} onFinish={() => void} />`: cover, spreads, page flip, preload. `usePersonalizedStory(id)` and `useReaderName()` are shared with the quiz | M2, M4, M8 |
| M10 | Quiz and results | `src/domain/quiz.ts`, `QuizScreen.tsx`, `QuestionCard.tsx`, `ResultsScreen.tsx` | Quiz emits `QuizResult { answers: number[]; score: number; total: number }` via router state to results, which validates it with `QuizResultSchema`. `quiz.ts` (pure): `isCorrect`, `scoreQuiz`, `skillsPracticed`, `encouragement`, `SKILL_LABELS` | M2, M4 |
| M11 | Debug mode | `src/ui/hooks/useDebug.ts` | `useDebug(): boolean` from `?debug=1`; M8 outlines boxes; screens personalize with `WORST_CASE_NAME` | M2, M8 |
| M12 | Content tests | `tests/content.test.ts` | Fails the build on any rule in section 8 | M1, M2, M4 |
| M13 | Asset scripts | `scripts/to-webp.ts`, `scripts/make-placeholders.ts` | `npm run assets` (cover + `page-<n>` art → WebP), `npm run placeholders` | — |
| M14 | Deployment | `amplify.yml`, `.github/workflows/ci.yml`, Amplify console | Build on push; SPA rewrite; branch password; PR previews | — |
| M15 | Story content | `src/content/*.json`, `public/stories/<id>/` | Two story files that pass M12 | M1, M13 |

## 6. Rendering spec

The book is a spread of two full comic pages scaled to the reading room. Bubble text is HTML positioned by
percentage on top of each page image. M8 and M9 are the riskiest pieces.

**Book geometry**
- A page has the shape of its art (every page of a story is the same size, rule 9); a spread is two pages wide.
- The spread is as large as fits the room under a label row and above the controls, capped at 960 px wide.
- The cover is shown alone, centred, before the first spread, with "A WonderTrail original", the title,
  "Featuring {name}" and the age range set over it. Opening it turns into the first spread.
- With an odd number of pages, the last spread gets a blank right page.
- Below the book: a back arrow, one dot per view, and one gold button that reads "Open the book",
  "Turn the page" or "Finish".

**Bubble overlay (M8)**

```tsx
<div className={styles.page} style={{ aspectRatio: `${image.width} / ${image.height}` }}>
  <img src={page.image.src} alt={page.image.alt} />
  {page.bubbles.map((bubble) => <BubbleText key={bubble.id} bubble={bubble} />)}
</div>
```

- The page has `container-type: inline-size`; font size is in `cqw`, so text scales exactly with the page.
- `BubbleText` is placed by `left/top/width/height` in percent. `mode` sets its backing: none for `inside`,
  a white rounded patch for `cover`, a pale yellow box with left-aligned text for `caption`.
- `useFitText` shrinks the font from 4cqw in 0.125 steps until the text fits its box, down to 1.75cqw. It
  runs after `document.fonts.ready`, and again when the text or the container size changes.
- Text is Comic Neue bold, centred both ways (left-aligned in captions).

**Page flip (M9)**
- Our own CSS 3D `rotateY` flip (decided in prompt 04; see docs/PROGRESS.md). `react-pageflip` was dropped:
  its last release was in 2022 and it depends on `page-flip@latest`, unpinned.
- One leaf, hinged at the spine, turns over the right half. Turning forward rotates it 0° → −180°, turning
  back −180° → 0°. The closed book is the same model with the cover on the right and the spread shifted
  left by a quarter, so opening the cover uses the same turn.
- Input: arrow keys, swipe, and the buttons below the book. Input is ignored mid-turn.
  `prefers-reduced-motion` makes the turn instant.

**Loading**
- Pages are WebP (about 150 KB each). The next spread's 2 images are preloaded, so a flip never shows a blank page.
- The cover shows a loading state until its image has loaded.

**Debug mode (M11, `?debug=1`)** outlines every bubble box with its id and uses `WORST_CASE_NAME`
(`WWWWWWWWWWWW`), to check coordinates and text length by eye.

**Dev playground (dev builds only)** `?playground=pages` and `?playground=book` render every story's pages
and the book outside the app flow. They are never included in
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
art/<story-id>/             # source art: cover + page-<n> PNG/JPEG (git-ignored)
public/
  avatars/                  # story heroes for the welcome picker
  stories/<story-id>/       # cover.webp, page-1.webp, page-2.webp, ...
scripts/                    # M13 to-webp.ts, make-placeholders.ts
src/
  domain/                   # M1 story.ts, M2 personalize.ts, M3 profile.ts
  content/                  # M4 index.ts, M15 <story-id>.json, avatars.ts
  ui/
    App.tsx                 # M5
    theme.css
    profile/                # M3 ProfileProvider
    screens/                # M6 Welcome, M7 Bookshelf, M9 Reader, M10 Quiz + Results
    components/             # M7 BookCover + CoverArt, M8 PageView + BubbleText, M9 Book, M10 QuestionCard,
                            # shared SiteHeader, BrandMark, Icon
    hooks/                  # useFitText, usePreloadImages, useDebug, useReaderName, usePersonalizedStory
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
- Pages: one image per page, PNG or JPEG, named `page-1`, `page-2`, … with no gaps. All pages the same size.
- Cover: `cover.png`, `cover.jpg` or `cover.svg`, portrait.
- `npm run assets -- <story-id>` checks the above and writes WebP files, printing each one's pixel size.
- Bubble boxes: x, y, width, height as percent of the page (0–100). For `inside` bubbles, measure the empty
  bubble's inner writable area; for `cover` bubbles, the printed dialogue to hide.

**Validation rules (M12)**
1. The file parses against `StorySchema`.
2. Story ids are unique, and there is exactly one story per age range (6–8 and 9–12).
3. Every image `src` exists under `public/`.
4. Every bubble box stays inside 0–100 (`x + width ≤ 100`, `y + height ≤ 100`).
5. Bubble ids are unique within a story.
6. After `personalize` with `WORST_CASE_NAME`, each bubble's text length ≤ `maxChars`.
7. Each quiz has exactly 3 questions, and `correctIndex` points at an existing option.
8. No `{{…}}` token other than `{{name}}` appears anywhere.
9. Every page of a story has the same pixel size, so the halves of a spread line up.

## 9. Deployment

AWS Amplify Hosting builds and serves the site on every push to `main`, behind a password.

- **Build:** `amplify.yml` runs `npm ci`, `npm test`, `npm run build`; output `dist/`.
- **SPA rewrite:** non-file paths → `/index.html` (200), so `/read/cookie-crusader` survives a refresh. Set in the console.
- **Access:** Amplify access control (username/password) on `main`.
- **Previews:** pull request previews enabled, so each PR gets its own URL.

## 10. Risks and fallbacks

| Risk | Fallback | Module |
| --- | --- | --- |
| Page flip misbehaves on a device | Own CSS 3D flip, so it can be fixed in place; `prefers-reduced-motion` turns it off | M9 |
| Text overflows bubbles with long names | `maxChars` test, auto-shrink font, debug mode | M8, M11, M12 |
| Wrong bubble coordinates | Fix in JSON via debug mode, redeploy | M11, M15 |
| Art arrives late | `npm run placeholders` draws grey stand-in pages from a `placeholder-*.json` story | M13, M15 |
| New art has a different page size | No code change: the book takes the page shape from the art; percent coordinates are size-independent | M8, M9 |
| Investor opens on a phone | Brief "works best on a tablet or computer" warning, then a one-column layout | M5 |
| Slow Wi-Fi during demo | WebP, preload next spread, loading state on cover | M9, M13 |
