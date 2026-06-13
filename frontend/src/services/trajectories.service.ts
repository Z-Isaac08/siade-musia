import { apiClient } from './api-client';
import type { Artwork } from './artworks.service';

export interface TrajectoryStep {
  id: string;
  artworkId: string;
  stepOrder: number;
  stopDuration: number;
  artwork?: Artwork;
}

export interface Trajectory {
  id: string;
  name: string;
  description?: string;
  estimatedDuration: number;
  steps: TrajectoryStep[];
  createdAt: string;
  updatedAt: string;
}

export interface CreateTrajectoryDto {
  name: string;
  description?: string;
  estimatedDuration?: number;
  steps: { artworkId: string; stopDuration?: number }[];
}

export const trajectoriesService = {
  getAll: async (): Promise<Trajectory[]> => {
    const { data } = await apiClient.get<{ success: boolean; data: Trajectory[] }>('/trajectories');
    return data.data;
  },

  create: async (trajectory: CreateTrajectoryDto): Promise<Trajectory> => {
    const { data } = await apiClient.post<{ success: boolean; data: Trajectory }>('/trajectories', trajectory);
    return data.data;
  },

  delete: async (id: string): Promise<void> => {
    await apiClient.delete(`/trajectories/${id}`);
  },
};
