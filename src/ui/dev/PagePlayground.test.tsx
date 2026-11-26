import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { stories } from '../../content';
import { WORST_CASE_NAME } from '../../domain/personalize';
import { PagePlayground } from './PagePlayground';

const pageCount = stories.reduce((count, story) => count + story.pages.length, 0);

describe('PagePlayground', () => {
  it('renders every page of every story', () => {
    render(<PagePlayground />);
    expect(screen.getAllByRole('figure')).toHaveLength(pageCount);
  });

  it('personalizes with the worst-case name, then the typed name', () => {
    render(<PagePlayground />);
    expect(screen.getAllByText(new RegExp(WORST_CASE_NAME)).length).toBeGreaterThan(0);

    fireEvent.change(screen.getByLabelText('Name'), { target: { value: 'Ava' } });

    expect(screen.queryAllByText(new RegExp(WORST_CASE_NAME))).toHaveLength(0);
    expect(screen.getAllByText(/Ava/).length).toBeGreaterThan(0);
  });
});
