import { create } from 'zustand';
import { fetchClient, ApiError } from '../services/fetch-client';

export interface Interaction {
  id: number;
  robot_id: string;
  artwork_id?: number;
  visitor_question: string;
  ai_response?: string;
  timestamp: string;
}

interface InteractionState {
  interactions: Interaction[];
  isLoading: boolean;
  error: string | null;
  
  fetchInteractions: (skip?: number, limit?: number) => Promise<void>;
  addInteraction: (interaction: Interaction) => void;
}

export const useInteractions = create<InteractionState>((set, get) => ({
  interactions: [],
  isLoading: false,
  error: null,

  fetchInteractions: async (skip = 0, limit = 50) => {
    set({ isLoading: true, error: null });
    try {
      const interactions = await fetchClient.get<Interaction[]>('/interactions/', { params: { skip, limit } });
      set({ interactions, isLoading: false });
    } catch (err) {
      const message = err instanceof ApiError ? err.message : 'Impossible de récupérer les interactions.';
      set({ error: message, isLoading: false });
    }
  },

  addInteraction: (interaction) => {
    set({ interactions: [interaction, ...get().interactions].slice(0, 50) });
  },
}));
