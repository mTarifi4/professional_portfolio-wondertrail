import { act, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import { ScreenSizeGate } from './ScreenSizeGate';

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

describe('ScreenSizeGate', () => {
  afterEach(() => {
    resizeTo(original.width, original.height);
  });

  it('shows the app on a landscape screen', () => {
    resizeTo(1366, 1024);
    renderGate();
    expect(screen.getByText('The app')).toBeInTheDocument();
  });

  it('asks phone users for a bigger screen', () => {
    resizeTo(390, 844);
    renderGate();
    expect(
      screen.getByRole('heading', { name: 'WonderTrail works best on a tablet or computer' }),
    ).toBeInTheDocument();
    expect(screen.queryByText('The app')).not.toBeInTheDocument();
  });

  it('updates live when a tablet is rotated', () => {
    resizeTo(1024, 1366);
    renderGate();
    expect(
      screen.getByRole('heading', { name: 'Please turn your tablet sideways' }),
    ).toBeInTheDocument();

    act(() => resizeTo(1366, 1024));
    expect(screen.getByText('The app')).toBeInTheDocument();
  });
});
