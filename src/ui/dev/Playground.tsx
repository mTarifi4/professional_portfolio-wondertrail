import { PanelPlayground } from './PanelPlayground';

interface PlaygroundProps {
  kind: string;
}

/** Dev-only entry point for `?playground=<kind>`; `main.tsx` never loads it in production. */
export function Playground({ kind }: PlaygroundProps) {
  switch (kind) {
    case 'panels':
      return <PanelPlayground />;
    default:
      return <p>Unknown playground “{kind}”. Try ?playground=panels.</p>;
  }
}
