import { create } from 'zustand';
import { ApiError, fetchClient } from '../services/fetch-client';

export interface Alert {
  id: number;
  robot_id: string;
  level: 'INFO' | 'WARNING' | 'ERROR' | 'CRITICAL';
  category: 'HEALTH' | 'SECURITY';
  message: string;
  source?: string;
  timestamp: string;
  is_resolved: boolean;
}

interface AlertState {
  alerts: Alert[];
  isLoading: boolean;
  error: string | null;

  // Actions
  fetchAlerts: (is_resolved?: boolean) => Promise<void>;
  resolveAlert: (alertId: number) => Promise<void>;
  addAlert: (alert: Alert) => void;
}

export const useAlerts = create<AlertState>((set, get) => ({
  alerts: [],
  isLoading: false,
  error: null,

  fetchAlerts: async (is_resolved = false) => {
    set({ isLoading: true, error: null });
    try {
      // 🕵️ Fetching live alerts from /alerts/
      const alerts = await fetchClient.get<Alert[]>('/alerts/', { params: { is_resolved } });
      set({ alerts, isLoading: false });
    } catch (err) {
      const message = err instanceof ApiError ? err.message : 'Échec du chargement des alertes.';
      set({ error: message, isLoading: false });
    }
  },

  resolveAlert: async alertId => {
    try {
      await fetchClient.patch(`/alerts/${alertId}/resolve`);
      // Update local state to reflect resolution
      const updatedAlerts = get().alerts.filter(a => a.id !== alertId);
      set({ alerts: updatedAlerts });
    } catch (err) {
      console.error('Resolve error:', err);
    }
  },
  addAlert: (alert: Alert) => {
    const currentAlerts = get().alerts;
    // SIADE-V1: Prepend new alerts to the top of the feed
    set({ alerts: [alert, ...currentAlerts] });
  },
}));
