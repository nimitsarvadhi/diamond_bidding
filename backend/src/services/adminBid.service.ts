import { Bid, UserBid, BidHistory, Diamond, User, Result } from '../models';
import { AppError } from '../middlewares/error.middleware';

export interface UserBidWithUser {
  userBidId: number;
  userId: number;
  userName: string;
  userEmail: string;
  amount: number;
  bidHistoryCount: number;
  lastUpdated: Date;
}

export interface BidOverviewResponse {
  bid: {
    id: number;
    diamondId: number;
    baseBidPrice: number;
    startTime: Date;
    endTime: Date;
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
    announcedAt: Date;
  };
}

export interface DiamondBidsResponse {
  diamond: { id: number; name: string; basePrice: number };
  bids: {
    id: number;
    baseBidPrice: number;
    startTime: Date;
    endTime: Date;
    status: string;
    userBidCount: number;
    result?: { winnerUserId: number; winningAmount: number };
  }[];
}

class AdminBidService {
  /**
   * Get all user bids for a bid, grouped by users
   */
  async getBidsForBid(bidId: number): Promise<BidOverviewResponse> {
    const bid = await Bid.findByPk(bidId, {
      include: [
        { model: Diamond, as: 'diamond', attributes: ['id', 'name', 'basePrice'] },
        {
          model: UserBid,
          as: 'userBids',
          include: [
            { model: User, as: 'user', attributes: ['id', 'name', 'email'] },
            { model: BidHistory, as: 'bidHistories', attributes: ['id'] },
          ],
        },
        { model: Result, as: 'result', include: [{ model: User, as: 'winner', attributes: ['id', 'name', 'email'] }] },
      ],
    });

    if (!bid) {
      throw new AppError('Bid not found', 404);
    }

    type BidWithIncludes = { userBids?: Array<{ id: number; userId: number; amount: number; updatedAt: Date; user?: { name?: string; email?: string }; bidHistories?: unknown[] }>; diamond?: { id: number; name: string; basePrice: number }; result?: { id: number; winnerUserId: number; winningAmount: number; announcedAt: Date; winner?: { name?: string; email?: string } } };
    const bidData = bid as BidWithIncludes;
    const userBids: UserBidWithUser[] = (bidData.userBids || []).map((ub) => ({
      userBidId: ub.id,
      userId: ub.userId,
      userName: ub.user?.name || 'Unknown',
      userEmail: ub.user?.email || '',
      amount: Number(ub.amount),
      bidHistoryCount: ub.bidHistories?.length || 0,
      lastUpdated: ub.updatedAt,
    }));

    // Sort by amount descending (highest first)
    userBids.sort((a, b) => b.amount - a.amount);

    const response: BidOverviewResponse = {
      bid: {
        id: bid.id,
        diamondId: bid.diamondId,
        baseBidPrice: Number(bid.baseBidPrice),
        startTime: bid.startTime,
        endTime: bid.endTime,
        status: bid.status,
        diamond: {
          id: bidData.diamond?.id ?? 0,
          name: bidData.diamond?.name || '',
          basePrice: Number(bidData.diamond?.basePrice || 0),
        },
      },
      userBids,
    };

    if (bidData.result) {
      response.result = {
        id: bidData.result.id,
        winnerUserId: bidData.result.winnerUserId,
        winnerName: bidData.result.winner?.name || 'Unknown',
        winnerEmail: bidData.result.winner?.email || '',
        winningAmount: Number(bidData.result.winningAmount),
        announcedAt: bidData.result.announcedAt,
      };
    }

    return response;
  }

  /**
   * Get all bids (auctions) for a diamond with user bid counts
   */
  async getBidsForDiamond(diamondId: number): Promise<DiamondBidsResponse> {
    const diamond = await Diamond.findByPk(diamondId, {
      include: [
        {
          model: Bid,
          as: 'bids',
          include: [
            { model: UserBid, as: 'userBids', attributes: ['id'] },
            { model: Result, as: 'result', attributes: ['winnerUserId', 'winningAmount'] },
          ],
        },
      ],
    });

    if (!diamond) {
      throw new AppError('Diamond not found', 404);
    }

    type DiamondWithBids = { bids?: Array<{ id: number; baseBidPrice: number; startTime: Date; endTime: Date; status: string; userBids?: unknown[]; result?: { winnerUserId: number; winningAmount: number } }> };
    const diamondData = diamond as DiamondWithBids;
    const bids = (diamondData.bids || []).map((b) => ({
      id: b.id,
      baseBidPrice: Number(b.baseBidPrice),
      startTime: b.startTime,
      endTime: b.endTime,
      status: b.status,
      userBidCount: b.userBids?.length || 0,
      result: b.result
        ? { winnerUserId: b.result.winnerUserId, winningAmount: Number(b.result.winningAmount) }
        : undefined,
    }));

    return {
      diamond: {
        id: diamond.id,
        name: diamond.name,
        basePrice: Number(diamond.basePrice),
      },
      bids,
    };
  }
}

export default new AdminBidService();
