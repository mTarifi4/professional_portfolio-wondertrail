import { BookPlayground } from './BookPlayground';
import { PagePlayground } from './PagePlayground';

interface PlaygroundProps {
  kind: string;
}

/** Dev-only entry point for `?playground=<kind>`; `main.tsx` never loads it in production. */
export function Playground({ kind }: PlaygroundProps) {
  switch (kind) {
    case 'pages':
      return <PagePlayground />;
    case 'book':
      return <BookPlayground />;
    default:
      return <p>Unknown playground “{kind}”. Try ?playground=pages or ?playground=book.</p>;
  }
}
