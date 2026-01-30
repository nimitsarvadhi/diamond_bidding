import { api } from './axios';
import type { ApiResponse } from '@/types';
import type { DiamondListItem } from '@/types/admin.types';

interface PaginatedDiamonds {
  data: DiamondListItem[];
  pagination: { currentPage: number; totalPages: number; totalItems: number; itemsPerPage: number };
}

export const diamondsApi = {
  list: async (params?: { page?: number; limit?: number; search?: string }): Promise<PaginatedDiamonds> => {
    const { data } = await api.get<ApiResponse<PaginatedDiamonds>>('/diamonds', { params });
    if (data.success && data.data) return data.data;
    throw new Error(data.message || 'Failed to fetch diamonds');
  },

  create: async (diamondData: {
    name: string;
    basePrice: number;
    description?: string;
    carat?: number;
    color?: string;
    clarity?: string;
    cut?: string;
    imageUrl?: string;
    isActive?: boolean;
  }): Promise<DiamondListItem> => {
    const { data } = await api.post<ApiResponse<DiamondListItem>>('/diamonds', diamondData);
    if (data.success && data.data) return data.data;
    throw new Error(data.message || 'Failed to create diamond');
  },
};
