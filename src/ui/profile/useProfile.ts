import { useContext } from 'react';
import type { ChildProfile } from '../../domain/profile';
import { ProfileContext, type ProfileContextValue } from './ProfileContext';

export function useProfile(): ProfileContextValue {
  const value = useContext(ProfileContext);
  if (!value) {
    throw new Error('useProfile must be used inside ProfileProvider');
  }
  return value;
}

/** For screens behind RequireProfile, which never renders them without a profile. */
export function useRequiredProfile(): ChildProfile {
  const { profile } = useProfile();
  if (!profile) {
    throw new Error('useRequiredProfile must be used inside RequireProfile');
  }
  return profile;
}
