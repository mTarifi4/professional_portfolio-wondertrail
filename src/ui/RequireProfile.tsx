import { Navigate, Outlet } from 'react-router';
import { useProfile } from './profile/useProfile';

/** Layout route: renders its child routes only once the child has said who they are. */
export function RequireProfile() {
  const { profile } = useProfile();
  return profile ? <Outlet /> : <Navigate to="/" replace />;
}
