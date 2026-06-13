import { apiClient } from './api-client';

export interface Artwork {
  id: string;
  title: string;
  artist?: string;
  year?: string;
  collection?: string;
  room?: string;
  positionX?: number;
  positionY?: number;
  description?: string;
  imageUrl?: string;
  audioUrl?: string;
  createdAt: string;
  updatedAt: string;
}

export type CreateArtworkDto = Omit<Artwork, 'id' | 'createdAt' | 'updatedAt'>;

export const artworksService = {
  getAll: async (): Promise<Artwork[]> => {
    const { data } = await apiClient.get<{ success: boolean; data: Artwork[] }>('/artworks');
    return data.data;
  },

  create: async (artwork: Partial<CreateArtworkDto>): Promise<Artwork> => {
    const { data } = await apiClient.post<{ success: boolean; data: Artwork }>('/artworks', artwork);
    return data.data;
  },

  delete: async (id: string): Promise<void> => {
    await apiClient.delete(`/artworks/${id}`);
  },
};
