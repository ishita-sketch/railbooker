import { useEffect, useMemo, useState } from 'react';
import { useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { getSeatMap } from '../api/trains';
import { createBooking } from '../api/bookings';
import { PassengerInput, SeatInfo, SeatMap } from '../types';
import LoadingSpinner from '../components/LoadingSpinner';
import ErrorBanner from '../components/ErrorBanner';
import { extractErrorMessage } from '../api/client';

interface PassengerForm {
  name: string;
  age: string;
  gender: string;
  seatId?: string;
}

const BERTH_COLORS: Record<string, string> = {
  LOWER: 'bg-emerald-500/10 border-emerald-500/30 text-emerald-300',
  MIDDLE: 'bg-sky-500/10 border-sky-500/30 text-sky-300',
  UPPER: 'bg-indigo-500/10 border-indigo-500/30 text-indigo-300',
  SIDE_LOWER: 'bg-amber-500/10 border-amber-500/30 text-amber-300',
  SIDE_UPPER: 'bg-purple-500/10 border-purple-500/30 text-purple-300',
};

function emptyPassenger(): PassengerForm {
  return { name: '', age: '', gender: 'MALE' };
}

export default function SeatSelection() {
  const { trainId } = useParams<{ trainId: string }>();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();

  const source = searchParams.get('source') || '';
  const destination = searchParams.get('destination') || '';
  const date = searchParams.get('date') || '';
  const coachType = searchParams.get('coachType') || 'SLEEPER';
  const quotaType = searchParams.get('quotaType') || 'GENERAL';

  const [seatMap, setSeatMap] = useState<SeatMap[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [passengers, setPassengers] = useState<PassengerForm[]>([emptyPassenger()]);
  const [activePassengerIdx, setActivePassengerIdx] = useState(0);

  useEffect(() => {
    if (!trainId || !date) return;
    setLoading(true);
    getSeatMap(trainId, coachType, date)
      .then(setSeatMap)
      .catch((err) => setError(extractErrorMessage(err)))
      .finally(() => setLoading(false));
  }, [trainId, coachType, date]);

  const selectedSeatIds = useMemo(() => new Set(passengers.map((p) => p.seatId).filter(Boolean)), [passengers]);

  function toggleSeat(seat: SeatInfo) {
    if (!seat.available || seat.locked) return;
    setPassengers((prev) => {
      const next = [...prev];
      const current = next[activePassengerIdx];
      if (current.seatId === seat.seatId) {
        next[activePassengerIdx] = { ...current, seatId: undefined };
      } else {
        next[activePassengerIdx] = { ...current, seatId: seat.seatId };
      }
      return next;
    });
  }

  function addPassenger() {
    if (passengers.length >= 6) return;
    setPassengers((prev) => [...prev, emptyPassenger()]);
    setActivePassengerIdx(passengers.length);
  }

  function removePassenger(idx: number) {
    setPassengers((prev) => prev.filter((_, i) => i !== idx));
    setActivePassengerIdx(0);
  }

  function updatePassenger(idx: number, field: keyof PassengerForm, value: string) {
    setPassengers((prev) => prev.map((p, i) => (i === idx ? { ...p, [field]: value } : p)));
  }

  async function handleSubmit() {
    setError(null);
    if (passengers.some((p) => !p.name.trim() || !p.age)) {
      setError('Please fill in name and age for every passenger.');
      return;
    }
    setSubmitting(true);
    try {
      const payloadPassengers: PassengerInput[] = passengers.map((p) => ({
        name: p.name.trim(),
        age: Number(p.age),
        gender: p.gender,
        preferredSeatId: p.seatId,
      }));

      const idempotencyKey = crypto.randomUUID();
      const booking = await createBooking({
        trainId: trainId!,
        journeyDate: date,
        sourceStationCode: source,
        destinationStationCode: destination,
        coachType,
        quotaType,
        passengers: payloadPassengers,
        idempotencyKey,
      });

      if (booking.status === 'CONFIRMED' || booking.status === 'WAITLISTED' || booking.status === 'PARTIALLY_CONFIRMED') {
        // Waitlisted-only bookings need no payment step change, but we still route through payment
        // for the fare already charged upfront in this simplified flow.
      }
      navigate(`/book/${booking.bookingId}/payment`, { state: { booking } });
    } catch (err) {
      setError(extractErrorMessage(err));
    } finally {
      setSubmitting(false);
    }
  }

  if (loading) return <LoadingSpinner label="Loading seat map…" />;

  return (
    <div className="space-y-6">
      <div className="glass-card p-5">
        <h1 className="font-display text-xl font-bold text-white">
          Select seats · {coachType.replace('_', ' ')} · {source} → {destination} · {date}
        </h1>
        <p className="mt-1 text-sm text-slate-400">
          Choose an active passenger below, then tap an available seat to assign it. Leave unassigned to let us auto-allocate.
        </p>
      </div>

      {error && <ErrorBanner message={error} />}

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2 space-y-4">
          {seatMap.map((coach) => (
            <div key={coach.coachId} className="glass-card p-4">
              <h2 className="mb-3 text-sm font-semibold text-slate-300">Coach {coach.coachNumber}</h2>
              <div className="grid grid-cols-6 gap-2 sm:grid-cols-8">
                {coach.seats.map((seat) => {
                  const isSelected = selectedSeatIds.has(seat.seatId);
                  const disabled = !seat.available || seat.locked;
                  return (
                    <button
                      key={seat.seatId}
                      disabled={disabled}
                      onClick={() => toggleSeat(seat)}
                      title={`${seat.berthType} · Seat ${seat.seatNumber}`}
                      className={`flex h-12 flex-col items-center justify-center rounded-md border text-[11px] font-medium transition ${
                        disabled
                          ? 'cursor-not-allowed border-slate-800 bg-slate-900/40 text-slate-600'
                          : isSelected
                          ? 'border-brand-500 bg-brand-600 text-white shadow-glow-sm'
                          : BERTH_COLORS[seat.berthType] || 'border-slate-700 bg-slate-900/40 text-slate-300'
                      }`}
                    >
                      <span>{seat.seatNumber}</span>
                      <span className="text-[9px] opacity-80">{seat.berthType.replace('_', ' ')}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          ))}
        </div>

        <div className="space-y-4">
          <div className="glass-card p-4">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-semibold text-slate-300">Passengers</h2>
              <button
                onClick={addPassenger}
                disabled={passengers.length >= 6}
                className="text-xs font-medium text-brand-400 hover:underline disabled:text-slate-600"
              >
                + Add passenger
              </button>
            </div>

            <div className="mt-3 space-y-3">
              {passengers.map((p, idx) => (
                <div
                  key={idx}
                  onClick={() => setActivePassengerIdx(idx)}
                  className={`cursor-pointer rounded-lg border p-3 text-sm ${
                    activePassengerIdx === idx ? 'border-brand-500 bg-brand-500/5 ring-1 ring-brand-500/30' : 'border-slate-800'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-medium text-slate-400">Passenger {idx + 1}</span>
                    {passengers.length > 1 && (
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          removePassenger(idx);
                        }}
                        className="text-xs text-red-400 hover:underline"
                      >
                        Remove
                      </button>
                    )}
                  </div>
                  <div className="mt-2 grid grid-cols-3 gap-2">
                    <input
                      placeholder="Name"
                      value={p.name}
                      onChange={(e) => updatePassenger(idx, 'name', e.target.value)}
                      className="col-span-3 rounded-md border border-slate-700 bg-slate-950/60 px-2 py-1.5 text-xs text-slate-100 placeholder-slate-500 focus:border-brand-500 focus:outline-none"
                    />
                    <input
                      placeholder="Age"
                      type="number"
                      min={1}
                      max={120}
                      value={p.age}
                      onChange={(e) => updatePassenger(idx, 'age', e.target.value)}
                      className="rounded-md border border-slate-700 bg-slate-950/60 px-2 py-1.5 text-xs text-slate-100 placeholder-slate-500 focus:border-brand-500 focus:outline-none"
                    />
                    <select
                      value={p.gender}
                      onChange={(e) => updatePassenger(idx, 'gender', e.target.value)}
                      className="col-span-2 rounded-md border border-slate-700 bg-slate-950/60 px-2 py-1.5 text-xs text-slate-100 focus:border-brand-500 focus:outline-none"
                    >
                      <option value="MALE">Male</option>
                      <option value="FEMALE">Female</option>
                      <option value="OTHER">Other</option>
                    </select>
                  </div>
                  {p.seatId && <p className="mt-1 text-[11px] text-brand-400">Seat assigned ✓</p>}
                </div>
              ))}
            </div>
          </div>

          <button onClick={handleSubmit} disabled={submitting} className="btn-primary w-full py-3">
            {submitting ? 'Booking…' : `Continue to payment (${passengers.length} passenger${passengers.length > 1 ? 's' : ''})`}
          </button>
        </div>
      </div>
    </div>
  );
}
