import { apiClient } from './api-client';

export interface User {
  id: string;
  email: string;
  name: string;
  role: string;
}

export interface LoginResponse {
  user: User;
  accessToken: string;
}

export const authService = {
  login: async (email: string, password: string): Promise<LoginResponse> => {
    const { data } = await apiClient.post<{ success: boolean; data: LoginResponse }>('/auth/login', { email, password });
    return data.data;
  },
};
