import { FormEvent, useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import * as adminApi from '../api/admin';
import { AdminDashboard as DashboardStats, Booking } from '../types';
import LoadingSpinner from '../components/LoadingSpinner';
import ErrorBanner from '../components/ErrorBanner';
import { extractErrorMessage } from '../api/client';
import { fadeUp, staggerContainer } from '../lib/motion';

type Tab = 'overview' | 'trains' | 'bookings';

function StatCard({ label, value }: { label: string; value: string | number }) {
  return (
    <motion.div variants={fadeUp} className="glass-card glass-card-hover p-4">
      <p className="text-xs font-medium uppercase tracking-wide text-slate-500">{label}</p>
      <p className="mt-1 text-2xl font-bold text-white">{value}</p>
    </motion.div>
  );
}

export default function AdminDashboard() {
  const [tab, setTab] = useState<Tab>('overview');
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    adminApi
      .getDashboard()
      .then(setStats)
      .catch((err) => setError(extractErrorMessage(err)))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="space-y-6">
      <h1 className="font-display text-xl font-bold text-white">Admin Dashboard</h1>

      <div className="flex gap-2 border-b border-slate-800">
        {(['overview', 'trains', 'bookings'] as Tab[]).map((t) => (
          <button
            key={t}
            onClick={() => setTab(t)}
            className={`px-4 py-2 text-sm font-medium capitalize transition ${
              tab === t ? 'border-b-2 border-brand-500 text-brand-300' : 'text-slate-500 hover:text-slate-300'
            }`}
          >
            {t}
          </button>
        ))}
      </div>

      {tab === 'overview' && (
        <>
          {loading && <LoadingSpinner />}
          {error && <ErrorBanner message={error} />}
          {stats && (
            <motion.div
              className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4"
              initial="hidden"
              animate="visible"
              variants={staggerContainer(0.06)}
            >
              <StatCard label="Total users" value={stats.totalUsers} />
              <StatCard label="Total trains" value={stats.totalTrains} />
              <StatCard label="Bookings today" value={stats.totalBookingsToday} />
              <StatCard label="Confirmed today" value={stats.confirmedBookingsToday} />
              <StatCard label="Cancelled today" value={stats.cancelledBookingsToday} />
              <StatCard label="Revenue today" value={`₹${stats.revenueToday.toFixed(0)}`} />
              <StatCard label="Tatkal queue" value={stats.activeTatkalQueueSize} />
            </motion.div>
          )}
        </>
      )}

      {tab === 'trains' && <TrainsPanel />}
      {tab === 'bookings' && <BookingsPanel />}
    </div>
  );
}

