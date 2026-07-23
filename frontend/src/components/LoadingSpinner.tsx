interface Props {
  label?: string;
}

export default function LoadingSpinner({ label = 'Loading…' }: Props) {
  return (
    <div className="flex flex-col items-center justify-center gap-3 py-16 text-slate-400">
      <div className="h-8 w-8 animate-spin rounded-full border-4 border-slate-800 border-t-brand-500 shadow-glow-sm" />
      <span className="text-sm">{label}</span>
    </div>
  );
}
