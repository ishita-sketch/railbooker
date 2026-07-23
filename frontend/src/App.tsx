import { Navigate, Route, Routes } from 'react-router-dom';
import Navbar from './components/Navbar';
import ChatAssistant from './components/ChatAssistant';
import ProtectedRoute from './components/ProtectedRoute';
import PageTransition from './components/PageTransition';
import BackgroundFX from './components/BackgroundFX';
import Home from './pages/Home';
import Login from './pages/Login';
import Signup from './pages/Signup';
import Search from './pages/Search';
import SeatSelection from './pages/SeatSelection';
import Payment from './pages/Payment';
import MyTickets from './pages/MyTickets';
import PnrStatus from './pages/PnrStatus';
import LiveTracking from './pages/LiveTracking';
import AdminDashboard from './pages/AdminDashboard';
import BookingConfirmation from './pages/BookingConfirmation';

export default function App() {
  return (
    <div className="flex min-h-screen flex-col">
      <BackgroundFX />
      <Navbar />
      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-6">
        <PageTransition>
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/login" element={<Login />} />
            <Route path="/signup" element={<Signup />} />
            <Route path="/search" element={<Search />} />
            <Route path="/pnr-status" element={<PnrStatus />} />
            <Route path="/trains/:trainId/live" element={<LiveTracking />} />

            <Route element={<ProtectedRoute />}>
              <Route path="/book/:trainId/seats" element={<SeatSelection />} />
              <Route path="/book/:bookingId/payment" element={<Payment />} />
              <Route path="/booking-confirmation/:pnr" element={<BookingConfirmation />} />
              <Route path="/my-tickets" element={<MyTickets />} />
            </Route>

            <Route element={<ProtectedRoute adminOnly />}>
              <Route path="/admin" element={<AdminDashboard />} />
            </Route>

            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </PageTransition>
      </main>
      <footer className="border-t border-slate-800/80 py-4 text-center text-xs text-slate-500">
        RailBooker — a demo train booking platform. Not affiliated with Indian Railways / IRCTC.
      </footer>
      <ChatAssistant />
    </div>
  );
}
