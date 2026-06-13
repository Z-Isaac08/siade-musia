import { create } from 'zustand';
import { trajectoriesService, type Trajectory, type CreateTrajectoryDto } from '../services/trajectories.service';

export type { Trajectory, TrajectoryStep } from '../services/trajectories.service';

interface TrajectoryState {
  trajectories: Trajectory[];
  isLoading: boolean;
  error: string | null;

  fetchTrajectories: () => Promise<void>;
  createTrajectory: (trajectory: CreateTrajectoryDto) => Promise<void>;
  deleteTrajectory: (id: string) => Promise<void>;
}

export const useTrajectories = create<TrajectoryState>((set, get) => ({
  trajectories: [],
  isLoading: false,
  error: null,

  fetchTrajectories: async () => {
    set({ isLoading: true, error: null });
    try {
      const trajectories = await trajectoriesService.getAll();
      set({ trajectories, isLoading: false });
    } catch (err: any) {
      set({ error: err.message ?? 'Impossible de récupérer les parcours.', isLoading: false });
    }
  },

  createTrajectory: async (trajectory) => {
    set({ isLoading: true });
    try {
      const newTrajectory = await trajectoriesService.create(trajectory);
      set({ trajectories: [newTrajectory, ...get().trajectories], isLoading: false });
    } catch (err) {
      set({ isLoading: false });
      throw err;
    }
  },

  deleteTrajectory: async (id) => {
    try {
      await trajectoriesService.delete(id);
      set({ trajectories: get().trajectories.filter((t) => t.id !== id) });
    } catch (err) {
      console.error('Delete trajectory error:', err);
    }
  },
}));
