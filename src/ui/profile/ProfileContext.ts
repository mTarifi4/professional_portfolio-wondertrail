import { createContext } from 'react';
import type { ChildProfile } from '../../domain/profile';

export interface ProfileContextValue {
  profile: ChildProfile | null;
  setProfile: (profile: ChildProfile) => void;
  clear: () => void;
}

export const ProfileContext = createContext<ProfileContextValue | null>(null);
