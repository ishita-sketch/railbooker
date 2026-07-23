import { useEffect, useState } from 'react';
import { useParams, useSearchParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import { getLiveStatus } from '../api/trains';
import { useTrainLiveStatus } from '../hooks/useWebSocket';
import { TrainLiveStatus } from '../types';
import LoadingSpinner from '../components/LoadingSpinner';
import ErrorBanner from '../components/ErrorBanner';
import { extractErrorMessage } from '../api/client';

const STATUS_LABELS: Record<string, string> = {
  SCHEDULED: 'Not yet departed',
  RUNNING: 'On the move',
  DELAYED: 'Delayed',
  COMPLETED: 'Journey completed',
  CANCELLED: 'Cancelled',
};

export default function LiveTracking() {
  const { trainId } = useParams<{ trainId: string }>();
  const [searchParams] = useSearchParams();
  const date = searchParams.get('date') || new Date().toISOString().slice(0, 10);

  const [initialStatus, setInitialStatus] = useState<TrainLiveStatus | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const { status: liveStatus, connected } = useTrainLiveStatus(trainId, date);
  const status = liveStatus || initialStatus;

  useEffect(() => {
    if (!trainId) return;
    setLoading(true);
    getLiveStatus(trainId, date)
      .then(setInitialStatus)
      .catch((err) => setError(extractErrorMessage(err)))
      .finally(() => setLoading(false));
  }, [trainId, date]);

  if (loading) return <LoadingSpinner label="Fetching live status…" />;
  if (error) return <ErrorBanner message={error} />;
  if (!status) return null;

  return (
    <div className="mx-auto max-w-xl space-y-4">
      <div className="glass-card p-6">
        <div className="flex items-center justify-between">
          <h1 className="font-display text-xl font-bold text-white">Train #{status.trainNumber}</h1>
          <span className={`flex items-center gap-1.5 text-xs font-medium ${connected ? 'text-emerald-400' : 'text-slate-500'}`}>
            <motion.span
              animate={connected ? { opacity: [1, 0.3, 1] } : { opacity: 1 }}
              transition={{ duration: 1.4, repeat: Infinity }}
              className={`h-2 w-2 rounded-full ${connected ? 'bg-emerald-400 shadow-glow-sm' : 'bg-slate-600'}`}
            />
            {connected ? 'Live' : 'Reconnecting…'}
          </span>
        </div>

        <div className="mt-4 rounded-lg border border-slate-800 bg-slate-950/50 p-4">
          <p className="text-sm text-slate-400">Status</p>
          <p className="text-lg font-semibold text-white">{STATUS_LABELS[status.status] || status.status}</p>
        </div>

        <div className="mt-3 grid grid-cols-2 gap-3 text-sm">
          <div className="rounded-lg border border-slate-800 p-3">
            <p className="text-slate-500">Last known station</p>
            <p className="font-medium text-slate-100">{status.lastStationName || '—'}</p>
          </div>
          <div className="rounded-lg border border-slate-800 p-3">
            <p className="text-slate-500">Delay</p>
            <p className={`font-medium ${status.delayMinutes > 0 ? 'text-amber-400' : 'text-emerald-400'}`}>
              {status.delayMinutes > 0 ? `${status.delayMinutes} min late` : 'On time'}
            </p>
          </div>
        </div>

        <p className="mt-4 text-xs text-slate-500">
          Last updated {new Date(status.updatedAt).toLocaleTimeString()} · Updates stream live over WebSocket.
        </p>
      </div>
    </div>
  );
}
