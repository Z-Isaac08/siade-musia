import { useEffect, useRef, useCallback } from 'react';
import { useRobots } from '../stores/useRobots';
import { useAlerts } from '../stores/useAlerts';
import { useAuth } from '../stores/useAuth';

/**
 * useWebSocket - PGC Real-time Sync Engine
 * Establishes a persistent connection to the Backend for Zero-Latency updates.
 */
export const useWebSocket = () => {
  const socketRef = useRef<WebSocket | null>(null);
  const reconnectTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  
  const { updateRobotPatch } = useRobots();
  const { addAlert } = useAlerts();
  const { accessToken: token, user } = useAuth();

  const connect = useCallback(() => {
    if (!token || !user) return;

    // 🛰️ Connection URL with Client ID and Token for V1 Auth
    const clientId = `PGC-DASH-${user.username}-${Math.random().toString(36).substring(7).toUpperCase()}`;
    const wsUrl = `ws://localhost:8000/api/v1/realtime/ws/${clientId}?token=${token}`;

    console.log(`🚀 [WSS] Connecting to SIADE Hub: ${clientId}...`);
    const ws = new WebSocket(wsUrl);

    ws.onopen = () => {
      console.log('✅ [WSS] Real-time connection established.');
      if (reconnectTimeoutRef.current) {
        clearTimeout(reconnectTimeoutRef.current);
        reconnectTimeoutRef.current = null;
      }
    };

    ws.onmessage = (event) => {
      try {
        const payload = JSON.parse(event.data);
        
        switch (payload.type) {
          case 'ROBOT_MOVE':
            // 🤖 Instant position update
            const { id, ...patch } = payload.data;
            updateRobotPatch(id, patch);
            break;
            
          case 'ALERT':
            // 🚨 Instant alert notification
            addAlert(payload.data);
            break;
            
          case 'SYSTEM_WELCOME':
            console.log(`ℹ️ [System] ${payload.message} (Version: ${payload.version})`);
            break;
            
          default:
            console.warn('⚠️ [WSS] Unknown message type:', payload.type);
        }
      } catch (err) {
        console.error('❌ [WSS] Failed to parse message:', err);
      }
    };

    ws.onclose = (event) => {
      console.warn(`🛑 [WSS] Connection closed (${event.code}). Reconnecting in 3s...`);
      socketRef.current = null;
      reconnectTimeoutRef.current = setTimeout(connect, 3000);
    };

    ws.onerror = (err) => {
      console.error('❌ [WSS] Socket error:', err);
      ws.close();
    };

    socketRef.current = ws;
  }, [token, user, updateRobotPatch, addAlert]);

  useEffect(() => {
    connect();
    
    return () => {
      if (socketRef.current) {
        console.log('🔌 [WSS] Cleaning up connection...');
        socketRef.current.close();
      }
      if (reconnectTimeoutRef.current) {
        clearTimeout(reconnectTimeoutRef.current);
      }
    };
  }, [connect]);

  return { isConnected: !!socketRef.current };
};
