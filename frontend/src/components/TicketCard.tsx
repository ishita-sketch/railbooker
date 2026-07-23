import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Sparkles } from 'lucide-react';
import { Booking, AiWaitlistPrediction } from '../types';
import { predictWaitlist } from '../api/ai';
import { extractErrorMessage } from '../api/client';

const STATUS_STYLES: Record<string, string> = {
  CONFIRMED: 'bg-emerald-500/10 text-emerald-300 border border-emerald-500/30',
  RAC: 'bg-amber-500/10 text-amber-300 border border-amber-500/30',
  WAITLIST: 'bg-orange-500/10 text-orange-300 border border-orange-500/30',
  CANCELLED: 'bg-red-500/10 text-red-300 border border-red-500/30',
};

const CONFIDENCE_STYLES: Record<string, string> = {
  HIGH: 'bg-emerald-500/10 text-emerald-300 border border-emerald-500/30',
  MEDIUM: 'bg-amber-500/10 text-amber-300 border border-amber-500/30',
  LOW: 'bg-slate-800 text-slate-400 border border-slate-700',
};

export default function TicketCard({ booking }: { booking: Booking }) {
  const [prediction, setPrediction] = useState<AiWaitlistPrediction | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const hasWaitlisted = booking.passengers.some((p) => p.status === 'WAITLIST');

  async function handlePredict() {
    setLoading(true);
    setError(null);
    try {
      const result = await predictWaitlist(booking.bookingId);
      setPrediction(result);
    } catch (err) {
      setError(extractErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="glass-card glass-card-hover p-5">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div>
          <h3 className="font-semibold text-slate-100">
            {booking.trainName} <span className="text-slate-500">#{booking.trainNumber}</span>
          </h3>
          <p className="text-sm text-slate-400">
            {booking.sourceStation} → {booking.destinationStation} · {booking.journeyDate}
          </p>
        </div>
        <span className="rounded-full border border-slate-700 bg-slate-800/60 px-3 py-1 text-xs font-semibold text-slate-300">
          {booking.status.replace(/_/g, ' ')}
        </span>
      </div>

      <div className="mt-4 divide-y divide-slate-800 rounded-lg border border-slate-800">
        {booking.passengers.map((p, idx) => (
          <div key={idx} className="flex items-center justify-between px-3 py-2 text-sm">
            <div>
              <p className="font-medium text-slate-200">{p.name}</p>
              <p className="text-xs text-slate-500">
                {p.age} yrs · {p.gender}
              </p>
            </div>
            <div className="text-right">
              <span className={`rounded-full px-2 py-0.5 text-xs font-semibold ${STATUS_STYLES[p.status] || 'bg-slate-800 text-slate-400'}`}>
                {p.status}
              </span>
              {p.seatNumber && (
                <p className="mt-1 text-xs text-slate-500">
                  Coach {p.coachNumber} · Seat {p.seatNumber} ({p.berthType})
                </p>
              )}
              {p.queuePosition && <p className="mt-1 text-xs text-slate-500">Position {p.queuePosition}</p>}
            </div>
          </div>
        ))}
      </div>

      {hasWaitlisted && (
        <div className="mt-3 rounded-lg border border-brand-500/20 bg-brand-500/5 p-3">
          {!prediction && (
            <button
              onClick={handlePredict}
              disabled={loading}
              className="inline-flex items-center gap-1.5 rounded-md bg-brand-600 px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-brand-500 hover:shadow-glow-sm disabled:opacity-60"
            >
              <Sparkles className="h-3.5 w-3.5" />
              {loading ? 'Predicting…' : 'AI: Predict confirmation chances'}
            </button>
          )}
          {error && <p className="mt-2 text-xs text-red-400">{error}</p>}
          <AnimatePresence>
            {prediction && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                transition={{ duration: 0.3 }}
                className="overflow-hidden text-sm"
              >
                <div className="flex items-center gap-2 pt-1">
                  <span className="font-semibold text-slate-100">
                    {(prediction.confirmation_probability * 100).toFixed(0)}% chance of confirmation
                  </span>
                  <span className={`rounded-full px-2 py-0.5 text-xs font-semibold ${CONFIDENCE_STYLES[prediction.confidence_level]}`}>
                    {prediction.confidence_level} confidence
                  </span>
                </div>
                {prediction.expected_confirmation_days_before_departure != null && (
                  <p className="mt-1 text-xs text-slate-400">
                    Likely to confirm ~{prediction.expected_confirmation_days_before_departure} day(s) before departure.
                  </p>
                )}
                <p className="mt-1 text-xs text-slate-500">{prediction.reasoning}</p>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      )}

      <div className="mt-4 flex justify-between text-sm">
        <span className="text-slate-400">Quota: {booking.quotaType}</span>
        <span className="font-semibold text-slate-100">₹{booking.totalFare.toFixed(2)}</span>
      </div>
    </div>
  );
}
