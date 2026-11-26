import { useCallback, useMemo, useState, type ReactNode } from 'react';
import { ChildProfileSchema, type ChildProfile } from '../../domain/profile';
import { ProfileContext } from './ProfileContext';

export const PROFILE_STORAGE_KEY = 'storybook.profile';

function readStoredProfile(): ChildProfile | null {
  try {
    const raw = sessionStorage.getItem(PROFILE_STORAGE_KEY);
    if (raw === null) return null;
    const result = ChildProfileSchema.safeParse(JSON.parse(raw));
    return result.success ? result.data : null;
  } catch {
    // Corrupt JSON or storage blocked by the browser: start without a profile.
    return null;
  }
}

/**
 * The child's profile for this tab. Kept in sessionStorage so a refresh keeps it, and closing the
 * tab forgets it. If storage is unavailable the profile still works in memory.
 */
export function ProfileProvider({ children }: { children: ReactNode }) {
  const [profile, setProfileState] = useState(readStoredProfile);

  const setProfile = useCallback((next: ChildProfile) => {
    try {
      sessionStorage.setItem(PROFILE_STORAGE_KEY, JSON.stringify(next));
    } catch {
      // Storage full or blocked: keep going in memory; only refresh-survival is lost.
    }
    setProfileState(next);
  }, []);

  const clear = useCallback(() => {
    try {
      sessionStorage.removeItem(PROFILE_STORAGE_KEY);
    } catch {
      // Nothing stored that could be removed.
    }
    setProfileState(null);
  }, []);

  const value = useMemo(() => ({ profile, setProfile, clear }), [profile, setProfile, clear]);
  return <ProfileContext.Provider value={value}>{children}</ProfileContext.Provider>;
}
