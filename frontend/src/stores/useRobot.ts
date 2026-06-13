import { create } from 'zustand';
import { robotService, type RobotStatus } from '../services/robot.service';

export interface RobotState extends RobotStatus {
  isMoving: boolean;
  lastUpdate: number;
}

interface RobotStore {
  robots: Map<string, RobotState>;
  selectedRobotId: string | null;
  isLoading: boolean;
  error: string | null;

  // Fetch actions
  fetchRobotStatus: (robotId?: string) => Promise<void>;
  fetchAllRobots: () => Promise<void>;

  // Control actions
  moveRobot: (linear_x: number, angular_z: number) => Promise<void>;
  stopRobot: () => Promise<void>;

  // SLAM actions
  startSlam: () => Promise<void>;
  stopSlam: () => Promise<void>;
  saveMap: () => Promise<{ mapName: string; path: string }>;

  // UI actions
  selectRobot: (robotId: string) => void;
  getRobot: (robotId: string) => RobotState | undefined;
  getAllRobots: () => RobotState[];
  setLoading: (loading: boolean) => void;
  setError: (error: string | null) => void;
}

export const useRobot = create<RobotStore>((set, get) => ({
  robots: new Map(),
  selectedRobotId: null,
  isLoading: false,
  error: null,

  // ==================== Fetch Actions ====================

  fetchRobotStatus: async (robotId = 'musia_001') => {
    set({ isLoading: true, error: null });
    try {
      const status = await robotService.getStatus(robotId);
      const newRobots = new Map(get().robots);
      newRobots.set(robotId, {
        ...status,
        isMoving: false,
        lastUpdate: Date.now(),
      });
      set({ robots: newRobots, isLoading: false });
    } catch (err: any) {
      set({
        error: err.message ?? `Impossible de récupérer le statut du robot ${robotId}`,
        isLoading: false,
      });
    }
  },

  fetchAllRobots: async () => {
    set({ isLoading: true, error: null });
    try {
      const statuses = await robotService.getAllStatus();
      const newRobots = new Map<string, RobotState>();
      statuses.forEach(status => {
        newRobots.set(status.id, {
          ...status,
          isMoving: false,
          lastUpdate: Date.now(),
        });
      });
      set({ robots: newRobots, isLoading: false });
    } catch (err: any) {
      set({
        error: err.message ?? 'Impossible de récupérer les robots',
        isLoading: false,
      });
    }
  },

  // ==================== Control Actions ====================

  moveRobot: async (linear_x: number, angular_z: number) => {
    set({ error: null });
    try {
      await robotService.move({ linear_x, angular_z });
      const newRobots = new Map(get().robots);
      newRobots.forEach(r => (r.isMoving = true));
      set({ robots: newRobots });
    } catch (err: any) {
      set({ error: err.message ?? 'Erreur lors du mouvement du robot' });
    }
  },

  stopRobot: async () => {
    set({ error: null });
    try {
      await robotService.stop();
      const newRobots = new Map(get().robots);
      newRobots.forEach(r => (r.isMoving = false));
      set({ robots: newRobots });
    } catch (err: any) {
      set({ error: err.message ?? "Erreur lors de l'arrêt du robot" });
    }
  },

  // ==================== SLAM Actions ====================

  startSlam: async () => {
    set({ error: null, isLoading: true });
    try {
      await robotService.startSlam();
      set({ isLoading: false });
    } catch (err: any) {
      set({
        error: err.message ?? 'Erreur lors du démarrage de SLAM',
        isLoading: false,
      });
    }
  },

  stopSlam: async () => {
    set({ error: null, isLoading: true });
    try {
      await robotService.stopSlam();
      set({ isLoading: false });
    } catch (err: any) {
      set({
        error: err.message ?? "Erreur lors de l'arrêt de SLAM",
        isLoading: false,
      });
    }
  },

  saveMap: async () => {
    set({ error: null, isLoading: true });
    try {
      const result = await robotService.saveMap();
      set({ isLoading: false });
      return result;
    } catch (err: any) {
      set({
        error: err.message ?? 'Erreur lors de la sauvegarde de la carte',
        isLoading: false,
      });
      throw err;
    }
  },

  // ==================== UI Actions ====================

  selectRobot: (robotId: string) => set({ selectedRobotId: robotId }),

  getRobot: (robotId: string) => get().robots.get(robotId),

  getAllRobots: () => Array.from(get().robots.values()),

  setLoading: (loading: boolean) => set({ isLoading: loading }),

  setError: (error: string | null) => set({ error }),
}));
