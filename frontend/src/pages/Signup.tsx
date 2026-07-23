import { FormEvent, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { TrainFront } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { extractErrorMessage } from '../api/client';
import ErrorBanner from '../components/ErrorBanner';
import Hero3DScene from '../components/hero3d/Hero3DScene';
import { popIn } from '../lib/motion';

export default function Signup() {
  const { signup } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ fullName: '', email: '', phone: '', password: '', gender: 'MALE', age: '' });
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  function update<K extends keyof typeof form>(key: K, value: string) {
    setForm((prev) => ({ ...prev, [key]: value }));
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      await signup({
        fullName: form.fullName,
        email: form.email,
        phone: form.phone,
        password: form.password,
        gender: form.gender,
        age: form.age ? Number(form.age) : undefined,
      });
      navigate('/search', { replace: true });
    } catch (err) {
      setError(extractErrorMessage(err));
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="relative -mx-4 -mt-6 min-h-[calc(100vh-8rem)] overflow-hidden">
      <Hero3DScene className="absolute inset-0 h-full w-full" />
      <div className="pointer-events-none absolute inset-0 bg-slate-950/65" />

      <div className="relative z-10 mx-auto flex min-h-[calc(100vh-8rem)] max-w-md items-center px-4 py-10">
      <motion.div initial="hidden" animate="visible" variants={popIn} className="glass-card w-full p-8">
        <span className="mb-4 flex h-11 w-11 items-center justify-center rounded-xl bg-hero-gradient text-white shadow-glow-sm">
          <TrainFront className="h-6 w-6" strokeWidth={2.25} />
        </span>
        <h1 className="text-2xl font-bold text-white">Create your account</h1>
        <p className="mt-1 text-sm text-slate-400">Book train tickets in seconds.</p>

        {error && (
          <div className="mt-4">
            <ErrorBanner message={error} />
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <div>
            <label htmlFor="signup-fullname" className="label-dark">Full name</label>
            <input
              id="signup-fullname"
              required
              value={form.fullName}
              onChange={(e) => update('fullName', e.target.value)}
              className="input-dark mt-1"
            />
          </div>
          <div>
            <label htmlFor="signup-email" className="label-dark">Email</label>
            <input
              id="signup-email"
              type="email"
              required
              value={form.email}
              onChange={(e) => update('email', e.target.value)}
              className="input-dark mt-1"
            />
          </div>
          <div>
            <label htmlFor="signup-phone" className="label-dark">Phone (10 digits)</label>
            <input
              id="signup-phone"
              required
              pattern="[6-9][0-9]{9}"
              title="Enter a valid 10-digit mobile number"
              value={form.phone}
              onChange={(e) => update('phone', e.target.value)}
              className="input-dark mt-1"
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label htmlFor="signup-age" className="label-dark">Age</label>
              <input
                id="signup-age"
                type="number"
                min={1}
                max={120}
                value={form.age}
                onChange={(e) => update('age', e.target.value)}
                className="input-dark mt-1"
              />
            </div>
            <div>
              <label htmlFor="signup-gender" className="label-dark">Gender</label>
              <select
                id="signup-gender"
                value={form.gender}
                onChange={(e) => update('gender', e.target.value)}
                className="input-dark mt-1"
              >
                <option value="MALE">Male</option>
                <option value="FEMALE">Female</option>
                <option value="OTHER">Other</option>
              </select>
            </div>
          </div>
          <div>
            <label htmlFor="signup-password" className="label-dark">Password</label>
            <input
              id="signup-password"
              type="password"
              required
              minLength={8}
              value={form.password}
              onChange={(e) => update('password', e.target.value)}
              className="input-dark mt-1"
              placeholder="At least 8 characters, 1 upper, 1 lower, 1 digit"
            />
          </div>
          <button type="submit" disabled={submitting} className="btn-primary w-full">
            {submitting ? 'Creating account…' : 'Sign up'}
          </button>
        </form>

        <p className="mt-6 text-center text-sm text-slate-400">
          Already have an account?{' '}
          <Link to="/login" className="font-medium text-brand-400 hover:underline">
            Log in
          </Link>
        </p>
      </motion.div>
      </div>
    </div>
  );
}
