export interface UserInfo {
  id: string;
  email: string;
  fullName: string;
  phone: string;
  role: 'USER' | 'ADMIN';
}

export interface AuthResponse {
  accessToken: string;
  refreshToken: string;
  tokenType: string;
  user: UserInfo;
}

export interface StationInfo {
  code: string;
  name: string;
  city: string;
  state: string;
}

export interface SeatClassAvailability {
  coachType: string;
  totalSeats: number;
  availableSeats: number;
  fare: number;
}

export interface TrainSearchResult {
  trainId: string;
  trainNumber: string;
  trainName: string;
  trainType: string;
  sourceStation: StationInfo;
  destinationStation: StationInfo;
  departureTime: string;
  arrivalTime: string;
  journeyDate: string;
  durationMinutes: number;
  scheduleStatus: string;
  delayMinutes: number;
  availability: SeatClassAvailability[];
}

export interface PageResponse<T> {
  content: T[];
  totalElements: number;
  totalPages: number;
  number: number;
  size: number;
}

export interface SeatInfo {
  seatId: string;
  seatNumber: number;
  berthType: string;
  available: boolean;
  locked: boolean;
}

export interface SeatMap {
  coachId: string;
  coachNumber: string;
  coachType: string;
  seats: SeatInfo[];
}

export interface PassengerInput {
  name: string;
  age: number;
  gender: string;
  preferredSeatId?: string;
  berthPreference?: string;
}

export interface PassengerResult {
  name: string;
  age: number;
  gender: string;
  status: 'CONFIRMED' | 'RAC' | 'WAITLIST' | 'CANCELLED';
  coachNumber?: string;
  seatNumber?: number;
  berthType?: string;
  queuePosition?: number;
}

export interface Booking {
  bookingId: string;
  pnr: string;
  status: string;
  quotaType: string;
  trainNumber: string;
  trainName: string;
  sourceStation: string;
  destinationStation: string;
  journeyDate: string;
  totalFare: number;
  passengers: PassengerResult[];
  createdAt: string;
}

export interface PaymentOrder {
  razorpayOrderId: string;
  razorpayKeyId: string;
  amount: number;
  currency: string;
  bookingPnr: string;
}

export interface TrainLiveStatus {
  trainId: string;
  trainNumber: string;
  status: string;
  lastStationCode?: string;
  lastStationName?: string;
  delayMinutes: number;
  lat: number;
  lng: number;
  updatedAt: string;
}

export interface AiExtractedTravelParams {
  source_station_code: string | null;
  destination_station_code: string | null;
  journey_date: string | null;
  budget_max: number | null;
  preference: string | null;
  arrive_before: string | null;
}

export interface AiChatResponse {
  session_id: string;
  reply: string;
  extracted_params: AiExtractedTravelParams;
  trains_considered: number;
  provider: string;
}

export interface AiDelayPrediction {
  predicted_delay_minutes: number;
  confidence_interval_minutes: [number, number];
  confidence_score: number;
  explanation: string;
}

export interface AiWaitlistPrediction {
  confirmation_probability: number;
  confidence_level: 'LOW' | 'MEDIUM' | 'HIGH';
  expected_confirmation_days_before_departure: number | null;
  reasoning: string;
}

export interface AdminDashboard {
  totalUsers: number;
  totalTrains: number;
  totalBookingsToday: number;
  confirmedBookingsToday: number;
  cancelledBookingsToday: number;
  revenueToday: number;
  activeTatkalQueueSize: number;
}
