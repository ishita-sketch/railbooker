import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { TicketX } from 'lucide-react';
import { getMyBookings, cancelBooking } from '../api/bookings';
import { Booking, PageResponse } from '../types';
import LoadingSpinner from '../components/LoadingSpinner';
import ErrorBanner from '../components/ErrorBanner';
import TicketCard from '../components/TicketCard';
import { extractErrorMessage } from '../api/client';
import { fadeUp, staggerContainer } from '../lib/motion';

export default function MyTickets() {
  const [bookings, setBookings] = useState<PageResponse<Booking> | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [cancellingId, setCancellingId] = useState<string | null>(null);

  async function load(page = 0) {
    setLoading(true);
    setError(null);
    try {
      const data = await getMyBookings(page, 10);
      setBookings(data);
    } catch (err) {
      setError(extractErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load(0);
  }, []);

  async function handleCancel(bookingId: string) {
    if (!confirm('Cancel this booking? Refund amount depends on how close it is to departure.')) return;
    setCancellingId(bookingId);
    try {
      await cancelBooking(bookingId, 'Cancelled by user');
      await load(bookings?.number ?? 0);
    } catch (err) {
      setError(extractErrorMessage(err));
    } finally {
      setCancellingId(null);
    }
  }

  if (loading) return <LoadingSpinner label="Loading your tickets…" />;

  return (
    <div className="space-y-4">
      <h1 className="font-display text-xl font-bold text-white">My Tickets</h1>
      {error && <ErrorBanner message={error} onRetry={() => load(bookings?.number ?? 0)} />}

      {bookings && bookings.content.length === 0 && (
        <div className="glass-card flex flex-col items-center gap-3 p-10 text-center">
          <motion.span
            animate={{ y: [0, -6, 0] }}
            transition={{ duration: 2, repeat: Infinity, ease: 'easeInOut' }}
            className="flex h-14 w-14 items-center justify-center rounded-full bg-brand-500/10 text-brand-300"
          >
            <TicketX className="h-7 w-7" />
          </motion.span>
          <p className="text-sm text-slate-400">You haven&apos;t booked any tickets yet.</p>
          <Link to="/search" className="btn-primary">
            Search Trains
          </Link>
        </div>
      )}

      <motion.div className="space-y-4" initial="hidden" animate="visible" variants={staggerContainer(0.08)}>
        {bookings?.content.map((booking) => (
          <motion.div key={booking.bookingId} variants={fadeUp} className="space-y-2">
            <TicketCard booking={booking} />
            {booking.status !== 'CANCELLED' && booking.status !== 'EXPIRED' && (
              <button
                onClick={() => handleCancel(booking.bookingId)}
                disabled={cancellingId === booking.bookingId}
                className="rounded-md border border-red-500/30 px-3 py-1.5 text-xs font-medium text-red-400 transition hover:bg-red-500/10 disabled:opacity-50"
              >
                {cancellingId === booking.bookingId ? 'Cancelling…' : 'Cancel booking'}
              </button>
            )}
          </motion.div>
        ))}
      </motion.div>

      {bookings && bookings.totalPages > 1 && (
        <div className="flex justify-center gap-2 pt-2">
          <button
            disabled={bookings.number === 0}
            onClick={() => load(bookings.number - 1)}
            className="rounded-md border border-slate-700 px-3 py-1.5 text-sm text-slate-300 transition hover:bg-white/5 disabled:opacity-40"
          >
            Previous
          </button>
          <span className="px-2 py-1.5 text-sm text-slate-400">
            Page {bookings.number + 1} of {bookings.totalPages}
          </span>
          <button
            disabled={bookings.number + 1 >= bookings.totalPages}
            onClick={() => load(bookings.number + 1)}
            className="rounded-md border border-slate-700 px-3 py-1.5 text-sm text-slate-300 transition hover:bg-white/5 disabled:opacity-40"
          >
            Next
          </button>
        </div>
      )}
    </div>
  );
}
