import { create } from 'zustand';
import { authService, type User } from '../services/auth.service';

interface AuthState {
  user: User | null;
  accessToken: string | null;
  isLoading: boolean;
  error: string | null;

  login: (email: string, password: string) => Promise<void>;
  logout: () => void;
}

export const useAuth = create<AuthState>((set) => ({
  user: null,
  accessToken: null,
  isLoading: false,
  error: null,

  login: async (email, password) => {
    set({ isLoading: true, error: null });
    try {
      const { user, accessToken } = await authService.login(email, password);
      set({ user, accessToken, isLoading: false });
    } catch (err: any) {
      const message = err.response?.data?.error ?? 'Échec de la connexion.';
      set({ error: message, isLoading: false });
      throw err;
    }
  },

  logout: () => {
    set({ user: null, accessToken: null, error: null });
  },
}));
