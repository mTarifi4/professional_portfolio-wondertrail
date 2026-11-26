import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { validStory } from '../../domain/fixtures/validStory';
import type { Panel } from '../../domain/story';
import { PanelView } from './PanelView';

const [top, bottom] = validStory.pages[1]!.panels;
const twoBubblePanel: Panel = { ...top, bubbles: [...top.bubbles, ...bottom.bubbles] };

describe('PanelView', () => {
  it('renders the panel image with its alt text', () => {
    render(<PanelView panel={twoBubblePanel} />);
    expect(screen.getByRole('img', { name: 'Test panel p2 top' })).toHaveAttribute(
      'src',
      '/stories/test-story/p2-top.webp',
    );
  });

  it('renders one text element per bubble', () => {
    render(<PanelView panel={twoBubblePanel} />);
    expect(screen.getByTestId('bubble-p2-top-1')).toBeInTheDocument();
    expect(screen.getByTestId('bubble-p2-bottom-1')).toBeInTheDocument();
  });

  it('renders no bubbles for a panel without any', () => {
    const { container } = render(<PanelView panel={validStory.pages[0]!.panels[1]} />);
    expect(container.querySelectorAll('[data-testid^="bubble-"]')).toHaveLength(0);
  });

  it('passes debug mode to its bubbles', () => {
    render(<PanelView panel={twoBubblePanel} debug />);
    expect(screen.getByText('p2-top-1')).toBeInTheDocument();
  });
});
