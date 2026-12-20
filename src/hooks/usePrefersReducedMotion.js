import { useSyncExternalStore } from 'react';

const QUERY = '(prefers-reduced-motion: reduce)';

function subscribe(onChange) {
  const mediaQuery = window.matchMedia(QUERY);
  mediaQuery.addEventListener('change', onChange);
  return () => mediaQuery.removeEventListener('change', onChange);
}

function getSnapshot() {
  return window.matchMedia(QUERY).matches;
}

// True when the visitor has asked their system to minimise animation.
// Updates live if they change the setting while the page is open.
export default function usePrefersReducedMotion() {
  return useSyncExternalStore(subscribe, getSnapshot);
}
