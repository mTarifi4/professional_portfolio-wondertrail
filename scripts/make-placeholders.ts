import { mkdir, readdir, readFile } from 'node:fs/promises';
import path from 'node:path';
import sharp from 'sharp';
import {
  StorySchema,
  type BubbleBox,
  type ImageAsset,
  type Page,
  type Story,
} from '../src/domain/story.ts';
import { WEBP_QUALITY } from './lib/story-art.ts';

const root = path.resolve(import.meta.dirname, '..');
const contentDir = path.join(root, 'src', 'content');
const publicDir = path.join(root, 'public');
const PLACEHOLDER_FILE = /^placeholder-.+\.json$/;

const BACKGROUND = '#d4d4d4';
const INK = '#555555';
// Bubble boxes in the JSON are the inner writable area; the drawn bubble is this many percent larger
// on every side, like the margin inside a real hand-drawn bubble.
const BUBBLE_PADDING = 2.5;
const TITLE_LINE_LENGTH = 14;

function escapeXml(text: string): string {
  return text.replace(/[<>&'"]/g, (char) => `&#${char.charCodeAt(0)};`);
}

function wrapWords(text: string, lineLength: number): string[] {
  const lines: string[] = [];
  for (const word of text.split(' ')) {
    const last = lines.at(-1);
    if (last !== undefined && `${last} ${word}`.length <= lineLength) {
      lines[lines.length - 1] = `${last} ${word}`;
    } else {
      lines.push(word);
    }
  }
  return lines;
}

function bubbleRect(box: BubbleBox, image: ImageAsset): string {
  const clamp = (percent: number) => Math.min(100, Math.max(0, percent)) / 100;
  const left = clamp(box.x - BUBBLE_PADDING) * image.width;
  const top = clamp(box.y - BUBBLE_PADDING) * image.height;
  const width = clamp(box.x + box.width + BUBBLE_PADDING) * image.width - left;
  const height = clamp(box.y + box.height + BUBBLE_PADDING) * image.height - top;
  return `<rect x="${left}" y="${top}" width="${width}" height="${height}" rx="36"
    fill="#ffffff" stroke="${INK}" stroke-width="5" />`;
}

function svgImage(image: ImageAsset, body: string): Buffer {
  const { width, height } = image;
  return Buffer.from(
    `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}">
      <rect width="100%" height="100%" fill="${BACKGROUND}" stroke="${INK}" stroke-width="12" />
      <g font-family="Helvetica, Arial, sans-serif" fill="${INK}" text-anchor="middle">${body}</g>
    </svg>`,
  );
}

function coverSvg(story: Story): Buffer {
  const { width, height } = story.cover;
  // Font sizes follow the image width so any cover size gets the same layout.
  const titleSize = Math.round(width * 0.1);
  const labelSize = Math.round(width * 0.045);
  const titleLines = wrapWords(story.title, TITLE_LINE_LENGTH)
    .map(
      (line, i) => `<text x="${width / 2}" y="${height * 0.3 + i * titleSize * 1.2}"
      font-size="${titleSize}" font-weight="bold">${escapeXml(line)}</text>`,
    )
    .join('');
  const label = `<text x="${width / 2}" y="${height * 0.92}" font-size="${labelSize}">${escapeXml(
    `${story.id} · cover`,
  )}</text>`;
  return svgImage(story.cover, titleLines + label);
}

function pageSvg(storyId: string, page: Page): Buffer {
  const { image } = page;
  const bubbles = page.bubbles.map((bubble) => bubbleRect(bubble.box, image)).join('');
  const label = `<text x="${image.width / 2}" y="${image.height * 0.95}"
    font-size="${Math.round(image.width * 0.05)}">${escapeXml(`${storyId} · ${page.id}`)}</text>`;
  return svgImage(image, bubbles + label);
}

async function writeWebp(image: ImageAsset, svg: Buffer): Promise<void> {
  const outFile = path.join(publicDir, image.src);
  await mkdir(path.dirname(outFile), { recursive: true });
  await sharp(svg).webp({ quality: WEBP_QUALITY }).toFile(outFile);
  console.log(path.relative(root, outFile));
}

async function makePlaceholderArt(story: Story): Promise<void> {
  await writeWebp(story.cover, coverSvg(story));
  for (const page of story.pages) {
    await writeWebp(page.image, pageSvg(story.id, page));
  }
}

const files = (await readdir(contentDir)).filter((file) => PLACEHOLDER_FILE.test(file)).sort();
if (files.length === 0) {
  console.error(`No placeholder-*.json stories found in ${path.relative(root, contentDir)}`);
  process.exit(1);
}
for (const file of files) {
  const json: unknown = JSON.parse(await readFile(path.join(contentDir, file), 'utf8'));
  await makePlaceholderArt(StorySchema.parse(json));
}
