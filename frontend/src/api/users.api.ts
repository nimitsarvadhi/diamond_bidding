import { api } from './axios';
import type { ApiResponse } from '@/types';
import type { PaginatedUsers } from '@/types/admin.types';
import type { UserListItem } from '@/types/admin.types';

interface ListUsersParams {
  page?: number;
  limit?: number;
  role?: string;
  isActive?: boolean;
  search?: string;
}

export const usersApi = {
  list: async (params?: ListUsersParams): Promise<PaginatedUsers> => {
    const { data } = await api.get<ApiResponse<PaginatedUsers>>('/users', { params });
    if (data.success && data.data) return data.data;
    throw new Error(data.message || 'Failed to fetch users');
  },

  create: async (userData: {
    name: string;
    email: string;
    password: string;
    role?: string;
    isActive?: boolean;
  }): Promise<UserListItem> => {
    const { data } = await api.post<ApiResponse<UserListItem>>('/users', userData);
    if (data.success && data.data) return data.data;
    throw new Error(data.message || 'Failed to create user');
  },

  toggleStatus: async (userId: number, isActive: boolean): Promise<UserListItem> => {
    const { data } = await api.patch<ApiResponse<UserListItem>>(`/users/${userId}/status`, { isActive });
    if (data.success && data.data) return data.data;
    throw new Error(data.message || 'Failed to update user status');
  },

  assignRole: async (userId: number, role: string): Promise<UserListItem> => {
    const { data } = await api.patch<ApiResponse<UserListItem>>(`/users/${userId}/role`, { role });
    if (data.success && data.data) return data.data;
    throw new Error(data.message || 'Failed to assign role');
  },
};
