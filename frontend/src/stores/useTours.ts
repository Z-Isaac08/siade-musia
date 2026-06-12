import { create } from 'zustand';
import { fetchClient, ApiError } from '../services/fetch-client';
import type { Artwork } from './useArtworks';

export type TourArtwork = {
  id: number;
  artwork_id: number;
  order: number;
  artwork: Artwork;
};

export type Tour = {
  id: number;
  name: string;
  description?: string;
  estimated_duration?: number;
  artworks: TourArtwork[];
};

interface TourState {
  tours: Tour[];
  isLoading: boolean;
  error: string | null;
  
  fetchTours: (skip?: number, limit?: number) => Promise<void>;
  deleteTour: (id: number) => Promise<void>;
}

export const useTours = create<TourState>((set, get) => ({
  tours: [],
  isLoading: false,
  error: null,

  fetchTours: async (skip = 0, limit = 100) => {
    set({ isLoading: true, error: null });
    try {
      const tours = await fetchClient.get<Tour[]>('/tours/', { params: { skip, limit } });
      set({ tours, isLoading: false });
    } catch (err) {
      const message = err instanceof ApiError ? err.message : 'Impossible de récupérer les parcours.';
      set({ error: message, isLoading: false });
    }
  },

  deleteTour: async (id) => {
    try {
      await fetchClient.delete(`/tours/${id}`);
      set({ tours: get().tours.filter(t => t.id !== id) });
    } catch (err) {
      console.error('Delete tour error:', err);
    }
  },
}));
