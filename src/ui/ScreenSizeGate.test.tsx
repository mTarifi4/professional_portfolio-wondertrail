import { act, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { NOTICE_MS, ScreenSizeGate } from './ScreenSizeGate';

const original = { width: window.innerWidth, height: window.innerHeight };

function resizeTo(width: number, height: number) {
  Object.assign(window, { innerWidth: width, innerHeight: height });
  window.dispatchEvent(new Event('resize'));
}

function renderGate() {
  render(
    <ScreenSizeGate>
      <p>The app</p>
    </ScreenSizeGate>,
  );
}

const notice = () => screen.queryByRole('alertdialog');

describe('ScreenSizeGate', () => {
  afterEach(() => {
    vi.useRealTimers();
    resizeTo(original.width, original.height);
  });

  it('shows only the app on a landscape screen', () => {
    resizeTo(1366, 1024);
    renderGate();
    expect(screen.getByText('The app')).toBeInTheDocument();
    expect(notice()).not.toBeInTheDocument();
  });

  it('warns phone users over the app, which is already there underneath', () => {
    resizeTo(390, 844);
    renderGate();
    expect(notice()).toHaveAccessibleName('WonderTrail works best on a tablet or computer');
    expect(screen.getByText('The app')).toBeInTheDocument();
  });

  it('puts focus on Continue anyway, which closes the warning', async () => {
    resizeTo(390, 844);
    renderGate();
    const button = screen.getByRole('button', { name: 'Continue anyway' });
    expect(button).toHaveFocus();

    await userEvent.click(button);
    expect(notice()).not.toBeInTheDocument();
  });

  it('closes the warning on its own after a few seconds, for the rest of the visit', () => {
    vi.useFakeTimers();
    resizeTo(390, 844);
    renderGate();

    act(() => vi.advanceTimersByTime(NOTICE_MS - 1));
    expect(notice()).toBeInTheDocument();
    act(() => vi.advanceTimersByTime(1));
    expect(notice()).not.toBeInTheDocument();

    act(() => resizeTo(380, 800));
    expect(notice()).not.toBeInTheDocument();
  });

  it('asks for landscape in portrait, and clears when the tablet is rotated', () => {
    resizeTo(1024, 1366);
    renderGate();
    expect(notice()).toHaveAccessibleName('Please turn your tablet sideways');

    act(() => resizeTo(1366, 1024));
    expect(notice()).not.toBeInTheDocument();
  });
});
