import { render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { ErrorBoundary } from './ErrorBoundary';

function Broken(): never {
  throw new Error('boom');
}

const preventDefault = (event: Event) => event.preventDefault();

describe('ErrorBoundary', () => {
  afterEach(() => {
    vi.restoreAllMocks();
    window.removeEventListener('error', preventDefault);
  });

  it('renders its children when nothing fails', () => {
    render(
      <ErrorBoundary>
        <p>Story time</p>
      </ErrorBoundary>,
    );
    expect(screen.getByText('Story time')).toBeInTheDocument();
  });

  it('replaces a crash with a friendly restart screen', () => {
    // React and jsdom both report the thrown error; this test throws on purpose.
    const consoleError = vi.spyOn(console, 'error').mockImplementation(() => undefined);
    window.addEventListener('error', preventDefault);

    render(
      <ErrorBoundary>
        <Broken />
      </ErrorBoundary>,
    );

    expect(screen.getByRole('heading', { name: 'Oops, let’s start again' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Start again' })).toBeInTheDocument();
    expect(consoleError).toHaveBeenCalledWith(
      'WonderTrail hit an error',
      expect.objectContaining({ message: 'boom' }),
      expect.any(String),
    );
  });
});
