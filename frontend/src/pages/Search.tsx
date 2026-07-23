import { FormEvent, useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import StationAutocomplete from '../components/StationAutocomplete';
import LoadingSpinner from '../components/LoadingSpinner';
import ErrorBanner from '../components/ErrorBanner';
import DelayPredictionBadge from '../components/DelayPredictionBadge';
import { searchTrains } from '../api/trains';
import { PageResponse, TrainSearchResult } from '../types';
import { extractErrorMessage } from '../api/client';
import { fadeUp, staggerContainer } from '../lib/motion';

const COACH_LABELS: Record<string, string> = {
  SLEEPER: 'Sleeper',
  THIRD_AC: '3A',
  SECOND_AC: '2A',
  FIRST_AC: '1A',
  CHAIR_CAR: 'Chair Car',
};

function formatDuration(minutes: number) {
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  return `${h}h ${m}m`;
}

export default function Search() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [source, setSource] = useState(() => searchParams.get('source') || '');
  const [destination, setDestination] = useState(() => searchParams.get('destination') || '');
  const [date, setDate] = useState(() => searchParams.get('date') || new Date().toISOString().slice(0, 10));
  const [results, setResults] = useState<PageResponse<TrainSearchResult> | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [searched, setSearched] = useState(false);

  async function runSearch(page = 0, srcOverride?: string, destOverride?: string, dateOverride?: string) {
    const src = srcOverride ?? source;
    const dest = destOverride ?? destination;
    const jDate = dateOverride ?? date;
    if (!src || !dest) {
      setError('Please select both source and destination stations.');
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const data = await searchTrains(src, dest, jDate, page, 10);
      setResults(data);
      setSearched(true);
    } catch (err) {
      setError(extractErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }

  // Auto-run search when arriving from a "popular route" link on the landing page.
  useEffect(() => {
    const srcParam = searchParams.get('source');
    const destParam = searchParams.get('destination');
    if (srcParam && destParam) {
      runSearch(0, srcParam, destParam, searchParams.get('date') || date);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    runSearch(0);
  }

  function bookClass(trainId: string, coachType: string) {
    const params = new URLSearchParams({ source, destination, date, coachType, quotaType: 'GENERAL' });
    navigate(`/book/${trainId}/seats?${params.toString()}`);
  }

  return (
    <div className="space-y-6">
      <div className="glass-card p-6">
        <h1 className="font-display text-xl font-bold text-white">Search Trains</h1>
        <form onSubmit={handleSubmit} className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-4">
          <StationAutocomplete label="From" value={source} onSelect={(code) => setSource(code)} />
          <StationAutocomplete label="To" value={destination} onSelect={(code) => setDestination(code)} />
          <div>
            <label className="label-dark">Journey date</label>
            <input
              type="date"
              min={new Date().toISOString().slice(0, 10)}
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className="input-dark mt-1"
            />
          </div>
          <div className="flex items-end">
            <button type="submit" className="btn-primary w-full">
              Search
            </button>
          </div>
        </form>
      </div>

      {error && <ErrorBanner message={error} onRetry={() => runSearch(results?.number ?? 0)} />}
      {loading && <LoadingSpinner label="Finding the best trains for you…" />}

      {!loading && searched && results && results.content.length === 0 && (
        <div className="glass-card p-8 text-center text-slate-400">
          No trains found for this route on the selected date. Try a nearby date or route.
        </div>
      )}

      {!loading && results && results.content.length > 0 && (
        <motion.div className="space-y-4" initial="hidden" animate="visible" variants={staggerContainer(0.06)}>
          {results.content.map((train) => (
            <motion.div key={train.trainId} variants={fadeUp} className="glass-card glass-card-hover p-5">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <h2 className="font-semibold text-slate-100">
                    {train.trainName} <span className="text-slate-500">#{train.trainNumber}</span>
                  </h2>
                  <p className="text-xs uppercase tracking-wide text-slate-500">{train.trainType}</p>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    onClick={() => navigate(`/trains/${train.trainId}/live?date=${train.journeyDate}`)}
                    className="rounded-md border border-slate-700 px-3 py-1 text-xs font-medium text-slate-300 transition hover:border-slate-600 hover:bg-white/5"
                  >
                    Live status {train.delayMinutes > 0 ? `· +${train.delayMinutes}m late` : ''}
                  </button>
                  <DelayPredictionBadge trainId={train.trainId} date={train.journeyDate} />
                </div>
              </div>

              <div className="mt-4 flex flex-wrap items-center gap-6 text-sm">
                <div>
                  <p className="text-lg font-bold text-white">{train.departureTime?.slice(0, 5)}</p>
                  <p className="text-xs text-slate-500">{train.sourceStation.code}</p>
                </div>
                <div className="flex flex-col items-center text-slate-500">
                  <span className="text-xs">{formatDuration(train.durationMinutes)}</span>
                  <div className="h-px w-16 bg-slate-700" />
                </div>
                <div>
                  <p className="text-lg font-bold text-white">{train.arrivalTime?.slice(0, 5)}</p>
                  <p className="text-xs text-slate-500">{train.destinationStation.code}</p>
                </div>
              </div>

              <div className="mt-4 flex flex-wrap gap-2">
                {train.availability.map((cls) => (
                  <button
                    key={cls.coachType}
                    disabled={cls.availableSeats === 0}
                    onClick={() => bookClass(train.trainId, cls.coachType)}
                    className="min-w-[110px] rounded-lg border border-brand-500/30 bg-brand-500/10 px-3 py-2 text-left text-xs font-medium text-brand-300 transition hover:border-brand-500/50 hover:bg-brand-500/20 disabled:cursor-not-allowed disabled:border-slate-800 disabled:bg-slate-900/40 disabled:text-slate-600"
                  >
                    <div>{COACH_LABELS[cls.coachType] || cls.coachType}</div>
                    <div className="mt-0.5 font-semibold">
                      {cls.availableSeats > 0 ? `${cls.availableSeats} left` : 'Full'}
                    </div>
                    <div className="text-slate-400">₹{cls.fare.toFixed(0)}</div>
                  </button>
                ))}
              </div>
            </motion.div>
          ))}

          <div className="flex justify-center gap-2 pt-2">
            <button
              disabled={results.number === 0}
              onClick={() => runSearch(results.number - 1)}
              className="rounded-md border border-slate-700 px-3 py-1.5 text-sm text-slate-300 transition hover:bg-white/5 disabled:opacity-40"
            >
              Previous
            </button>
            <span className="px-2 py-1.5 text-sm text-slate-400">
              Page {results.number + 1} of {Math.max(results.totalPages, 1)}
            </span>
            <button
              disabled={results.number + 1 >= results.totalPages}
              onClick={() => runSearch(results.number + 1)}
              className="rounded-md border border-slate-700 px-3 py-1.5 text-sm text-slate-300 transition hover:bg-white/5 disabled:opacity-40"
            >
              Next
            </button>
          </div>
        </motion.div>
      )}
    </div>
  );
}
