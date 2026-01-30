import { api } from './axios';
import type { ApiResponse } from '@/types';
import type { ActiveBid, UserBid, BidHistoryItem, BidResult } from '@/types/user.types';

interface PaginatedUserBids {
  data: UserBid[];
  pagination: { currentPage: number; totalPages: number; totalItems: number; itemsPerPage: number };
}

export const biddingApi = {
  getActiveBids: async (): Promise<ActiveBid[]> => {
    const { data } = await api.get<ApiResponse<ActiveBid[]>>('/bidding/active-bids');
    if (data.success && data.data) return data.data;
    throw new Error(data.message || 'Failed to fetch active bids');
  },

  getMyBids: async (params?: {
    page?: number;
    limit?: number;
    status?: 'active' | 'closed';
  }): Promise<PaginatedUserBids> => {
    const { data } = await api.get<ApiResponse<PaginatedUserBids>>('/bidding/my-bids', { params });
    if (data.success && data.data) return data.data;
    throw new Error(data.message || 'Failed to fetch my bids');
  },

  placeBid: async (bidId: number, amount: number): Promise<UserBid> => {
    const { data } = await api.post<ApiResponse<UserBid>>('/bidding', { bidId, amount });
    if (data.success && data.data) return data.data;
    throw new Error(data.message || 'Failed to place bid');
  },

  updateBidAmount: async (bidId: number, amount: number): Promise<UserBid> => {
    const { data } = await api.put<ApiResponse<UserBid>>(`/bidding/bids/${bidId}`, { amount });
    if (data.success && data.data) return data.data;
    throw new Error(data.message || 'Failed to update bid');
  },

  getMyBid: async (bidId: number): Promise<UserBid> => {
    const { data } = await api.get<ApiResponse<UserBid>>(`/bidding/bids/${bidId}`);
    if (data.success && data.data) return data.data;
    throw new Error(data.message || 'Failed to fetch bid');
  },

  getBidHistory: async (bidId: number): Promise<BidHistoryItem[]> => {
    const { data } = await api.get<ApiResponse<BidHistoryItem[]>>(`/bidding/bids/${bidId}/history`);
    if (data.success && data.data) return data.data;
    throw new Error(data.message || 'Failed to fetch bid history');
  },

  getResult: async (bidId: number): Promise<BidResult | null> => {
    const { data } = await api.get<ApiResponse<BidResult | null>>(`/bidding/bids/${bidId}/result`);
    if (data.success) return data.data ?? null;
    throw new Error(data.message || 'Failed to fetch result');
  },
};
