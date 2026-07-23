import { Link } from 'react-router-dom';
import { useEffect, useRef, useState } from 'react';
import { animate, motion, useInView, useMotionValue, useTransform } from 'framer-motion';
import {
  ChevronDown,
  Clock3,
  MapPinned,
  Search as SearchIcon,
  ShieldCheck,
  TicketCheck,
  TrainFront,
  Zap,
} from 'lucide-react';
import Hero3DScene from '../components/hero3d/Hero3DScene';
import { EASE_OUT, fadeUp, popIn, staggerContainer, viewportOnce } from '../lib/motion';

const POPULAR_ROUTES = [
  { from: 'New Delhi', fromCode: 'NDLS', to: 'Mumbai Central', toCode: 'BCT' },
  { from: 'New Delhi', fromCode: 'NDLS', to: 'Howrah Junction', toCode: 'HWH' },
  { from: 'New Delhi', fromCode: 'NDLS', to: 'Chennai Central', toCode: 'MAS' },
  { from: 'New Delhi', fromCode: 'NDLS', to: 'Bengaluru City', toCode: 'SBC' },
  { from: 'New Delhi', fromCode: 'NDLS', to: 'Ahmedabad Junction', toCode: 'ADI' },
  { from: 'New Delhi', fromCode: 'NDLS', to: 'Jaipur Junction', toCode: 'JP' },
];

const FEATURES = [
  {
    icon: Zap,
    title: 'Real-time availability',
    description: 'See live seat counts and fares across every class the moment you search — no stale data.',
  },
  {
    icon: MapPinned,
    title: 'Live train tracking',
    description: 'Track your train on its route and see delays as they happen, right up to arrival.',
  },
  {
    icon: ShieldCheck,
    title: 'Secure payments',
    description: 'Bookings are held with a short seat lock and paid for through an encrypted, PCI-compliant checkout.',
  },
  {
    icon: TicketCheck,
    title: 'Instant e-tickets',
    description: 'Get your PNR and ticket the moment payment succeeds — no waiting, no confirmation emails to hunt for.',
  },
];

const STEPS = [
  { step: '1', title: 'Search your route', description: 'Pick a source, destination, and travel date.' },
  { step: '2', title: 'Choose your class & seats', description: 'Compare fares across Sleeper, AC, and Chair Car.' },
  { step: '3', title: 'Pay & go', description: 'Confirm payment and your e-ticket is ready instantly.' },
];

