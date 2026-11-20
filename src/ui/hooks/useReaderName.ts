import { WORST_CASE_NAME } from '../../domain/personalize';
import { useRequiredProfile } from '../profile/useProfile';
import { useDebug } from './useDebug';

/** The name the story speaks to: the child's, or the widest test name in debug mode. */
export function useReaderName(): string {
  const { name } = useRequiredProfile();
  return useDebug() ? WORST_CASE_NAME : name;
}
