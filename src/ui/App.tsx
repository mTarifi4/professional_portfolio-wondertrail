import { BrowserRouter } from 'react-router';
import { AppRoutes } from './AppRoutes';
import { ErrorBoundary } from './ErrorBoundary';
import { ProfileProvider } from './profile/ProfileProvider';
import { ScreenSizeGate } from './ScreenSizeGate';

export function App() {
  return (
    <ErrorBoundary>
      <ScreenSizeGate>
        <ProfileProvider>
          <BrowserRouter>
            <AppRoutes />
          </BrowserRouter>
        </ProfileProvider>
      </ScreenSizeGate>
    </ErrorBoundary>
  );
}
