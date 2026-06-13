import { create } from 'zustand';
import { artworksService, type Artwork } from '../services/artworks.service';

export type { Artwork };

interface ArtworkState {
  artworks: Artwork[];
  isLoading: boolean;
  error: string | null;

  fetchArtworks: () => Promise<void>;
  createArtwork: (artwork: Partial<Artwork>) => Promise<void>;
  deleteArtwork: (id: string) => Promise<void>;
}

export const useArtworks = create<ArtworkState>((set, get) => ({
  artworks: [],
  isLoading: false,
  error: null,

  fetchArtworks: async () => {
    set({ isLoading: true, error: null });
    try {
      const artworks = await artworksService.getAll();
      set({ artworks, isLoading: false });
    } catch (err: any) {
      set({ error: err.message ?? 'Impossible de récupérer les œuvres.', isLoading: false });
    }
  },

  createArtwork: async (artwork) => {
    set({ isLoading: true });
    try {
      const newArtwork = await artworksService.create(artwork);
      set({ artworks: [newArtwork, ...get().artworks], isLoading: false });
    } catch (err) {
      set({ isLoading: false });
      throw err;
    }
  },

  deleteArtwork: async (id) => {
    try {
      await artworksService.delete(id);
      set({ artworks: get().artworks.filter((a) => a.id !== id) });
    } catch (err) {
      console.error('Delete artwork error:', err);
    }
  },
}));
