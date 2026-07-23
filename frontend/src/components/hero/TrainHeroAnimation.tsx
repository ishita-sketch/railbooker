import { useRef } from 'react';
import { motion, useReducedMotion, useScroll, useTransform } from 'framer-motion';

/**
 * The hero centerpiece: a stylized train that continuously runs left-to-right across a
 * parallax skyline, on an infinite loop. Built entirely from SVG primitives + Framer Motion
 * (no image assets) so it stays crisp at any size and costs nothing to load.
 *
 * - Skyline/hills layers drift at different rates as the page scrolls (parallax depth).
 * - The train itself loops independently of scroll via an infinite x-position animation.
 * - Smoke puffs and the headlight glow use lightweight CSS keyframe animations (see
 *   tailwind.config.js: `smoke`, `pulse-slow`, `track-shimmer`) instead of JS, since they're
 *   purely decorative and don't need to be scroll-aware.
 * - Every motion effect is skipped when the user has `prefers-reduced-motion` enabled.
 *
 * `className` lets callers control the container's height/margin (e.g. a tall, full-bleed
 * cinematic size on the homepage vs. a compact strip elsewhere) without duplicating the scene.
 */
export default function TrainHeroAnimation({ className }: { className?: string }) {
  const containerRef = useRef<HTMLDivElement>(null);
  const reduceMotion = useReducedMotion();
  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ['start start', 'end start'],
  });

  const skylineY = useTransform(scrollYProgress, [0, 1], [0, -18]);
  const hillsY = useTransform(scrollYProgress, [0, 1], [0, -34]);

  return (
    <div
      ref={containerRef}
      className={`relative w-full overflow-hidden ${className || 'mt-8 h-56 sm:h-64 md:h-72'}`}
      aria-hidden="true"
    >
      {/* Distant skyline silhouette — subtle parallax */}
      <motion.svg
        style={reduceMotion ? undefined : { y: skylineY }}
        viewBox="0 0 1200 200"
        preserveAspectRatio="xMidYMax slice"
        className="absolute inset-0 h-full w-full opacity-20"
      >
        {SKYLINE_BUILDINGS.map((b, i) => (
          <rect key={i} x={b.x} y={200 - b.h} width={b.w} height={b.h} fill="white" />
        ))}
      </motion.svg>

      {/* Rolling hills — parallax at a different rate for depth */}
      <motion.svg
        style={reduceMotion ? undefined : { y: hillsY }}
        viewBox="0 0 1200 200"
        preserveAspectRatio="xMidYMax slice"
        className="absolute inset-0 h-full w-full opacity-30"
      >
        <path
          d="M0,200 L0,150 Q100,105 220,145 T460,140 T700,155 T940,130 T1200,150 L1200,200 Z"
          fill="white"
          fillOpacity="0.6"
        />
      </motion.svg>

      {/* Track bed */}
      <div className="absolute inset-x-0 bottom-9 h-[3px] w-full animate-track-shimmer bg-gradient-to-r from-white/5 via-white/70 to-white/5 bg-[length:200%_100%]" />
      <div className="absolute inset-x-0 bottom-6 flex justify-between px-1">
        {SLEEPERS.map((_, i) => (
          <div key={i} className="h-3 w-[3px] rounded-sm bg-white/20" />
        ))}
      </div>

      {/* The train, looping infinitely across the scene */}
      <motion.div
        className="absolute bottom-9 left-0 will-change-transform"
        initial={{ x: '-25vw' }}
        animate={reduceMotion ? { x: '35vw' } : { x: ['-25vw', '125vw'] }}
        transition={
          reduceMotion
            ? { duration: 0 }
            : { duration: 6.5, ease: 'linear', repeat: Infinity }
        }
      >
        {/* Small vertical "chug" bob, layered independently on top of the horizontal loop
            so the train reads as actively moving rather than just gliding. */}
        <motion.div
          animate={reduceMotion ? undefined : { y: [0, -4, 0] }}
          transition={reduceMotion ? undefined : { duration: 0.45, ease: 'easeInOut', repeat: Infinity }}
        >
          <TrainSilhouette />
        </motion.div>
      </motion.div>
    </div>
  );
}

