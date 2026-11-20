import { render } from '@testing-library/react';
import type { ReactNode } from 'react';
import { MemoryRouter, Routes, useLocation } from 'react-router';
import type { ChildProfile } from '../src/domain/profile';
import { PROFILE_STORAGE_KEY, ProfileProvider } from '../src/ui/profile/ProfileProvider';

/** Renders the current path and router state so tests can assert where a screen navigated. */
function LocationProbe() {
  const location = useLocation();
  return (
    <output data-testid="location" data-state={JSON.stringify(location.state ?? null)}>
      {location.pathname}
    </output>
  );
}

interface RenderAtOptions {
  profile?: ChildProfile;
  state?: unknown;
}

/** Renders `routes` at `path` inside the app's providers, optionally with a stored profile. */
export function renderAt(
  path: string,
  routes: ReactNode,
  { profile, state }: RenderAtOptions = {},
) {
  sessionStorage.clear();
  if (profile) {
    sessionStorage.setItem(PROFILE_STORAGE_KEY, JSON.stringify(profile));
  }
  return render(
    <ProfileProvider>
      <MemoryRouter initialEntries={[{ pathname: path, state }]}>
        <Routes>{routes}</Routes>
        <LocationProbe />
      </MemoryRouter>
    </ProfileProvider>,
  );
}
