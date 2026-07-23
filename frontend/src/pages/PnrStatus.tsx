import { FormEvent, useState } from 'react';
import { getBookingByPnr } from '../api/bookings';
import { Booking } from '../types';
import ErrorBanner from '../components/ErrorBanner';
import LoadingSpinner from '../components/LoadingSpinner';
import TicketCard from '../components/TicketCard';
import { extractErrorMessage } from '../api/client';

export default function PnrStatus() {
  const [pnr, setPnr] = useState('');
  const [booking, setBooking] = useState<Booking | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setBooking(null);
    setLoading(true);
    try {
      const data = await getBookingByPnr(pnr.trim());
      setBooking(data);
    } catch (err) {
      setError(extractErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="mx-auto max-w-xl space-y-4">
      <div className="glass-card p-6">
        <h1 className="font-display text-xl font-bold text-white">Check PNR Status</h1>
        <form onSubmit={handleSubmit} className="mt-4 flex gap-2">
          <input
            required
            pattern="\d{10}"
            title="10-digit PNR number"
            value={pnr}
            onChange={(e) => setPnr(e.target.value)}
            placeholder="Enter 10-digit PNR"
            className="input-dark flex-1"
          />
          <button type="submit" className="btn-primary">
            Check
          </button>
        </form>
      </div>

      {loading && <LoadingSpinner />}
      {error && <ErrorBanner message={error} />}
      {booking && <TicketCard booking={booking} />}
    </div>
  );
}
