import { NavLink, useNavigate } from 'react-router-dom';
import { useState } from 'react';
import { AnimatePresence, motion, useScroll, useTransform } from 'framer-motion';
import { LogOut, Menu, TicketCheck, TrainFront, X } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const linkClass = ({ isActive }: { isActive: boolean }) =>
  `rounded-md px-3 py-2 text-sm font-medium transition ${
    isActive ? 'bg-brand-600 text-white shadow-glow-sm' : 'text-slate-300 hover:bg-white/5 hover:text-white'
  }`;

export default function Navbar() {
  const { isAuthenticated, isAdmin, user, logout } = useAuth();
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);

  // Header gains a soft shadow and becomes fully opaque only after the page has scrolled a
  // little, so it reads as "floating" over the hero at the very top and "docked" once you've
  // moved past it — a small touch that makes scrolling feel considered rather than static.
  const { scrollY } = useScroll();
  const headerShadow = useTransform(
    scrollY,
    [0, 80],
    ['0 0 0 rgba(0, 0, 0, 0)', '0 8px 30px rgba(0, 0, 0, 0.45)'],
  );
  const headerBg = useTransform(scrollY, [0, 80], ['rgba(2, 6, 23, 0.35)', 'rgba(2, 6, 23, 0.85)']);

  function handleLogout() {
    logout();
    navigate('/login');
  }

  const links = (
    <>
      <NavLink to="/search" className={linkClass} onClick={() => setMenuOpen(false)}>
        Search Trains
      </NavLink>
      {isAuthenticated && (
        <NavLink to="/my-tickets" className={linkClass} onClick={() => setMenuOpen(false)}>
          My Tickets
        </NavLink>
      )}
      <NavLink to="/pnr-status" className={linkClass} onClick={() => setMenuOpen(false)}>
        PNR Status
      </NavLink>
      {isAdmin && (
        <NavLink to="/admin" className={linkClass} onClick={() => setMenuOpen(false)}>
          Admin
        </NavLink>
      )}
    </>
  );

  return (
    <motion.header
      style={{ boxShadow: headerShadow, backgroundColor: headerBg }}
      className="sticky top-0 z-40 border-b border-white/10 backdrop-blur-md"
    >
      <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3">
        <NavLink to="/" className="flex items-center gap-2 font-display text-lg font-bold text-white">
          <motion.span
            whileHover={{ rotate: -8, scale: 1.06 }}
            transition={{ type: 'spring', stiffness: 300, damping: 15 }}
            className="flex h-9 w-9 items-center justify-center rounded-lg bg-hero-gradient text-white shadow-glow-sm"
          >
            <TrainFront className="h-5 w-5" strokeWidth={2.25} />
          </motion.span>
          RailBooker
        </NavLink>

        <nav className="hidden items-center gap-1 md:flex">{links}</nav>

        <div className="hidden items-center gap-3 md:flex">
          {isAuthenticated ? (
            <>
              <span className="text-sm text-slate-300">Hi, {user?.fullName.split(' ')[0]}</span>
              <button
                onClick={handleLogout}
                className="inline-flex items-center gap-1.5 rounded-md border border-slate-700 px-3 py-1.5 text-sm font-medium text-slate-300 transition hover:border-slate-600 hover:bg-white/5"
              >
                <LogOut className="h-4 w-4" />
                Logout
              </button>
            </>
          ) : (
            <>
              <NavLink to="/login" className="rounded-md px-3 py-1.5 text-sm font-medium text-slate-300 hover:bg-white/5 hover:text-white">
                Login
              </NavLink>
              <NavLink
                to="/signup"
                className="inline-flex items-center gap-1.5 rounded-md bg-brand-600 px-3 py-1.5 text-sm font-medium text-white transition hover:bg-brand-500 hover:shadow-glow-sm"
              >
                <TicketCheck className="h-4 w-4" />
                Sign Up
              </NavLink>
            </>
          )}
        </div>

        <button
          className="rounded-md border border-slate-700 p-2 text-slate-300 md:hidden"
          onClick={() => setMenuOpen((v) => !v)}
          aria-label="Toggle menu"
        >
          {menuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      <AnimatePresence initial={false}>
        {menuOpen && (
          <motion.div
            key="mobile-menu"
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
            className="overflow-hidden border-t border-white/10 bg-slate-950/95 md:hidden"
          >
            <div className="flex flex-col gap-1 px-4 py-3">
              {links}
              {isAuthenticated ? (
                <button
                  onClick={handleLogout}
                  className="mt-2 inline-flex items-center justify-center gap-1.5 rounded-md border border-slate-700 px-3 py-2 text-left text-sm text-slate-300"
                >
                  <LogOut className="h-4 w-4" />
                  Logout
                </button>
              ) : (
                <div className="mt-2 flex gap-2">
                  <NavLink
                    to="/login"
                    className="flex-1 rounded-md border border-slate-700 px-3 py-2 text-center text-sm text-slate-300"
                    onClick={() => setMenuOpen(false)}
                  >
                    Login
                  </NavLink>
                  <NavLink
                    to="/signup"
                    className="flex-1 rounded-md bg-brand-600 px-3 py-2 text-center text-sm text-white"
                    onClick={() => setMenuOpen(false)}
                  >
                    Sign Up
                  </NavLink>
                </div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.header>
  );
}
