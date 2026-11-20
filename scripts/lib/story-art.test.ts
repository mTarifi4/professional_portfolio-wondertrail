// @vitest-environment node
import { mkdir, mkdtemp, readdir, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import sharp from 'sharp';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { classifyArtFile, convertStoryArt } from './story-art.ts';

describe('classifyArtFile', () => {
  it.each([
    ['cover.png', { kind: 'cover' }],
    ['cover.jpeg', { kind: 'cover' }],
    ['cover.svg', { kind: 'cover' }],
    ['page-1.jpg', { kind: 'page', number: 1 }],
    ['page-12.png', { kind: 'page', number: 12 }],
  ])('recognises %s', (file, art) => {
    expect(classifyArtFile(file)).toEqual(art);
  });

  it.each(['Page-1.png', 'page-0.png', 'page-1.svg', 'p1-top.png', 'cover.gif'])(
    'does not recognise %s',
    (file) => {
      expect(classifyArtFile(file)).toBeUndefined();
    },
  );
});

describe('convertStoryArt', () => {
  let workDir: string;
  let artDir: string;
  let outDir: string;

  async function writeImage(file: string, width: number, height: number) {
    const image = sharp({ create: { width, height, channels: 3, background: '#888888' } });
    await (file.endsWith('.png') ? image.png() : image.jpeg()).toFile(path.join(artDir, file));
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

  it('converts a cover and same-sized pages to WebP and reports their sizes', async () => {
    await writeImage('cover.jpg', 600, 800);
    await writeImage('page-1.jpeg', 300, 400);
    await writeImage('page-2.png', 300, 400);

    const converted = await convertStoryArt(artDir, outDir);

    expect(converted.map((c) => [path.basename(c.file), c.width, c.height])).toEqual([
      ['cover.webp', 600, 800],
      ['page-1.webp', 300, 400],
      ['page-2.webp', 300, 400],
    ]);
    expect(converted.every((c) => c.bytes > 0)).toBe(true);
    expect((await sharp(path.join(outDir, 'page-1.webp')).metadata()).format).toBe('webp');
  });

  it('names a page whose size differs and writes nothing', async () => {
    await writeImage('cover.jpg', 300, 400);
    await writeImage('page-1.jpg', 300, 400);
    await writeImage('page-2.jpg', 310, 400);

    await expect(convertStoryArt(artDir, outDir)).rejects.toThrow(
      'page-2.jpg: is 310 × 400 px, but page-1.jpg is 300 × 400 px',
    );
    await expect(readdir(outDir)).rejects.toThrow();
  });

  it('reports a missing cover, a gap in the pages and unexpected names together', async () => {
    await writeImage('page-1.jpg', 300, 400);
    await writeImage('page-3.jpg', 300, 400);
    await writeImage('p1-top.png', 300, 300);

    await expect(convertStoryArt(artDir, outDir)).rejects.toThrow(
      /p1-top\.png: unexpected name.*\n\s+the cover is missing\n\s+page-2 is missing/,
    );
  });

  it('rejects a page delivered twice', async () => {
    await writeImage('cover.jpg', 300, 400);
    await writeImage('page-1.jpg', 300, 400);
    await writeImage('page-1.png', 300, 400);

    await expect(convertStoryArt(artDir, outDir)).rejects.toThrow(
      'page-1.png: page 1 is delivered twice',
    );
  });

  it('explains a missing art folder', async () => {
    await expect(convertStoryArt(path.join(workDir, 'nope'), outDir)).rejects.toThrow(
      /No art folder found/,
    );
  });
});