function TrainsPanel() {
  const [trains, setTrains] = useState<adminApi.AdminTrain[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState<adminApi.CreateTrainPayload>({
    trainNumber: '',
    name: '',
    sourceStationCode: '',
    destinationStationCode: '',
    trainType: 'SUPERFAST',
    totalDistanceKm: 0,
    baseFarePerKm: 1.5,
    runsOnDays: 'MON,TUE,WED,THU,FRI,SAT,SUN',
  });

  async function load() {
    setLoading(true);
    setError(null);
    try {
      const data = await adminApi.listTrains(0, 50);
      setTrains(data.content);
    } catch (err) {
      setError(extractErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
  }, []);

  async function handleCreate(e: FormEvent) {
    e.preventDefault();
    setError(null);
    try {
      await adminApi.createTrain(form);
      setShowForm(false);
      await load();
    } catch (err) {
      setError(extractErrorMessage(err));
    }
  }

  async function toggleActive(trainId: string, active: boolean) {
    try {
      await adminApi.setTrainActive(trainId, !active);
      await load();
    } catch (err) {
      setError(extractErrorMessage(err));
    }
  }

  return (
    <div className="space-y-4">
      <div className="flex justify-end">
        <button onClick={() => setShowForm((v) => !v)} className="btn-primary">
          {showForm ? 'Cancel' : '+ Add train'}
        </button>
      </div>

      {showForm && (
        <form onSubmit={handleCreate} className="glass-card grid grid-cols-1 gap-3 p-4 sm:grid-cols-3">
          <input required placeholder="Train number" value={form.trainNumber}
            onChange={(e) => setForm({ ...form, trainNumber: e.target.value })}
            className="input-dark" />
          <input required placeholder="Train name" value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            className="input-dark sm:col-span-2" />
          <input required placeholder="Source code (e.g. NDLS)" value={form.sourceStationCode}
            onChange={(e) => setForm({ ...form, sourceStationCode: e.target.value.toUpperCase() })}
            className="input-dark" />
          <input required placeholder="Destination code (e.g. BCT)" value={form.destinationStationCode}
            onChange={(e) => setForm({ ...form, destinationStationCode: e.target.value.toUpperCase() })}
            className="input-dark" />
          <input required placeholder="Train type" value={form.trainType}
            onChange={(e) => setForm({ ...form, trainType: e.target.value })}
            className="input-dark" />
          <input required type="number" placeholder="Distance (km)" value={form.totalDistanceKm || ''}
            onChange={(e) => setForm({ ...form, totalDistanceKm: Number(e.target.value) })}
            className="input-dark" />
          <input required type="number" step="0.1" placeholder="Fare per km" value={form.baseFarePerKm || ''}
            onChange={(e) => setForm({ ...form, baseFarePerKm: Number(e.target.value) })}
            className="input-dark" />
          <input required placeholder="Runs on days (MON,TUE,...)" value={form.runsOnDays}
            onChange={(e) => setForm({ ...form, runsOnDays: e.target.value })}
            className="input-dark sm:col-span-3" />
          <button type="submit" className="btn-primary sm:col-span-3">
            Create train
          </button>
        </form>
      )}

      {error && <ErrorBanner message={error} />}
      {loading ? (
        <LoadingSpinner />
      ) : (
        <div className="glass-card overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-white/5 text-xs uppercase text-slate-500">
              <tr>
                <th className="px-4 py-2">Number</th>
                <th className="px-4 py-2">Name</th>
                <th className="px-4 py-2">Type</th>
                <th className="px-4 py-2">Distance</th>
                <th className="px-4 py-2">Active</th>
                <th className="px-4 py-2"></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800">
              {trains.map((t) => (
                <tr key={t.id} className="text-slate-300">
                  <td className="px-4 py-2 font-mono">{t.trainNumber}</td>
                  <td className="px-4 py-2">{t.name}</td>
                  <td className="px-4 py-2">{t.trainType}</td>
                  <td className="px-4 py-2">{t.totalDistanceKm} km</td>
                  <td className="px-4 py-2">
                    <span
                      className={`rounded-full border px-2 py-0.5 text-xs font-semibold ${
                        t.active
                          ? 'border-emerald-500/30 bg-emerald-500/10 text-emerald-300'
                          : 'border-slate-700 bg-slate-800/60 text-slate-400'
                      }`}
                    >
                      {t.active ? 'Active' : 'Inactive'}
                    </span>
                  </td>
                  <td className="px-4 py-2">
                    <button onClick={() => toggleActive(t.id, t.active)} className="text-xs font-medium text-brand-400 hover:underline">
                      {t.active ? 'Deactivate' : 'Activate'}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

function BookingsPanel() {
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    adminApi
      .listAllBookings(0, 50)
      .then((data) => setBookings(data.content))
      .catch((err) => setError(extractErrorMessage(err)))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <LoadingSpinner />;
  if (error) return <ErrorBanner message={error} />;

  return (
    <div className="glass-card overflow-x-auto">
      <table className="w-full text-left text-sm">
        <thead className="bg-white/5 text-xs uppercase text-slate-500">
          <tr>
            <th className="px-4 py-2">PNR</th>
            <th className="px-4 py-2">Train</th>
            <th className="px-4 py-2">Route</th>
            <th className="px-4 py-2">Date</th>
            <th className="px-4 py-2">Status</th>
            <th className="px-4 py-2">Fare</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-800">
          {bookings.map((b) => (
            <tr key={b.bookingId} className="text-slate-300">
              <td className="px-4 py-2 font-mono">{b.pnr}</td>
              <td className="px-4 py-2">{b.trainNumber}</td>
              <td className="px-4 py-2">
                {b.sourceStation} → {b.destinationStation}
              </td>
              <td className="px-4 py-2">{b.journeyDate}</td>
              <td className="px-4 py-2">{b.status}</td>
              <td className="px-4 py-2">₹{b.totalFare.toFixed(0)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
