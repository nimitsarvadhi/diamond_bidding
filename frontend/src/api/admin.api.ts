import { api } from './axios';
import type { ApiResponse } from '@/types';
import type { BidOverview, ResultResponse } from '@/types/admin.types';

interface DiamondBids {
  diamond: { id: number; name: string; basePrice: number };
  bids: {
    id: number;
    baseBidPrice: number;
    startTime: string;
    endTime: string;
    status: string;
    userBidCount: number;
    result?: { winnerUserId: number; winningAmount: number };
  }[];
}

export const adminApi = {
  getBidsForBid: async (bidId: number): Promise<BidOverview> => {
    const { data } = await api.get<ApiResponse<BidOverview>>(`/admin/bids/${bidId}/user-bids`);
    if (data.success && data.data) return data.data;
    throw new Error(data.message || 'Failed to fetch bid overview');
  },

  getBidsForDiamond: async (diamondId: number): Promise<DiamondBids> => {
    const { data } = await api.get<ApiResponse<DiamondBids>>(`/admin/diamonds/${diamondId}/bids`);
    if (data.success && data.data) return data.data;
    throw new Error(data.message || 'Failed to fetch diamond bids');
  },

  declareWinner: async (bidId: number, winnerUserId?: number): Promise<ResultResponse> => {
    const { data } = await api.post<ApiResponse<ResultResponse>>(`/admin/bids/${bidId}/declare-winner`, {
      winnerUserId: winnerUserId ?? undefined,
    });
    if (data.success && data.data) return data.data;
    throw new Error(data.message || 'Failed to declare winner');
  },

  getResult: async (bidId: number): Promise<ResultResponse | null> => {
    const { data } = await api.get<ApiResponse<ResultResponse>>(`/admin/bids/${bidId}/result`);
    if (data.success && data.data) return data.data;
    if (data.message?.includes('No result')) return null;
    throw new Error(data.message || 'Failed to fetch result');
  },
};
