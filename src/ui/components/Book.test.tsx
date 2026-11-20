import { fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { validStory } from '../../domain/fixtures/validStory';
import type { Story } from '../../domain/story';
import { usePreloadImages } from '../hooks/usePreloadImages';
import { Book } from './Book';

vi.mock('../hooks/usePreloadImages', () => ({ usePreloadImages: vi.fn(() => true) }));

/** Three pages: the cover, a full spread, then a spread with a blank right page. */
const threePageStory: Story = {
  ...validStory,
  pages: [...validStory.pages, { ...validStory.pages[0]!, id: 'p3' }],
};

/** jsdom runs no CSS animations, so end the page turn by hand. */
function finishTurn() {
  fireEvent.animationEnd(screen.getByTestId('page-turn'));
}

function status() {
  return screen.getByText(/cover$|of \d+$/);
}

describe('Book', () => {
  beforeEach(() => {
    vi.mocked(usePreloadImages).mockReturnValue(true);
  });

  it('shows the cover first, with no way back', () => {
    render(<Book story={threePageStory} onFinish={vi.fn()} />);
    expect(screen.getByRole('img', { name: 'A test cover' })).toBeInTheDocument();
    expect(status()).toHaveTextContent('The Test Story, cover');
    expect(screen.getByRole('button', { name: 'Previous page' })).toBeDisabled();
  });

  it('shows a loading state until the cover image has loaded', () => {
    vi.mocked(usePreloadImages).mockReturnValue(false);
    render(<Book story={threePageStory} onFinish={vi.fn()} />);
    expect(screen.getByText('Loading…')).toBeInTheDocument();
  });

  it('opens to the first spread with the next button', async () => {
    render(<Book story={threePageStory} onFinish={vi.fn()} />);
    await userEvent.click(screen.getByRole('button', { name: 'Next page' }));
    finishTurn();
    expect(status()).toHaveTextContent('Pages 1 and 2 of 3');
    expect(screen.getByRole('img', { name: 'Test panel p2 bottom' })).toBeInTheDocument();
  });

  it('turns with the arrow keys', async () => {
    render(<Book story={threePageStory} onFinish={vi.fn()} />);
    await userEvent.keyboard('{ArrowRight}');
    finishTurn();
    await userEvent.keyboard('{ArrowRight}');
    finishTurn();
    expect(status()).toHaveTextContent('Page 3 of 3');

    await userEvent.keyboard('{ArrowLeft}');
    finishTurn();
    expect(status()).toHaveTextContent('Pages 1 and 2 of 3');
  });

  it('turns with a swipe', () => {
    render(<Book story={threePageStory} onFinish={vi.fn()} />);
    const stage = status().parentElement!;
    fireEvent.pointerDown(stage, { clientX: 400 });
    fireEvent.pointerUp(stage, { clientX: 300 });
    finishTurn();
    expect(status()).toHaveTextContent('Pages 1 and 2 of 3');
  });

  it('ignores input while a page is turning', async () => {
    render(<Book story={threePageStory} onFinish={vi.fn()} />);
    await userEvent.keyboard('{ArrowRight}{ArrowRight}');
    finishTurn();
    expect(status()).toHaveTextContent('Pages 1 and 2 of 3');
  });

  it('shows a blank right page after an odd last page', async () => {
    render(<Book story={threePageStory} onFinish={vi.fn()} />);
    await userEvent.keyboard('{ArrowRight}');
    finishTurn();
    await userEvent.keyboard('{ArrowRight}');
    finishTurn();
    expect(screen.getByTestId('blank-page')).toBeInTheDocument();
  });

  it('offers Finish only on the last spread', async () => {
    const onFinish = vi.fn();
    render(<Book story={threePageStory} onFinish={onFinish} />);
    expect(screen.queryByRole('button', { name: 'Finish' })).not.toBeInTheDocument();

    await userEvent.keyboard('{ArrowRight}');
    finishTurn();
    expect(screen.queryByRole('button', { name: 'Finish' })).not.toBeInTheDocument();

    await userEvent.keyboard('{ArrowRight}');
    finishTurn();
    await userEvent.click(screen.getByRole('button', { name: 'Finish' }));
    expect(onFinish).toHaveBeenCalledOnce();
  });
});
