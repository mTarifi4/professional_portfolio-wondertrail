import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { stories } from '../../content';
import { WORST_CASE_NAME } from '../../domain/personalize';
import { PanelPlayground } from './PanelPlayground';

const panelCount = stories.reduce((count, story) => count + story.pages.length * 2, 0);

describe('PanelPlayground', () => {
  it('renders every panel of every story', () => {
    render(<PanelPlayground />);
    expect(screen.getAllByRole('figure')).toHaveLength(panelCount);
  });

  it('personalizes with the worst-case name, then the typed name', () => {
    render(<PanelPlayground />);
    expect(screen.getAllByText(new RegExp(WORST_CASE_NAME)).length).toBeGreaterThan(0);

    fireEvent.change(screen.getByLabelText('Name'), { target: { value: 'Ava' } });

    expect(screen.queryAllByText(new RegExp(WORST_CASE_NAME))).toHaveLength(0);
    expect(screen.getAllByText(/Ava/).length).toBeGreaterThan(0);
  });
});
