import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { validStory } from '../../domain/fixtures/validStory';
import { PageView } from './PageView';

describe('PageView', () => {
  it('stacks the top panel above the bottom panel', () => {
    render(<PageView page={validStory.pages[0]!} />);
    expect(screen.getAllByRole('img').map((img) => img.getAttribute('alt'))).toEqual([
      'Test panel p1 top',
      'Test panel p1 bottom',
    ]);
  });

  it('renders an empty page for a blank', () => {
    render(<PageView page={null} />);
    expect(screen.getByTestId('blank-page')).toBeEmptyDOMElement();
  });
});
