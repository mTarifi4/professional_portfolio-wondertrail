// @vitest-environment node
import { mkdir, mkdtemp, readdir, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import sharp from 'sharp';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { convertStoryArt, expectedSize } from './story-art.ts';

describe('expectedSize', () => {
  it.each([
    ['cover.png', { width: 1024, height: 2048 }],
    ['p1-top.png', { width: 1024, height: 1024 }],
    ['p12-bottom.png', { width: 1024, height: 1024 }],
  ])('knows the size of %s', (file, size) => {
    expect(expectedSize(file)).toEqual(size);
  });

  it.each(['P1-top.png', 'p1-middle.png', 'p1.png', 'cover.jpg'])(
    'does not recognise %s',
    (file) => {
      expect(expectedSize(file)).toBeUndefined();
    },
  );
});

describe('convertStoryArt', () => {
  let workDir: string;
  let artDir: string;
  let outDir: string;

  async function writePng(file: string, width: number, height: number) {
    await sharp({ create: { width, height, channels: 3, background: '#888888' } })
      .png()
      .toFile(path.join(artDir, file));
  }

  beforeEach(async () => {
    workDir = await mkdtemp(path.join(tmpdir(), 'story-art-'));
    artDir = path.join(workDir, 'art');
    outDir = path.join(workDir, 'out');
    await mkdir(artDir);
  });

  afterEach(async () => {
    await rm(workDir, { recursive: true, force: true });
  });

  it('converts correctly sized art to WebP', async () => {
    await writePng('cover.png', 1024, 2048);
    await writePng('p1-top.png', 1024, 1024);
    await writePng('p1-bottom.png', 1024, 1024);

    const converted = await convertStoryArt(artDir, outDir);

    expect(converted.map((c) => path.basename(c.file))).toEqual([
      'cover.webp',
      'p1-bottom.webp',
      'p1-top.webp',
    ]);
    expect(converted.every((c) => c.bytes > 0)).toBe(true);
    const meta = await sharp(path.join(outDir, 'p1-top.webp')).metadata();
    expect(meta).toMatchObject({ format: 'webp', width: 1024, height: 1024 });
  });

  it('names every wrong-sized file and writes nothing', async () => {
    await writePng('cover.png', 1024, 1024);
    await writePng('p1-top.png', 1000, 1024);
    await writePng('p1-bottom.png', 1024, 1024);

    await expect(convertStoryArt(artDir, outDir)).rejects.toThrow(
      /cover\.png: is 1024 × 1024 px, expected 1024 × 2048 px\n\s+p1-top\.png: is 1000 × 1024 px/,
    );
    await expect(readdir(outDir)).rejects.toThrow();
  });

  it('rejects unexpected file names and a missing cover', async () => {
    await writePng('page1.png', 1024, 1024);

    await expect(convertStoryArt(artDir, outDir)).rejects.toThrow(
      /cover\.png is missing\n\s+page1\.png: unexpected name/,
    );
  });

  it('explains a missing art folder', async () => {
    await expect(convertStoryArt(path.join(workDir, 'nope'), outDir)).rejects.toThrow(
      /No art folder found/,
    );
  });
});
