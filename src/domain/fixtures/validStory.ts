import type { Story } from '../story';

function panelImage(page: string, position: 'top' | 'bottom') {
  return {
    src: `/stories/test-story/${page}-${position}.webp`,
    alt: `Test panel ${page} ${position}`,
    width: 1024,
    height: 1024,
  };
}

export const validStory: Story = {
  id: 'test-story',
  title: 'The Test Story',
  ageRange: { min: 6, max: 8 },
  skills: ['vocabulary', 'stem'],
  cover: {
    src: '/stories/test-story/cover.webp',
    alt: 'A test cover',
    width: 1024,
    height: 2048,
  },
  pages: [
    {
      id: 'p1',
      panels: [
        {
          image: panelImage('p1', 'top'),
          bubbles: [
            {
              id: 'p1-top-1',
              box: { x: 10, y: 10, width: 40, height: 20 },
              text: "Hi, I'm {{name}}!",
              maxChars: 40,
            },
          ],
        },
        { image: panelImage('p1', 'bottom'), bubbles: [] },
      ],
    },
    {
      id: 'p2',
      panels: [
        {
          image: panelImage('p2', 'top'),
          bubbles: [
            {
              id: 'p2-top-1',
              box: { x: 50, y: 60, width: 50, height: 40 },
              text: '{{name}}, look! {{name}} found a seed.',
              maxChars: 60,
            },
          ],
        },
        {
          image: panelImage('p2', 'bottom'),
          bubbles: [
            {
              id: 'p2-bottom-1',
              box: { x: 0, y: 0, width: 30, height: 15 },
              text: 'Wow!',
              maxChars: 10,
            },
          ],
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