/** Animates a number counting up from 0 the first time it scrolls into view. */
function AnimatedCounter({ value, suffix = '' }: { value: number; suffix?: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const isInView = useInView(ref, { once: true, margin: '-80px' });
  const motionValue = useMotionValue(0);
  const rounded = useTransform(motionValue, (v) => Math.round(v));
  const [display, setDisplay] = useState(0);

  useEffect(() => {
    if (!isInView) return;
    const controls = animate(motionValue, value, { duration: 1.3, ease: [0.16, 1, 0.3, 1] });
    return controls.stop;
  }, [isInView, value, motionValue]);

  useEffect(() => rounded.on('change', setDisplay), [rounded]);

  return (
    <span ref={ref}>
      {display}
      {suffix}
    </span>
  );
}

export default function Home() {
  return (
    <div className="space-y-16 pb-8">
      {/* Full-screen cinematic opening: a movie-style letterbox wipe reveals a real 3D scene —
          a train modeled and animated in WebGL, running the width of the screen — with the
          headline overlaid on top. Falls back to the 2D SVG version automatically wherever
          WebGL isn't available (see Hero3DScene). */}
      <section className="relative -mx-4 -mt-6 min-h-[92vh] overflow-hidden bg-hero-gradient text-white">
        <motion.div
          initial={{ scaleY: 1 }}
          animate={{ scaleY: 0 }}
          transition={{ duration: 0.9, delay: 0.1, ease: EASE_OUT }}
          style={{ transformOrigin: 'top' }}
          className="absolute inset-x-0 top-0 z-30 h-[16vh] bg-black"
        />
        <motion.div
          initial={{ scaleY: 1 }}
          animate={{ scaleY: 0 }}
          transition={{ duration: 0.9, delay: 0.1, ease: EASE_OUT }}
          style={{ transformOrigin: 'bottom' }}
          className="absolute inset-x-0 bottom-0 z-30 h-[16vh] bg-black"
        />

        <Hero3DScene className="absolute inset-0 h-full w-full" />

        {/* Gradient scrim over the 3D scene so the headline stays legible against a moving,
            variable-brightness background. */}
        <div className="pointer-events-none absolute inset-0 z-[5] bg-gradient-to-b from-slate-950/75 via-slate-950/15 to-slate-950/85" />

        <motion.div
          className="relative z-10 mx-auto flex min-h-[92vh] max-w-6xl flex-col items-center justify-center gap-6 px-4 text-center"
          variants={staggerContainer(0.14, 0.3)}
          initial="hidden"
          animate="visible"
        >
          <motion.span variants={popIn} className="flex h-14 w-14 items-center justify-center rounded-2xl bg-white/10 shadow-glow-sm">
            <TrainFront className="h-8 w-8" strokeWidth={2} />
          </motion.span>
          <motion.h1
            variants={fadeUp}
            className="font-display max-w-3xl text-4xl font-bold tracking-tight sm:text-5xl md:text-6xl"
          >
            Book train tickets in minutes, not queues.
          </motion.h1>
          <motion.p variants={fadeUp} className="max-w-xl text-sm text-blue-100 sm:text-base">
            Search live seat availability, lock in your fare, and get an instant e-ticket — all from one place.
          </motion.p>
          <motion.div variants={fadeUp} className="flex flex-wrap items-center justify-center gap-3 pt-2">
            <Link to="/search" className="btn-primary animate-cta-glow">
              <SearchIcon className="h-4 w-4" />
              Search Trains
            </Link>
            <Link to="/pnr-status" className="btn-secondary">
              Track PNR Status
            </Link>
          </motion.div>

          <motion.div variants={fadeUp} className="flex flex-wrap items-center justify-center gap-8 pt-2 text-blue-100">
            <div>
              <p className="font-display text-2xl font-bold text-white">
                <AnimatedCounter value={43} suffix="+" />
              </p>
              <p className="text-xs">stations covered</p>
            </div>
            <div>
              <p className="font-display text-2xl font-bold text-white">24/7</p>
              <p className="text-xs">live tracking</p>
            </div>
            <div>
              <p className="font-display text-2xl font-bold text-white">Instant</p>
              <p className="text-xs">e-ticket delivery</p>
            </div>
          </motion.div>
        </motion.div>

        <motion.div
          animate={{ y: [0, 8, 0] }}
          transition={{ duration: 1.8, repeat: Infinity, ease: 'easeInOut' }}
          className="absolute bottom-4 left-1/2 z-20 -translate-x-1/2 text-white/50"
        >
          <ChevronDown className="h-6 w-6" />
        </motion.div>
      </section>

      <motion.section
        className="mx-auto max-w-6xl"
        initial="hidden"
        whileInView="visible"
        viewport={viewportOnce}
        variants={staggerContainer(0.06)}
      >
        <h2 className="font-display text-lg font-bold text-white">Popular routes</h2>
        <p className="mt-1 text-sm text-slate-400">Jump straight into a search for these frequently booked routes.</p>
        <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {POPULAR_ROUTES.map((route) => (
            <motion.div key={route.toCode} variants={fadeUp}>
              <Link
                to={`/search?source=${route.fromCode}&destination=${route.toCode}`}
                className="glass-card glass-card-hover group flex items-center justify-between px-4 py-3"
              >
                <div className="text-sm">
                  <p className="font-semibold text-slate-100">
                    {route.from} <span className="text-slate-500">→</span> {route.to}
                  </p>
                  <p className="text-xs text-slate-500">
                    {route.fromCode} · {route.toCode}
                  </p>
                </div>
                <SearchIcon className="h-4 w-4 text-slate-500 transition group-hover:translate-x-0.5 group-hover:text-brand-400" />
              </Link>
            </motion.div>
          ))}
        </div>
      </motion.section>

      <motion.section
        className="mx-auto max-w-6xl"
        initial="hidden"
        whileInView="visible"
        viewport={viewportOnce}
        variants={staggerContainer(0.08)}
      >
        <h2 className="font-display text-lg font-bold text-white">Why RailBooker</h2>
        <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {FEATURES.map((feature) => (
            <motion.div key={feature.title} variants={fadeUp} className="glass-card glass-card-hover p-5">
              <motion.span
                whileHover={{ rotate: 8, scale: 1.12 }}
                transition={{ type: 'spring', stiffness: 300, damping: 12 }}
                className="flex h-10 w-10 items-center justify-center rounded-lg bg-brand-500/15 text-brand-300"
              >
                <feature.icon className="h-5 w-5" strokeWidth={2} />
              </motion.span>
              <h3 className="font-display mt-3 text-sm font-semibold text-slate-100">{feature.title}</h3>
              <p className="mt-1 text-xs leading-relaxed text-slate-400">{feature.description}</p>
            </motion.div>
          ))}
        </div>
      </motion.section>

      <motion.section
        className="mx-auto max-w-6xl"
        initial="hidden"
        whileInView="visible"
        viewport={viewportOnce}
        variants={fadeUp}
      >
        <div className="glass-card p-6 sm:p-8">
          <h2 className="font-display text-lg font-bold text-white">How it works</h2>
          <motion.div className="mt-6 grid grid-cols-1 gap-6 sm:grid-cols-3" variants={staggerContainer(0.1)}>
            {STEPS.map((s) => (
              <motion.div key={s.step} variants={fadeUp} className="flex gap-3">
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-brand-600 text-sm font-bold text-white shadow-glow-sm">
                  {s.step}
                </span>
                <div>
                  <h3 className="text-sm font-semibold text-slate-100">{s.title}</h3>
                  <p className="mt-1 text-xs leading-relaxed text-slate-400">{s.description}</p>
                </div>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </motion.section>

      <motion.section
        className="mx-auto max-w-6xl"
        initial="hidden"
        whileInView="visible"
        viewport={viewportOnce}
        variants={fadeUp}
      >
        <div className="glass-card flex flex-col items-center gap-4 border-brand-500/30 bg-hero-gradient px-6 py-10 text-center text-white sm:flex-row sm:justify-between sm:text-left">
          <div>
            <h2 className="font-display text-xl font-bold">Ready to book your next journey?</h2>
            <p className="mt-1 text-sm text-blue-100">Create a free account and get your first ticket in under a minute.</p>
          </div>
          <div className="flex shrink-0 gap-2">
            <Link to="/signup" className="btn-primary">
              Sign Up Free
            </Link>
            <Link to="/search" className="btn-secondary">
              Browse Trains
            </Link>
          </div>
        </div>
      </motion.section>

      <div className="mx-auto flex max-w-6xl items-center justify-center gap-2 text-xs text-slate-500">
        <Clock3 className="h-3.5 w-3.5" />
        Fares and seat availability update in real time.
      </div>
    </div>
  );
}
