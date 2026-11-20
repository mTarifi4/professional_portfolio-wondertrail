import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import type { SpeechBubble } from '../../domain/story';
import { BubbleText } from './BubbleText';

const bubble: SpeechBubble = {
  id: 'p1-top-1',
  mode: 'inside',
  box: { x: 12.5, y: 8, width: 40, height: 22 },
  text: 'Hello, Ava!',
  maxChars: 30,
};

describe('BubbleText', () => {
  it('positions itself by the box percentages', () => {
    render(<BubbleText bubble={bubble} />);
    expect(screen.getByTestId('bubble-p1-top-1')).toHaveStyle({
      left: '12.5%',
      top: '8%',
      width: '40%',
      height: '22%',
    });
  });

  it('shows the text it is given', () => {
    render(<BubbleText bubble={bubble} />);
    expect(screen.getByText('Hello, Ava!')).toBeInTheDocument();
  });

  it('hides the outline and id outside debug mode', () => {
    render(<BubbleText bubble={bubble} />);
    expect(screen.getByTestId('bubble-p1-top-1').className).not.toMatch(/debug/);
    expect(screen.queryByText('p1-top-1')).not.toBeInTheDocument();
  });

  it('shows the outline and id in debug mode', () => {
    render(<BubbleText bubble={bubble} debug />);
    expect(screen.getByTestId('bubble-p1-top-1').className).toMatch(/debug/);
    expect(screen.getByText('p1-top-1')).toBeInTheDocument();
  });

  it.each(['cover', 'caption'] as const)('styles a %s bubble', (mode) => {
    render(<BubbleText bubble={{ ...bubble, mode }} />);
    expect(screen.getByTestId('bubble-p1-top-1').className).toMatch(new RegExp(mode));
  });

  it('adds no backing to an inside bubble, whose shape is in the art', () => {
    render(<BubbleText bubble={bubble} />);
    expect(screen.getByTestId('bubble-p1-top-1').className).not.toMatch(/cover|caption/);
  });
});