function TrainSilhouette() {
  return (
    <div className="relative flex origin-bottom-left scale-125 items-end sm:scale-150 md:scale-[1.75]">
      {/* Motion-blur streak trailing behind the train */}
      <div className="absolute right-full top-[38px] h-3 w-32 -translate-y-1/2 bg-gradient-to-l from-white/60 via-white/20 to-transparent blur-[2px]" />

      {/* Smoke puffs from the locomotive stack */}
      <div className="absolute -top-6 left-7 flex gap-1.5">
        <span className="h-3.5 w-3.5 animate-smoke rounded-full bg-white/80" style={{ animationDelay: '0s' }} />
        <span className="h-3.5 w-3.5 animate-smoke rounded-full bg-white/70" style={{ animationDelay: '0.35s' }} />
        <span className="h-3.5 w-3.5 animate-smoke rounded-full bg-white/60" style={{ animationDelay: '0.7s' }} />
        <span className="h-3.5 w-3.5 animate-smoke rounded-full bg-white/50" style={{ animationDelay: '1.05s' }} />
      </div>

      {/* Headlight glow */}
      <span className="absolute -left-2 bottom-3 h-5 w-5 animate-pulse-slow rounded-full bg-accent-300 shadow-[0_0_24px_10px_rgba(252,211,77,0.6)]" />

      <svg width="200" height="64" viewBox="0 0 220 70" fill="none" className="drop-shadow-xl">
        {/* Locomotive cab */}
        <rect x="10" y="18" width="60" height="32" rx="8" fill="#fef3c7" />
        <rect x="14" y="6" width="34" height="18" rx="4" fill="#fef3c7" />
        <rect x="18" y="10" width="10" height="8" rx="1" fill="#1739ad" />
        <rect x="32" y="10" width="10" height="8" rx="1" fill="#1739ad" />

        {/* Coaches, fading slightly toward the back for depth */}
        <rect x="78" y="24" width="60" height="26" rx="6" fill="white" fillOpacity="0.92" />
        <rect x="146" y="24" width="60" height="26" rx="6" fill="white" fillOpacity="0.72" />
        {[86, 100, 114, 128].map((x) => (
          <rect key={x} x={x} y="30" width="8" height="8" rx="1" fill="#1739ad" fillOpacity="0.55" />
        ))}
        {[154, 168, 182, 196].map((x) => (
          <rect key={x} x={x} y="30" width="8" height="8" rx="1" fill="#1739ad" fillOpacity="0.35" />
        ))}

        {/* Wheels */}
        {[24, 52, 92, 124, 160, 192].map((cx) => (
          <circle key={cx} cx={cx} cy="56" r="6.5" fill="#0d2163" />
        ))}
      </svg>
    </div>
  );
}

const SLEEPERS = Array.from({ length: 44 });

const SKYLINE_BUILDINGS = [
  { x: 40, w: 30, h: 60 },
  { x: 90, w: 20, h: 90 },
  { x: 130, w: 34, h: 50 },
  { x: 190, w: 22, h: 100 },
  { x: 240, w: 30, h: 70 },
  { x: 300, w: 18, h: 55 },
  { x: 340, w: 40, h: 85 },
  { x: 410, w: 24, h: 65 },
  { x: 460, w: 30, h: 95 },
  { x: 520, w: 20, h: 50 },
  { x: 570, w: 36, h: 75 },
  { x: 630, w: 24, h: 60 },
  { x: 680, w: 30, h: 90 },
  { x: 740, w: 20, h: 55 },
  { x: 790, w: 34, h: 80 },
  { x: 850, w: 24, h: 65 },
  { x: 900, w: 30, h: 95 },
  { x: 960, w: 20, h: 50 },
  { x: 1010, w: 36, h: 75 },
  { x: 1070, w: 24, h: 60 },
  { x: 1120, w: 30, h: 88 },
];
