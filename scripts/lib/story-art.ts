import { mkdir, readdir } from 'node:fs/promises';
import path from 'node:path';
import sharp from 'sharp';

export const WEBP_QUALITY = 82;

export interface ConvertedFile {
  file: string;
  bytes: number;
  width: number;
  height: number;
}

export type ArtFile = { kind: 'cover' } | { kind: 'page'; number: number };

const COVER_FILE = /^cover\.(png|jpe?g|svg)$/;
const PAGE_FILE = /^page-([1-9]\d*)\.(png|jpe?g)$/;
const ART_EXTENSION = /\.(png|jpe?g|svg)$/i;

/** What a delivered art file is, or `undefined` if its name does not follow the convention. */
export function classifyArtFile(fileName: string): ArtFile | undefined {
  if (COVER_FILE.test(fileName)) return { kind: 'cover' };
  const page = PAGE_FILE.exec(fileName);
  return page?.[1] ? { kind: 'page', number: Number(page[1]) } : undefined;
}

async function listArt(artDir: string): Promise<string[]> {
  try {
    const entries = await readdir(artDir);
    return entries.filter((file) => ART_EXTENSION.test(file)).sort();
  } catch {
    throw new Error(`No art folder found at ${artDir}`);
  }
}

async function findProblems(artDir: string, files: string[]): Promise<string[]> {
  const problems: string[] = [];
  const pages = new Map<number, string>();
  let covers = 0;
  for (const file of files) {
    const art = classifyArtFile(file);
    if (!art) {
      problems.push(`${file}: unexpected name; use cover.<png|jpg|svg> or page-<n>.<png|jpg>`);
    } else if (art.kind === 'cover') {
      covers += 1;
    } else if (pages.has(art.number)) {
      problems.push(`${file}: page ${art.number} is delivered twice`);
    } else {
      pages.set(art.number, file);
    }
  }
  if (covers !== 1) {
    problems.push(covers === 0 ? 'the cover is missing' : 'there is more than one cover');
  }
  if (pages.size === 0) {
    problems.push('there are no page-<n> images');
  }
  for (let number = 1; number <= Math.max(0, ...pages.keys()); number++) {
    if (!pages.has(number)) problems.push(`page-${number} is missing`);
  }

  // Both pages of a spread are drawn the same size, so every page must match the first.
  const ordered = [...pages.entries()].sort(([a], [b]) => a - b).map(([, file]) => file);
  const [first, ...rest] = ordered;
  if (first) {
    const expected = await sharp(path.join(artDir, first)).metadata();
    for (const file of rest) {
      const { width, height } = await sharp(path.join(artDir, file)).metadata();
      if (width !== expected.width || height !== expected.height) {
        problems.push(
          `${file}: is ${width} × ${height} px, but ${first} is ${expected.width} × ${expected.height} px`,
        );
      }
    }
  }
  return problems;
}

/**
 * Converts a story's cover and page art in `artDir` to WebP in `outDir`. Every file is checked
 * before any is written, so a bad delivery never leaves a half-converted story behind.
 */
export async function convertStoryArt(artDir: string, outDir: string): Promise<ConvertedFile[]> {
  const files = await listArt(artDir);
  if (files.length === 0) {
    throw new Error(`No PNG, JPEG or SVG files found in ${artDir}`);
  }
  const problems = await findProblems(artDir, files);
  if (problems.length > 0) {
    throw new Error(`Art in ${artDir} is not ready:\n  ${problems.join('\n  ')}`);
  }

  await mkdir(outDir, { recursive: true });
  const converted: ConvertedFile[] = [];
  for (const file of files) {
    const outFile = path.join(outDir, file.replace(ART_EXTENSION, '.webp'));
    const info = await sharp(path.join(artDir, file))
      .webp({ quality: WEBP_QUALITY })
      .toFile(outFile);
    converted.push({ file: outFile, bytes: info.size, width: info.width, height: info.height });
  }
  return converted;
}
