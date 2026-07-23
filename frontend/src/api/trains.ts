import { apiClient } from './client';
import { PageResponse, SeatMap, StationInfo, TrainLiveStatus, TrainSearchResult } from '../types';

export async function searchStations(query: string): Promise<StationInfo[]> {
  if (!query || query.length < 2) return [];
  const { data } = await apiClient.get<StationInfo[]>('/stations/search', { params: { query } });
  return data;
}

export async function searchTrains(
  source: string,
  destination: string,
  date: string,
  page = 0,
  size = 10
): Promise<PageResponse<TrainSearchResult>> {
  const { data } = await apiClient.get<PageResponse<TrainSearchResult>>('/trains/search', {
    params: { source, destination, date, page, size },
  });
  return data;
}

export async function getSeatMap(trainId: string, coachType: string, date: string): Promise<SeatMap[]> {
  const { data } = await apiClient.get<SeatMap[]>(`/trains/${trainId}/seat-map`, {
    params: { coachType, date },
  });
  return data;
}

export async function getLiveStatus(trainId: string, date: string): Promise<TrainLiveStatus> {
  const { data } = await apiClient.get<TrainLiveStatus>(`/trains/${trainId}/status`, { params: { date } });
  return data;
}
