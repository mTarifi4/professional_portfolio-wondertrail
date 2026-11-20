import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { stories } from '../../content';
import { BookPlayground } from './BookPlayground';

describe('BookPlayground', () => {
  it('shows the first story, then the one picked', async () => {
    render(<BookPlayground />);
    const [first, second] = stories;
    expect(screen.getByRole('img', { name: first!.cover.alt })).toBeInTheDocument();

    await userEvent.selectOptions(screen.getByLabelText('Story'), second!.id);

    expect(screen.getByRole('img', { name: second!.cover.alt })).toBeInTheDocument();
  });
});
