import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { SiteHeader } from './SiteHeader';

describe('SiteHeader', () => {
  it('shows the brand and the screen’s own note', () => {
    render(<SiteHeader>A little story, starring you</SiteHeader>);
    expect(screen.getByRole('banner')).toHaveTextContent('WonderTrail');
    expect(screen.getByText('A little story, starring you')).toBeInTheDocument();
  });
});
