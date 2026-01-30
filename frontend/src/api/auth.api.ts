import { api } from './axios';
import type { ApiResponse, LoginCredentials, LoginResponse, User } from '@/types';

export const authApi = {
  login: async (credentials: LoginCredentials): Promise<LoginResponse> => {
    const { data } = await api.post<ApiResponse<LoginResponse>>('/auth/login', credentials);
    if (data.success && data.data) {
      return data.data;
    }
    throw new Error(data.message || 'Login failed');
  },

  getProfile: async (): Promise<User> => {
    const { data } = await api.get<ApiResponse<User>>('/auth/profile');
    if (data.success && data.data) {
      return data.data;
    }
    throw new Error(data.message || 'Failed to fetch profile');
  },

  verifyToken: async (): Promise<{ userId: number; email: string; role: string }> => {
    const { data } = await api.get<ApiResponse<{ userId: number; email: string; role: string }>>('/auth/verify');
    if (data.success && data.data) {
      return data.data;
    }
    throw new Error(data.message || 'Token invalid');
  },
};
