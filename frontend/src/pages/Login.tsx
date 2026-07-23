import { FormEvent, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { TrainFront } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { extractErrorMessage } from '../api/client';
import ErrorBanner from '../components/ErrorBanner';
import Hero3DScene from '../components/hero3d/Hero3DScene';
import { popIn } from '../lib/motion';

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      await login(email, password);
      const redirectTo = (location.state as { from?: Location })?.from?.pathname || '/search';
      navigate(redirectTo, { replace: true });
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
        <h1 className="text-2xl font-bold text-white">Welcome back</h1>
        <p className="mt-1 text-sm text-slate-400">Log in to book and manage your train tickets.</p>

        {error && (
          <div className="mt-4">
            <ErrorBanner message={error} />
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <div>
            <label htmlFor="login-email" className="label-dark">Email</label>
            <input
              id="login-email"
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="input-dark mt-1"
              placeholder="you@example.com"
            />
          </div>
          <div>
            <label htmlFor="login-password" className="label-dark">Password</label>
            <input
              id="login-password"
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="input-dark mt-1"
              placeholder="••••••••"
            />
          </div>
          <button type="submit" disabled={submitting} className="btn-primary w-full">
            {submitting ? 'Logging in…' : 'Log in'}
          </button>
        </form>

        <p className="mt-6 text-center text-sm text-slate-400">
          Don&apos;t have an account?{' '}
          <Link to="/signup" className="font-medium text-brand-400 hover:underline">
            Sign up
          </Link>
        </p>
      </motion.div>
      </div>
    </div>
  );
}
