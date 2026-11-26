export interface Avatar {
  id: string;
  name: string;
  image: { src: string; alt: string; width: number; height: number };
}

/** The story heroes a child can pick on the welcome screen. The first is the default. */
export const avatars: readonly [Avatar, ...Avatar[]] = [
  {
    id: 'red-panda',
    name: 'Cookie Scout',
    image: {
      src: '/avatars/red-panda.webp',
      alt: 'A smiling red panda hero wearing a red cape and blue mask',
      width: 896,
      height: 1200,
    },
  },
];

/** The avatar with this id, or the default one if the id is unknown (e.g. an old saved profile). */
export function getAvatar(id: string): Avatar {
  return avatars.find((avatar) => avatar.id === id) ?? avatars[0];
}
