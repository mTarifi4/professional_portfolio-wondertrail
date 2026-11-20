import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { validStory } from '../../domain/fixtures/validStory';
import { PageView } from './PageView';

const page = validStory.pages[1]!;

describe('PageView', () => {
  it('renders the page art with its alt text', () => {
    render(<PageView page={page} />);
    expect(screen.getByRole('img', { name: 'Test page page-2' })).toHaveAttribute(
      'src',
      '/stories/test-story/page-2.webp',
    );
  });

  it('keeps the art’s shape', () => {
    const { container } = render(<PageView page={page} />);
    expect(container.firstChild).toHaveStyle({ aspectRatio: '900 / 1200' });
  });

  it('renders one text element per bubble', () => {
    render(<PageView page={page} />);
    expect(screen.getByTestId('bubble-p2-b1')).toBeInTheDocument();
    expect(screen.getByTestId('bubble-p2-b2')).toBeInTheDocument();
  });

  it('passes debug mode to its bubbles', () => {
    render(<PageView page={page} debug />);
    expect(screen.getByText('p2-b1')).toBeInTheDocument();
  });

  it('renders an empty page for a blank', () => {
    render(<PageView page={null} />);
    expect(screen.getByTestId('blank-page')).toBeEmptyDOMElement();
  });
});
