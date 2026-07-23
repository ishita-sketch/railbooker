import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import TicketCard from '../components/TicketCard';
import { Booking } from '../types';

const booking: Booking = {
  bookingId: 'b1',
  pnr: '1234567890',
  status: 'CONFIRMED',
  quotaType: 'GENERAL',
  trainNumber: '12951',
  trainName: 'Mumbai Rajdhani Express',
  sourceStation: 'NDLS',
  destinationStation: 'BCT',
  journeyDate: '2026-08-01',
  totalFare: 2450.5,
  createdAt: '2026-07-01T10:00:00Z',
  passengers: [
    { name: 'Jane Doe', age: 30, gender: 'FEMALE', status: 'CONFIRMED', coachNumber: 'S1', seatNumber: 12, berthType: 'LOWER' },
    { name: 'John Doe', age: 32, gender: 'MALE', status: 'WAITLIST', queuePosition: 3 },
  ],
};

describe('TicketCard', () => {
  it('renders train, route and passenger details', () => {
    render(<TicketCard booking={booking} />);

    expect(screen.getByText(/Mumbai Rajdhani Express/)).toBeInTheDocument();
    expect(screen.getByText(/NDLS → BCT/)).toBeInTheDocument();
    expect(screen.getByText('Jane Doe')).toBeInTheDocument();
    expect(screen.getByText(/Coach S1 · Seat 12/)).toBeInTheDocument();
    expect(screen.getByText('John Doe')).toBeInTheDocument();
    expect(screen.getByText(/Position 3/)).toBeInTheDocument();
  });

  it('shows the total fare formatted with two decimals', () => {
    render(<TicketCard booking={booking} />);
    expect(screen.getByText('₹2450.50')).toBeInTheDocument();
  });
});
