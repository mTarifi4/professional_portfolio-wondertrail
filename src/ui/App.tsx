import { BrowserRouter } from 'react-router';
import { AppRoutes } from './AppRoutes';
import { ProfileProvider } from './profile/ProfileProvider';
import { ScreenSizeGate } from './ScreenSizeGate';

export function App() {
  return (
    <ScreenSizeGate>
      <ProfileProvider>
        <BrowserRouter>
          <AppRoutes />
        </BrowserRouter>
      </ProfileProvider>
    </ScreenSizeGate>
  );
}
