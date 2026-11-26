import type { Story } from '../story';

function pageImage(page: string) {
  return {
    src: `/stories/test-story/${page}.webp`,
    alt: `Test page ${page}`,
    width: 900,
    height: 1200,
  };
}

export const validStory: Story = {
  id: 'test-story',
  title: 'The Test Story',
  description: 'A short story used by the tests.',
  ageRange: { min: 6, max: 8 },
  skills: ['vocabulary', 'stem'],
  cover: {
    src: '/stories/test-story/cover.webp',
    alt: 'A test cover',
    width: 900,
    height: 1200,
  },
  pages: [
    {
      id: 'p1',
      image: pageImage('page-1'),
      bubbles: [
        {
          id: 'p1-b1',
          mode: 'inside',
          box: { x: 10, y: 10, width: 40, height: 20 },
          text: "Hi, I'm {{name}}!",
          maxChars: 40,
        },
      ],
    },
    {
      id: 'p2',
      image: pageImage('page-2'),
      bubbles: [
        {
          id: 'p2-b1',
          mode: 'cover',
          box: { x: 50, y: 60, width: 50, height: 40 },
          text: '{{name}}, look! {{name}} found a seed.',
          maxChars: 60,
        },
        {
          id: 'p2-b2',
          mode: 'caption',
          box: { x: 0, y: 0, width: 30, height: 15 },
          text: 'Wow!',
          maxChars: 10,
        },
      ],
    },
  ],
  quiz: {
    questions: [
      {
        id: 'q1',
        prompt: 'What did {{name}} find?',
        options: ['A seed', 'A rock', 'A shell'],
        correctIndex: 0,
        skill: 'vocabulary',
        explanation: '{{name}} found a seed on page 2.',
      },
      {
        id: 'q2',
        prompt: 'Where do seeds grow best?',
        options: ['In soil', 'In {{name}}’s pocket'],
        correctIndex: 0,
        skill: 'stem',
        explanation: 'Seeds need soil, water and light.',
      },
      {
        id: 'q3',
        prompt: 'How did the friends feel?',
        options: ['Happy', 'Sad', 'Angry', 'Sleepy'],
        correctIndex: 3,
        skill: 'sel',
        explanation: 'They yawned after a long day.',
      },
    ],
  },
};
