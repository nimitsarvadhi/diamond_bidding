export interface ActiveBid {
  id: number;
  baseBidPrice: number;
  startTime: string;
  endTime: string;
  diamond: { id: number; name: string; basePrice: number };
}

export interface UserBid {
  id: number;
  bidId: number;
  amount: number;
  createdAt: string;
  updatedAt: string;
  bid?: {
    id: number;
    baseBidPrice: number;
    startTime: string;
    endTime: string;
    status: string;
    diamond?: { id: number; name: string; basePrice: number };
  };
  result?: {
    winnerName: string;
    winningAmount: number;
    isWinner: boolean;
  };
}

export interface BidHistoryItem {
  id: number;
  userBidId: number;
  previousAmount: number;
  newAmount: number;
  createdAt: string;
}

export interface BidResult {
  bidId: number;
  winnerUserId: number;
  winnerName: string;
  winningAmount: number;
  announcedAt: string;
  isWinner: boolean;
}
