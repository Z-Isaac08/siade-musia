import { create } from 'zustand';
import { fetchClient, ApiError } from '../services/fetch-client';

export interface Robot {
  id: string; // MS-ALPHA, etc.
  name: string;
  model: string;
  status: 'active' | 'idle' | 'charging' | 'maintenance';
  battery_level: number;
  x: number;
  y: number;
  last_connection?: string;
  firmware_version?: string;
  created_at: string;
}

interface RobotState {
  robots: Robot[];
  selectedRobot: Robot | null;
  isLoading: boolean;
  error: string | null;
  
  // Actions
  fetchRobots: (skip?: number, limit?: number) => Promise<void>;
  selectRobot: (robot: Robot | null) => void;
  updateRobotStatus: (robot_id: string, status: string) => Promise<void>;
  updateRobotPatch: (robot_id: string, patch: Partial<Robot>) => void;
}

export const useRobots = create<RobotState>((set, get) => ({
  robots: [],
  selectedRobot: null,
  isLoading: false,
  error: null,

  fetchRobots: async (skip = 0, limit = 100) => {
    set({ isLoading: true, error: null });
    try {
      const robots = await fetchClient.get<Robot[]>('/robots/', { params: { skip, limit } });
      set({ robots, isLoading: false });
    } catch (err) {
      const message = err instanceof ApiError ? err.message : 'Impossible de récupérer la flotte.';
      set({ error: message, isLoading: false });
    }
  },

  selectRobot: (robot) => set({ selectedRobot: robot }),

  updateRobotStatus: async (robot_id, status) => {
    try {
      const updatedRobot = await fetchClient.patch<Robot>(`/robots/${robot_id}`, { status });
      const currentRobots = get().robots;
      set({ 
        robots: currentRobots.map(r => r.id === robot_id ? updatedRobot : r),
        selectedRobot: get().selectedRobot?.id === robot_id ? updatedRobot : get().selectedRobot
      });
    } catch (err) {
      console.error('Update status error:', err);
      throw err;
    }
  },

  updateRobotPatch: (robot_id, patch) => {
    const currentRobots = get().robots;
    const exists = currentRobots.some(r => r.id === robot_id);
    if (!exists) return;

    const updated = currentRobots.map(r => r.id === robot_id ? { ...r, ...patch } : r);
    set({ 
      robots: updated,
      selectedRobot: get().selectedRobot?.id === robot_id ? { ...get().selectedRobot!, ...patch } : get().selectedRobot
    });
  },
}));
