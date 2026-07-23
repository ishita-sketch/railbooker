import { useEffect, useRef, useState } from 'react';
import { Client, IMessage } from '@stomp/stompjs';
import SockJS from 'sockjs-client';
import { TrainLiveStatus } from '../types';

const WS_URL = import.meta.env.VITE_WS_URL || '/ws';

/**
 * Subscribes to live position/status updates for a single train+date over STOMP/WebSocket.
 * Falls back gracefully (keeps last known status, retries connection) if the socket drops,
 * since IRCTC's live tracking flakiness is one of the pain points this app targets.
 */
export function useTrainLiveStatus(trainId: string | undefined, journeyDate: string | undefined) {
  const [status, setStatus] = useState<TrainLiveStatus | null>(null);
  const [connected, setConnected] = useState(false);
  const clientRef = useRef<Client | null>(null);

  useEffect(() => {
    if (!trainId || !journeyDate) return;

    const client = new Client({
      webSocketFactory: () => new SockJS(WS_URL) as unknown as WebSocket,
      reconnectDelay: 3000,
      heartbeatIncoming: 10000,
      heartbeatOutgoing: 10000,
    });

    client.onConnect = () => {
      setConnected(true);
      client.subscribe(`/topic/trains/${trainId}/${journeyDate}`, (message: IMessage) => {
        try {
          const payload: TrainLiveStatus = JSON.parse(message.body);
          setStatus(payload);
        } catch {
          // ignore malformed frame
        }
      });
    };

    client.onDisconnect = () => setConnected(false);
    client.onStompError = () => setConnected(false);

    client.activate();
    clientRef.current = client;

    return () => {
      client.deactivate();
      clientRef.current = null;
    };
  }, [trainId, journeyDate]);

  return { status, connected };
}
