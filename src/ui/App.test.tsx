import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { App } from './App';

describe('App', () => {
  it('starts on the welcome screen', () => {
    render(<App />);
    expect(
      screen.getByRole('heading', { level: 1, name: 'Your next adventure starts with your name.' }),
    ).toBeInTheDocument();
  });
});
