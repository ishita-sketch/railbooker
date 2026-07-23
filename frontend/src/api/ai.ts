import { apiClient } from './client';
import { AiChatResponse, AiDelayPrediction, AiWaitlistPrediction } from '../types';

const ANON_SESSION_KEY = 'railbooker_anon_ai_session_id';

/**
 * Anonymous visitors get a stable per-browser session id so the assistant remembers context
 * across messages before they log in. Authenticated users' session id is derived server-side
 * from their account instead (see AiController.resolveSessionId) — this value is ignored then,
 * but we still send *something* since the backend requires a sessionId for anonymous requests.
 */
function getAnonSessionId(): string {
  let id = localStorage.getItem(ANON_SESSION_KEY);
  if (!id) {
    id = crypto.randomUUID();
    localStorage.setItem(ANON_SESSION_KEY, id);
  }
  return id;
}

export async function sendAssistantMessage(message: string): Promise<AiChatResponse> {
  const { data } = await apiClient.post<AiChatResponse>('/ai/assistant/chat', {
    message,
    sessionId: getAnonSessionId(),
  });
  return data;
}

export async function clearAssistantConversation(): Promise<void> {
  await apiClient.delete('/ai/assistant/chat', { params: { sessionId: getAnonSessionId() } });
}

export async function predictDelay(trainId: string, date: string): Promise<AiDelayPrediction> {
  const { data } = await apiClient.get<AiDelayPrediction>('/ai/predict/delay', { params: { trainId, date } });
  return data;
}

export async function predictWaitlist(bookingId: string): Promise<AiWaitlistPrediction> {
  const { data } = await apiClient.get<AiWaitlistPrediction>(`/ai/predict/waitlist/${bookingId}`);
  return data;
}
