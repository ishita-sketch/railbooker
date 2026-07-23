import type { Variants } from 'framer-motion';

/**
 * Shared animation primitives used across the app. Centralizing these keeps the motion
 * language consistent (same easing/duration everywhere) instead of every page inventing
 * its own transition values — that consistency is a big part of what makes a UI feel
 * "designed" rather than randomly animated.
 */

// Explicit mutable tuple type (not `as const`) so this satisfies Framer Motion's `Easing` type
// wherever it's spread into a `transition: { ease: EASE_OUT }` — a readonly tuple doesn't match.
export const EASE_OUT: [number, number, number, number] = [0.16, 1, 0.3, 1];

export const fadeUp: Variants = {
  hidden: { opacity: 0, y: 40 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.7, ease: EASE_OUT } },
};

export const fadeIn: Variants = {
  hidden: { opacity: 0 },
  visible: { opacity: 1, transition: { duration: 0.6, ease: EASE_OUT } },
};

export const scaleIn: Variants = {
  hidden: { opacity: 0, scale: 0.85 },
  visible: { opacity: 1, scale: 1, transition: { duration: 0.5, ease: EASE_OUT } },
};

/** Bouncier spring entrance for elements that should feel "popped in" rather than eased in. */
export const popIn: Variants = {
  hidden: { opacity: 0, scale: 0.5 },
  visible: { opacity: 1, scale: 1, transition: { type: 'spring', stiffness: 260, damping: 15 } },
};

export const slideInLeft: Variants = {
  hidden: { opacity: 0, x: -32 },
  visible: { opacity: 1, x: 0, transition: { duration: 0.6, ease: EASE_OUT } },
};

/**
 * A stagger-container variant factory. Any direct motion children using the `fadeUp`/`fadeIn`/etc.
 * variants above will automatically cascade in one after another when the parent transitions
 * from "hidden" to "visible".
 */
export const staggerContainer = (stagger = 0.08, delayChildren = 0): Variants => ({
  hidden: {},
  visible: {
    transition: {
      staggerChildren: stagger,
      delayChildren,
    },
  },
});

/** Standard viewport config for `whileInView` scroll reveals — animates once, slightly early. */
export const viewportOnce = { once: true, margin: '-80px' } as const;
