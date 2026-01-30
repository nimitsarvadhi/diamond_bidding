import { api } from './axios';
import type { ApiResponse } from '@/types';
import type { BidListItem } from '@/types/admin.types';

interface PaginatedBids {
  data: BidListItem[];
  pagination: { currentPage: number; totalPages: number; totalItems: number; itemsPerPage: number };
}

export const bidsApi = {
  list: async (params?: {
    page?: number;
    limit?: number;
    diamondId?: number;
    status?: string;
  }): Promise<PaginatedBids> => {
    const { data } = await api.get<ApiResponse<PaginatedBids>>('/bids', { params });
    if (data.success && data.data) return data.data;
    throw new Error(data.message || 'Failed to fetch bids');
  },

  create: async (bidData: {
    diamondId: number;
    baseBidPrice: number;
    startTime: string;
    endTime: string;
    status?: string;
  }): Promise<BidListItem> => {
    const { data } = await api.post<ApiResponse<BidListItem>>('/bids', bidData);
    if (data.success && data.data) return data.data;
    throw new Error(data.message || 'Failed to create bid');
  },
};
