import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Sparkles } from 'lucide-react';
import { predictDelay } from '../api/ai';
import { AiDelayPrediction } from '../types';
import { extractErrorMessage } from '../api/client';

export default function DelayPredictionBadge({ trainId, date }: { trainId: string; date: string }) {
  const [prediction, setPrediction] = useState<AiDelayPrediction | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [expanded, setExpanded] = useState(false);

  async function handleClick() {
    if (prediction) {
      setExpanded((v) => !v);
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const result = await predictDelay(trainId, date);
      setPrediction(result);
      setExpanded(true);
    } catch (err) {
      setError(extractErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="relative">
      <button
        onClick={handleClick}
        disabled={loading}
        className="inline-flex items-center gap-1 rounded-md border border-slate-700 px-3 py-1 text-xs font-medium text-slate-300 transition hover:border-brand-500/50 hover:bg-white/5 disabled:opacity-60"
      >
        <Sparkles className="h-3.5 w-3.5 text-brand-400" />
        {loading
          ? 'Predicting…'
          : prediction
            ? `AI: ~${prediction.predicted_delay_minutes.toFixed(0)} min delay`
            : 'AI: Predict delay'}
      </button>

      {error && <p className="mt-1 text-xs text-red-400">{error}</p>}

      <AnimatePresence>
        {expanded && prediction && (
          <motion.div
            initial={{ opacity: 0, y: -6, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -6, scale: 0.96 }}
            transition={{ duration: 0.18 }}
            className="absolute right-0 z-10 mt-1 w-64 rounded-lg border border-slate-800 bg-slate-900/95 p-3 text-xs shadow-xl shadow-black/40 backdrop-blur-sm"
          >
            <p className="font-semibold text-slate-100">
              Predicted delay: {prediction.predicted_delay_minutes.toFixed(0)} min
            </p>
            <p className="mt-0.5 text-slate-500">
              Range: {prediction.confidence_interval_minutes[0].toFixed(0)}–{prediction.confidence_interval_minutes[1].toFixed(0)} min
              &nbsp;·&nbsp;{prediction.confidence_score.toFixed(0)}% confidence
            </p>
            <p className="mt-1.5 text-slate-400">{prediction.explanation}</p>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
