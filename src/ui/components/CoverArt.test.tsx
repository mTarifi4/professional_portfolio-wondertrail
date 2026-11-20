import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { validStory } from '../../domain/fixtures/validStory';
import { CoverArt } from './CoverArt';

describe('CoverArt', () => {
  it('sets the title and ages over the cover image', () => {
    render(<CoverArt story={validStory} />);
    expect(screen.getByRole('img', { name: 'A test cover' })).toBeInTheDocument();
    expect(screen.getByText('A WonderTrail original')).toBeInTheDocument();
    expect(screen.getByText('The Test Story')).toBeInTheDocument();
    expect(screen.getByText('Ages 6–8')).toBeInTheDocument();
    expect(screen.queryByText(/Featuring/)).not.toBeInTheDocument();
  });

  it('names the reader on the book’s own cover', () => {
    render(<CoverArt story={validStory} featuring="Zoë" />);
    expect(screen.getByText('Featuring Zoë')).toBeInTheDocument();
  });

  it('shows extra decoration such as a ribbon', () => {
    render(
      <CoverArt story={validStory}>
        <span>Just right for you</span>
      </CoverArt>,
    );
    expect(screen.getByText('Just right for you')).toBeInTheDocument();
  });
});
