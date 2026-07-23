import { apiClient } from './client';
import { AdminDashboard, Booking, PageResponse } from '../types';

export async function getDashboard(): Promise<AdminDashboard> {
  const { data } = await apiClient.get<AdminDashboard>('/admin/dashboard');
  return data;
}

export interface AdminTrain {
  id: string;
  trainNumber: string;
  name: string;
  trainType: string;
  totalDistanceKm: number;
  active: boolean;
  runsOnDays: string;
}

export async function listTrains(page = 0, size = 20): Promise<PageResponse<AdminTrain>> {
  const { data } = await apiClient.get<PageResponse<AdminTrain>>('/admin/trains', { params: { page, size } });
  return data;
}

export interface CreateTrainPayload {
  trainNumber: string;
  name: string;
  sourceStationCode: string;
  destinationStationCode: string;
  trainType: string;
  totalDistanceKm: number;
  baseFarePerKm: number;
  runsOnDays: string;
}

export async function createTrain(payload: CreateTrainPayload): Promise<AdminTrain> {
  const { data } = await apiClient.post<AdminTrain>('/admin/trains', payload);
  return data;
}

export async function setTrainActive(trainId: string, active: boolean): Promise<void> {
  await apiClient.patch(`/admin/trains/${trainId}/active`, null, { params: { active } });
}

export async function listAllBookings(page = 0, size = 20): Promise<PageResponse<Booking>> {
  const { data } = await apiClient.get<PageResponse<Booking>>('/admin/bookings', { params: { page, size } });
  return data;
}

export async function updateTrainStatus(
  trainId: string,
  journeyDate: string,
  status: string,
  stationCode?: string,
  delayMinutes?: number
): Promise<void> {
  await apiClient.post(`/admin/trains/${trainId}/status`, null, {
    params: { journeyDate, status, stationCode, delayMinutes },
  });
}
