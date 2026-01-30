export interface UserListItem {
  id: number;
  name: string;
  email: string;
  role: string;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface PaginatedUsers {
  data: UserListItem[];
  pagination: {
    currentPage: number;
    totalPages: number;
    totalItems: number;
    itemsPerPage: number;
  };
}

export interface DiamondListItem {
  id: number;
  name: string;
  basePrice: number;
  description?: string;
  carat?: number;
  color?: string;
  clarity?: string;
  cut?: string;
  imageUrl?: string;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface BidListItem {
  id: number;
  diamondId: number;
  baseBidPrice: number;
  startTime: string;
  endTime: string;
  status: string;
  diamond?: { id: number; name: string; basePrice: number };
}

export interface UserBidWithUser {
  userBidId: number;
  userId: number;
  userName: string;
  userEmail: string;
  amount: number;
  bidHistoryCount: number;
  lastUpdated: string;
}

export interface BidOverview {
  bid: {
    id: number;
    diamondId: number;
    baseBidPrice: number;
    startTime: string;
    endTime: string;
    status: string;
    diamond: { id: number; name: string; basePrice: number };
  };
  userBids: UserBidWithUser[];
  result?: {
    id: number;
    winnerUserId: number;
    winnerName: string;
    winnerEmail: string;
    winningAmount: number;
    announcedAt: string;
  };
}

export interface ResultResponse {
  id: number;
  bidId: number;
  winnerUserId: number;
  winnerName: string;
  winnerEmail: string;
  winningAmount: number;
  announcedAt: string;
}
