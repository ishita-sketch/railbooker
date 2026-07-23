import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import { CheckCircle2, XCircle } from 'lucide-react';
import { getBookingByPnr } from '../api/bookings';
import { Booking } from '../types';
import LoadingSpinner from '../components/LoadingSpinner';
import ErrorBanner from '../components/ErrorBanner';
import { extractErrorMessage } from '../api/client';
import TicketCard from '../components/TicketCard';

export default function BookingConfirmation() {
  const { pnr } = useParams<{ pnr: string }>();
  const [booking, setBooking] = useState<Booking | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!pnr) return;
    setLoading(true);
    getBookingByPnr(pnr)
      .then(setBooking)
      .catch((err) => setError(extractErrorMessage(err)))
      .finally(() => setLoading(false));
  }, [pnr]);

  if (loading) return <LoadingSpinner label="Fetching your ticket…" />;
  if (error) return <ErrorBanner message={error} />;
  if (!booking) return null;

  const success = booking.status !== 'CANCELLED' && booking.status !== 'EXPIRED';

  return (
    <div className="mx-auto max-w-xl space-y-4">
      <motion.div
        initial={{ opacity: 0, scale: 0.85 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ type: 'spring', stiffness: 220, damping: 16 }}
        className={`glass-card flex flex-col items-center gap-2 p-6 text-center ${
          success ? 'border-emerald-500/30' : 'border-red-500/30'
        }`}
      >
        <motion.span
          initial={{ scale: 0, rotate: -30 }}
          animate={{ scale: 1, rotate: 0 }}
          transition={{ type: 'spring', stiffness: 260, damping: 14, delay: 0.15 }}
        >
          {success ? (
            <CheckCircle2 className="h-12 w-12 text-emerald-400" strokeWidth={1.75} />
          ) : (
            <XCircle className="h-12 w-12 text-red-400" strokeWidth={1.75} />
          )}
        </motion.span>
        <p className={`font-display text-lg font-bold ${success ? 'text-emerald-300' : 'text-red-300'}`}>
          {success ? 'Booking confirmed!' : 'Booking not successful'}
        </p>
        <p className="text-sm text-slate-400">
          PNR: <span className="font-mono font-semibold text-slate-200">{booking.pnr}</span>
        </p>
      </motion.div>

      <TicketCard booking={booking} />

      <div className="flex gap-3">
        <Link to="/my-tickets" className="btn-secondary flex-1">
          View my tickets
        </Link>
        <Link to="/search" className="btn-primary flex-1">
          Book another train
        </Link>
      </div>
    </div>
  );
}
