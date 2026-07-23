/**
 * Fixed, full-viewport ambient background: a few large blurred color blobs plus a faint grid,
 * mounted once in App.tsx behind all routed content. This is what gives every page — not just
 * the hero — that "modern dark SaaS product" glow instead of a flat black background. Purely
 * decorative (pointer-events-none, z-index below everything), so it never interferes with
 * interaction or scroll.
 */
export default function BackgroundFX() {
  return (
    <div className="pointer-events-none fixed inset-0 -z-10 overflow-hidden" aria-hidden="true">
      <div className="absolute -left-48 -top-48 h-[34rem] w-[34rem] rounded-full bg-brand-600/25 blur-[130px]" />
      <div className="absolute -right-40 top-1/4 h-[30rem] w-[30rem] rounded-full bg-accent-500/15 blur-[130px]" />
      <div className="absolute bottom-[-10rem] left-1/3 h-[28rem] w-[28rem] rounded-full bg-brand-400/10 blur-[140px]" />
      <div
        className="absolute inset-0 opacity-[0.05]"
        style={{
          backgroundImage:
            'linear-gradient(to right, rgba(255,255,255,0.4) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.4) 1px, transparent 1px)',
          backgroundSize: '64px 64px',
        }}
      />
    </div>
  );
}
