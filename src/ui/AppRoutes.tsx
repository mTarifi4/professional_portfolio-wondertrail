import { Navigate, Route, Routes } from 'react-router';
import { RequireProfile } from './RequireProfile';
import { BookshelfScreen } from './screens/BookshelfScreen';
import { QuizScreen } from './screens/QuizScreen';
import { ReaderScreen } from './screens/ReaderScreen';
import { ResultsScreen } from './screens/ResultsScreen';
import { WelcomeScreen } from './screens/WelcomeScreen';

/** The five screens from DESIGN.md section 3; all but the welcome screen need a profile. */
export function AppRoutes() {
  return (
    <Routes>
      <Route path="/" element={<WelcomeScreen />} />
      <Route element={<RequireProfile />}>
        <Route path="/shelf" element={<BookshelfScreen />} />
        <Route path="/read/:storyId" element={<ReaderScreen />} />
        <Route path="/quiz/:storyId" element={<QuizScreen />} />
        <Route path="/results/:storyId" element={<ResultsScreen />} />
      </Route>
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
