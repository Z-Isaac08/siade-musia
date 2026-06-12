import { create } from 'zustand';
import { fetchClient, ApiError } from '../services/fetch-client';

export type Narration = {
  id: number;
  artwork_id: number;
  version: string;
  audio_url?: string;
  text_content?: string;
};

export type Artwork = {
  id: number;
  title: string;
  artist?: string;
  description?: string;
  rfid_tag?: string;
  pos_x?: number;
  pos_y?: number;
  narrations: Narration[];
};

interface ArtworkState {
  artworks: Artwork[];
  isLoading: boolean;
  error: string | null;
  
  fetchArtworks: (skip?: number, limit?: number) => Promise<void>;
  createArtwork: (artwork: Partial<Artwork>) => Promise<void>;
  deleteArtwork: (id: number) => Promise<void>;
}

export const useArtworks = create<ArtworkState>((set, get) => ({
  artworks: [],
  isLoading: false,
  error: null,

  fetchArtworks: async (skip = 0, limit = 100) => {
    set({ isLoading: true, error: null });
    try {
      const artworks = await fetchClient.get<Artwork[]>('/artworks/', { params: { skip, limit } });
      set({ artworks, isLoading: false });
    } catch (err) {
      const message = err instanceof ApiError ? err.message : 'Impossible de récupérer les œuvres.';
      set({ error: message, isLoading: false });
    }
  },

  createArtwork: async (artwork) => {
    set({ isLoading: true });
    try {
      const newArtwork = await fetchClient.post<Artwork>('/artworks/', artwork);
      set({ artworks: [...get().artworks, newArtwork], isLoading: false });
    } catch (err) {
      set({ isLoading: false });
      throw err;
    }
  },

  deleteArtwork: async (id) => {
    try {
      await fetchClient.delete(`/artworks/${id}`);
      set({ artworks: get().artworks.filter(a => a.id !== id) });
    } catch (err) {
      console.error('Delete artwork error:', err);
    }
  },
}));
