import type { ReactNode } from 'react';

export type IconName =
  | 'arrow-left'
  | 'arrow-right'
  | 'book'
  | 'check'
  | 'check-circle'
  | 'chevron-down'
  | 'cross-circle'
  | 'question'
  | 'restart'
  | 'sparkle'
  | 'star';

// Simple 24 × 24 line icons, drawn here so the app needs no icon library.
const SHAPES: Record<IconName, ReactNode> = {
  'arrow-left': <path d="M19 12H5m6-6-6 6 6 6" />,
  'arrow-right': <path d="M5 12h14m-6-6 6 6-6 6" />,
  book: (
    <path d="M12 7c-2-1.6-5-2.3-9-2v13c4-.3 7 .4 9 2 2-1.6 5-2.3 9-2V5c-4-.3-7 .4-9 2Zm0 0v13" />
  ),
  check: <path d="m5 12.5 4.5 4.5L19 7.5" />,
  'check-circle': (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="m8 12.5 3 3 5-6" />
    </>
  ),
  'chevron-down': <path d="m6 9 6 6 6-6" />,
  'cross-circle': (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="m9 9 6 6m0-6-6 6" />
    </>
  ),
  question: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="M9.5 9.5a2.5 2.5 0 1 1 3.5 2.3c-.6.3-1 .9-1 1.6v.4M12 17h.01" />
    </>
  ),
  restart: <path d="M4 5v5h5M4.6 14a8 8 0 1 0 1.9-8.2L4 10" />,
  sparkle: (
    <path d="M12 3c.6 4.2 2.8 6.4 7 7-4.2.6-6.4 2.8-7 7-.6-4.2-2.8-6.4-7-7 4.2-.6 6.4-2.8 7-7Zm7 11c.3 1.7 1.2 2.6 3 3-1.8.3-2.7 1.2-3 3-.3-1.8-1.2-2.7-3-3 1.8-.4 2.7-1.3 3-3Z" />
  ),
  star: (
    <path
      d="m12 3 2.8 5.7 6.2.9-4.5 4.4 1 6.2L12 17.3 6.5 20.2l1-6.2L3 9.6l6.2-.9Z"
      fill="currentColor"
    />
  ),
};

interface IconProps {
  name: IconName;
  size?: number;
}

/** A decorative icon; it is hidden from screen readers, so pair it with visible text. */
export function Icon({ name, size = 20 }: IconProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2.2}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
    >
      {SHAPES[name]}
    </svg>
  );
}
