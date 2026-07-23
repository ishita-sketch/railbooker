import { useEffect, useState } from 'react';

/**
 * Tracks the OS/browser-level `prefers-reduced-motion` setting reactively (updates if the user
 * changes it while the app is open, not just on first load). Used by the 3D hero scene to skip
 * the continuous train loop / camera parallax for users who've asked for less motion — Framer
 * Motion has its own built-in `useReducedMotion`, but Three.js animations run outside Framer
 * Motion's render loop, so they need this plain hook instead.
 */
export function usePrefersReducedMotion(): boolean {
  const [reduced, setReduced] = useState(false);

  useEffect(() => {
    const mediaQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    setReduced(mediaQuery.matches);

    const handleChange = (event: MediaQueryListEvent) => setReduced(event.matches);
    mediaQuery.addEventListener('change', handleChange);
    return () => mediaQuery.removeEventListener('change', handleChange);
  }, []);

  return reduced;
}
