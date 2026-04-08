import { create } from 'zustand';
import { fetchClient, ApiError } from '../services/fetch-client';

interface User {
  id: number;
  username: string;
  email: string;
  role: 'admin' | 'operator' | 'viewer';
  full_name?: string;
}

interface AuthState {
  user: User | null;
  accessToken: string | null;
  isLoading: boolean;
  error: string | null;
  
  // Actions
  login: (username: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
  checkAuth: () => Promise<void>;
}

export const useAuth = create<AuthState>((set) => ({
  user: null,
  accessToken: null,
  isLoading: false,
  error: null,

  login: async (username, password) => {
    set({ isLoading: true, error: null });
    try {
      // 🛡️ Login via POST /auth/login returns { access_token, token_type }
      const data = await fetchClient.post<any>('/auth/login', { username, password });
      const { access_token } = data;
      
      // 1. Store token in fetchClient for subsequent requests
      fetchClient.setToken(access_token);
      
      // 2. Get user info
      const user = await fetchClient.get<User>('/auth/me');
      
      set({ user, accessToken: access_token, isLoading: false });
    } catch (err) {
      const message = err instanceof ApiError ? err.message : 'Échec de la connexion.';
      set({ error: message, isLoading: false });
      throw err;
    }
  },

  logout: async () => {
    try {
      await fetchClient.post('/auth/logout');
    } catch (err) {
      console.error('Logout error:', err);
    } finally {
      fetchClient.setToken(null);
      set({ user: null, accessToken: null });
    }
  },

  checkAuth: async () => {
    set({ isLoading: true });
    try {
      // 🕵️ 1. Try to refresh the access token via HttpOnly cookie
      const data = await fetchClient.post<any>('/auth/refresh');
      const { access_token } = data;
      
      // 2. Set the token in the client
      fetchClient.setToken(access_token);
      
      // 3. Get current user profile
      const user = await fetchClient.get<User>('/auth/me');
      set({ user, accessToken: access_token, isLoading: false });
    } catch (err) {
      fetchClient.setToken(null);
      set({ user: null, accessToken: null, isLoading: false });
    }
  },
}));
