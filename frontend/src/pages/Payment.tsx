import { useState } from 'react';
import { useLocation, useNavigate, useParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import { TrainFront } from 'lucide-react';
import { Booking } from '../types';
import { useAuth } from '../context/AuthContext';
import { createPaymentOrder, openRazorpayCheckout, verifyPayment } from '../api/payments';
import { extractErrorMessage } from '../api/client';
import ErrorBanner from '../components/ErrorBanner';
import { popIn } from '../lib/motion';

export default function Payment() {
  const { bookingId } = useParams<{ bookingId: string }>();
  const location = useLocation();
  const navigate = useNavigate();
  const { user } = useAuth();

  const booking = (location.state as { booking?: Booking } | null)?.booking;
  const [error, setError] = useState<string | null>(null);
  const [paying, setPaying] = useState(false);

  if (!booking) {
    return (
      <div className="glass-card mx-auto max-w-md p-8 text-center">
        <p className="text-slate-300">
          We couldn&apos;t find this booking&apos;s details in your session (e.g. after a page refresh).
        </p>
        <button onClick={() => navigate('/my-tickets')} className="btn-primary mt-4">
          Go to My Tickets
        </button>
      </div>
    );
  }

  const confirmedBooking = booking;

  async function handlePay() {
    setError(null);
    setPaying(true);
    try {
      const idempotencyKey = crypto.randomUUID();
      const order = await createPaymentOrder(bookingId!, idempotencyKey);
      const verification = await openRazorpayCheckout(order, user?.email || '', user?.phone || '');
      await verifyPayment(verification);
      navigate(`/booking-confirmation/${confirmedBooking.pnr}`);
    } catch (err) {
      setError(extractErrorMessage(err));
    } finally {
      setPaying(false);
    }
  }

  return (
    <div className="mx-auto max-w-lg space-y-4">
      <motion.div initial="hidden" animate="visible" variants={popIn} className="glass-card p-6">
        <h1 className="font-display text-xl font-bold text-white">Confirm & Pay</h1>
        <div className="mt-4 space-y-2 text-sm text-slate-400">
          <div className="flex justify-between">
            <span>Train</span>
            <span className="font-medium text-slate-100">
              {booking.trainName} #{booking.trainNumber}
            </span>
          </div>
          <div className="flex justify-between">
            <span>Route</span>
            <span className="font-medium text-slate-100">
              {booking.sourceStation} → {booking.destinationStation}
            </span>
          </div>
          <div className="flex justify-between">
            <span>Journey date</span>
            <span className="font-medium text-slate-100">{booking.journeyDate}</span>
          </div>
          <div className="flex justify-between">
            <span>Passengers</span>
            <span className="font-medium text-slate-100">{booking.passengers.length}</span>
          </div>
          <div className="flex justify-between">
            <span>Status</span>
            <span className="font-medium text-slate-100">{booking.status.replace('_', ' ')}</span>
          </div>
          <div className="mt-3 flex justify-between border-t border-slate-800 pt-3 text-base">
            <span className="font-semibold text-slate-200">Total fare</span>
            <span className="font-bold text-accent-400">₹{booking.totalFare.toFixed(2)}</span>
          </div>
        </div>

        {error && (
          <div className="mt-4">
            <ErrorBanner message={error} />
          </div>
        )}

        <button onClick={handlePay} disabled={paying} className="btn-primary mt-6 w-full py-3">
          {paying ? (
            <span className="flex items-center gap-2">
              <motion.span
                animate={{ x: [0, 20, 0] }}
                transition={{ duration: 0.9, repeat: Infinity, ease: 'easeInOut' }}
                className="inline-block"
              >
                <TrainFront className="h-4 w-4" />
              </motion.span>
              Processing…
            </span>
          ) : (
            `Pay ₹${booking.totalFare.toFixed(2)} with Razorpay`
          )}
        </button>
        <p className="mt-3 text-center text-xs text-slate-500">
          Payments are processed securely by Razorpay. We never see or store your card details.
        </p>
      </motion.div>
    </div>
  );
}
