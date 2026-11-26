import '@fontsource/comic-neue/400.css';
import '@fontsource/comic-neue/700.css';
import '@fontsource/nunito/400.css';
import '@fontsource/nunito/600.css';
import '@fontsource/nunito/700.css';
import '@fontsource/nunito/800.css';
import '@fontsource/nunito/900.css';
import './ui/theme.css';
import { StrictMode, type ReactElement } from 'react';
import { createRoot } from 'react-dom/client';
import { App } from './ui/App';

const container = document.getElementById('root');
if (!container) {
  throw new Error('Missing #root element in index.html');
}

let content: ReactElement = <App />;
// `import.meta.env.DEV` is a build-time constant, so production builds drop this branch and the
// playground chunk entirely.
if (import.meta.env.DEV) {
  const playground = new URLSearchParams(window.location.search).get('playground');
  if (playground) {
    const { Playground } = await import('./ui/dev/Playground');
    content = <Playground kind={playground} />;
  }
}

createRoot(container).render(<StrictMode>{content}</StrictMode>);
