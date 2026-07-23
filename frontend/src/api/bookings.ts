import { apiClient } from './client';
import { Booking, PageResponse, PassengerInput } from '../types';

export interface CreateBookingPayload {
  trainId: string;
  journeyDate: string;
  sourceStationCode: string;
  destinationStationCode: string;
  coachType: string;
  quotaType: string;
  passengers: PassengerInput[];
  idempotencyKey: string;
}

export async function createBooking(payload: CreateBookingPayload): Promise<Booking> {
  const { data } = await apiClient.post<Booking>('/bookings', payload);
  return data;
}

export async function getBookingByPnr(pnr: string): Promise<Booking> {
  const { data } = await apiClient.get<Booking>(`/bookings/pnr/${pnr}`);
  return data;
}

export async function getMyBookings(page = 0, size = 10): Promise<PageResponse<Booking>> {
  const { data } = await apiClient.get<PageResponse<Booking>>('/bookings/my', { params: { page, size } });
  return data;
}

export async function cancelBooking(bookingId: string, reason?: string): Promise<Booking> {
  const { data } = await apiClient.post<Booking>(`/bookings/${bookingId}/cancel`, null, {
    params: reason ? { reason } : {},
  });
  return data;
}

export interface TatkalPayload {
  trainId: string;
  journeyDate: string;
  sourceStationCode: string;
  destinationStationCode: string;
  coachType: string;
  passengers: PassengerInput[];
  idempotencyKey: string;
}

export interface TatkalQueueStatus {
  queueEntryId: string;
  status: string;
  message: string;
  pnr?: string;
}

export async function submitTatkal(payload: TatkalPayload): Promise<TatkalQueueStatus> {
  const { data } = await apiClient.post<TatkalQueueStatus>('/tatkal', payload);
  return data;
}

export async function getTatkalStatus(queueEntryId: string): Promise<TatkalQueueStatus> {
  const { data } = await apiClient.get<TatkalQueueStatus>(`/tatkal/${queueEntryId}`);
  return data;
}
