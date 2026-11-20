import path from 'node:path';
import { StorySchema } from '../src/domain/story.ts';
import { convertStoryArt } from './lib/story-art.ts';

const root = path.resolve(import.meta.dirname, '..');
const storyId = process.argv[2];

// Reusing the schema's slug rule also stops ids like `../x` from escaping the art folder.
if (!storyId || !StorySchema.shape.id.safeParse(storyId).success) {
  console.error('Usage: npm run assets -- <story-id>   (a slug such as moon-garden)');
  process.exit(1);
}

try {
  const converted = await convertStoryArt(
    path.join(root, 'art', storyId),
    path.join(root, 'public', 'stories', storyId),
  );
  for (const { file, bytes, width, height } of converted) {
    console.log(
      `${path.relative(root, file)}  ${width} × ${height}  ${Math.round(bytes / 1024)} KB`,
    );
  }
} catch (error) {
  console.error(error instanceof Error ? error.message : error);
  process.exit(1);
}
