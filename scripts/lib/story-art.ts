import { mkdir, readdir } from 'node:fs/promises';
import path from 'node:path';
import sharp from 'sharp';

export const WEBP_QUALITY = 82;

export interface Size {
  width: number;
  height: number;
}

export interface ConvertedFile {
  file: string;
  bytes: number;
}

const COVER_FILE = 'cover.png';
const COVER_SIZE: Size = { width: 1024, height: 2048 };
const PANEL_FILE = /^p\d+-(top|bottom)\.png$/;
const PANEL_SIZE: Size = { width: 1024, height: 1024 };

/** The pixel size a delivered art file must have, or `undefined` if its name is not recognised. */
export function expectedSize(fileName: string): Size | undefined {
  if (fileName === COVER_FILE) return COVER_SIZE;
  if (PANEL_FILE.test(fileName)) return PANEL_SIZE;
  return undefined;
}

async function listPngs(artDir: string): Promise<string[]> {
  try {
    const entries = await readdir(artDir);
    return entries.filter((file) => file.toLowerCase().endsWith('.png')).sort();
  } catch {
    throw new Error(`No art folder found at ${artDir}`);
  }
}

async function findProblems(artDir: string, pngs: string[]): Promise<string[]> {
  const problems: string[] = [];
  if (!pngs.includes(COVER_FILE)) {
    problems.push(`${COVER_FILE} is missing`);
  }
  for (const file of pngs) {
    const expected = expectedSize(file);
    if (!expected) {
      problems.push(
        `${file}: unexpected name; use ${COVER_FILE}, p<page>-top.png or p<page>-bottom.png`,
      );
      continue;
    }
    const { width, height } = await sharp(path.join(artDir, file)).metadata();
    if (width !== expected.width || height !== expected.height) {
      problems.push(
        `${file}: is ${width} × ${height} px, expected ${expected.width} × ${expected.height} px`,
      );
    }
  }
  return problems;
}

/**
 * Converts every PNG in `artDir` to WebP in `outDir`. All files are checked before any is written,
 * so a bad delivery never leaves a half-converted story behind.
 */
export async function convertStoryArt(artDir: string, outDir: string): Promise<ConvertedFile[]> {
  const pngs = await listPngs(artDir);
  if (pngs.length === 0) {
    throw new Error(`No PNG files found in ${artDir}`);
  }
  const problems = await findProblems(artDir, pngs);
  if (problems.length > 0) {
    throw new Error(`Art in ${artDir} is not ready:\n  ${problems.join('\n  ')}`);
  }

  await mkdir(outDir, { recursive: true });
  const converted: ConvertedFile[] = [];
  for (const file of pngs) {
    const outFile = path.join(outDir, file.replace(/\.png$/, '.webp'));
    const info = await sharp(path.join(artDir, file))
      .webp({ quality: WEBP_QUALITY })
      .toFile(outFile);
    converted.push({ file: outFile, bytes: info.size });
  }
  return converted;
}
