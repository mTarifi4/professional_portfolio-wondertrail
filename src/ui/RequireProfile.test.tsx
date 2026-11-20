import { screen } from '@testing-library/react';
import { Route } from 'react-router';
import { describe, expect, it } from 'vitest';
import { renderAt } from '../../tests/renderAt';
import { RequireProfile } from './RequireProfile';

const routes = (
  <>
    <Route path="/" element={<p>Welcome</p>} />
    <Route element={<RequireProfile />}>
      <Route path="/shelf" element={<p>Shelf</p>} />
    </Route>
  </>
);

describe('RequireProfile', () => {
  it('sends a child without a profile to the welcome screen', () => {
    renderAt('/shelf', routes);
    expect(screen.getByText('Welcome')).toBeInTheDocument();
    expect(screen.getByTestId('location')).toHaveTextContent(/^\/$/);
  });

  it('shows the route when there is a profile', () => {
    renderAt('/shelf', routes, { profile: { name: 'Ava', age: 7, avatarId: 'red-panda' } });
    expect(screen.getByText('Shelf')).toBeInTheDocument();
  });
});
