import { Op } from 'sequelize';
import { Bid, UserBid, BidHistory, Diamond, Result, User } from '../models';
import { BidStatus } from '../types';
import { AppError } from '../middlewares/error.middleware';
import { PaginatedResponse } from '../types';
import bidService from './bid.service';

export interface ActiveBidResponse {
  id: number;
  baseBidPrice: number;
  startTime: Date;
  endTime: Date;
  diamond: { id: number; name: string; basePrice: number };
}

export interface BidResultResponse {
  bidId: number;
  winnerUserId: number;
  winnerName: string;
  winningAmount: number;
  announcedAt: Date;
  isWinner: boolean;
}

export interface UserBidResponse {
  id: number;
  bidId: number;
  amount: number;
  createdAt: Date;
  updatedAt: Date;
  bid?: {
    id: number;
    baseBidPrice: number;
    startTime: Date;
    endTime: Date;
    status: BidStatus;
    diamond?: {
      id: number;
      name: string;
      basePrice: number;
    };
  };
  result?: {
    winnerName: string;
    winningAmount: number;
    isWinner: boolean;
  };
}

export interface BidHistoryResponse {
  id: number;
  userBidId: number;
  previousAmount: number;
  newAmount: number;
  createdAt: Date;
}

export interface ListMyBidsQuery {
  page?: number;
  limit?: number;
  bidId?: number;
  status?: 'active' | 'closed';
  sortBy?: string;
  sortOrder?: 'ASC' | 'DESC';
}

class BiddingService {
  private formatUserBid(userBid: UserBid, includeBid = false): UserBidResponse {
    const result: UserBidResponse = {
      id: userBid.id,
      bidId: userBid.bidId,
      amount: Number(userBid.amount),
      createdAt: userBid.createdAt,
      updatedAt: userBid.updatedAt,
    };

    if (includeBid && userBid.bid) {
      const bid = userBid.bid as { id: number; baseBidPrice: number; startTime: Date; endTime: Date; status: BidStatus; diamond?: { id: number; name: string; basePrice: number } };
      result.bid = {
        id: bid.id,
        baseBidPrice: Number(bid.baseBidPrice),
        startTime: bid.startTime,
        endTime: bid.endTime,
        status: bid.status,
      };
      if (bid.diamond) {
        result.bid!.diamond = {
          id: bid.diamond.id,
          name: bid.diamond.name,
          basePrice: Number(bid.diamond.basePrice),
        };
      }
    }

    return result;
  }

  private formatBidHistory(history: BidHistory): BidHistoryResponse {
    return {
      id: history.id,
      userBidId: history.userBidId,
      previousAmount: Number(history.previousAmount),
      newAmount: Number(history.newAmount),
      createdAt: history.createdAt,
    };
  }

  /**
   * Ensures bid is active and within bidding window (startTime <= now < endTime)
   */
  private async ensureBidIsBiddable(bidId: number): Promise<Bid> {
    await bidService.syncBidStatusesByTime();
    const bid = await Bid.findByPk(bidId, {
      include: [{ model: Diamond, as: 'diamond', attributes: ['id', 'name', 'basePrice'] }],
    });

    if (!bid) {
      throw new AppError('Bid not found', 404);
    }

    if (bid.status !== BidStatus.ACTIVE) {
      throw new AppError(`Bidding is not open. Bid status: ${bid.status}`, 403);
    }

    const now = new Date();
    if (now < bid.startTime) {
      throw new AppError('Bidding has not started yet.', 403);
    }

    if (now >= bid.endTime) {
      throw new AppError('Bidding has ended. This bid is now read-only.', 403);
    }

    return bid;
  }

  /**
   * Validates amount >= baseBidPrice
   */
  private validateAmount(amount: number, baseBidPrice: number): void {
    if (typeof amount !== 'number' || !Number.isFinite(amount) || amount <= 0) {
      throw new AppError('Invalid bid amount', 400);
    }
    if (amount < baseBidPrice) {
      throw new AppError(
        `Bid amount must be at least ${baseBidPrice} (base bid price)`,
        400
      );
    }
  }

  /**
   * List active bids (auctions) users can bid on
   */
  async listActiveBids(): Promise<ActiveBidResponse[]> {
    await bidService.syncBidStatusesByTime();
    const now = new Date();
    const bids = await Bid.findAll({
      where: {
        status: BidStatus.ACTIVE,
        startTime: { [Op.lte]: now },
        endTime: { [Op.gt]: now },
      },
      include: [{ model: Diamond, as: 'diamond', attributes: ['id', 'name', 'basePrice'] }],
      order: [['endTime', 'ASC']],
    });

    return bids.map((b) => {
      const d = b.diamond as { id: number; name: string; basePrice: number } | null | undefined;
      return {
        id: b.id,
        baseBidPrice: Number(b.baseBidPrice),
        startTime: b.startTime,
        endTime: b.endTime,
        diamond: {
          id: d?.id ?? 0,
          name: d?.name ?? 'Unknown',
          basePrice: Number(d?.basePrice ?? 0),
        },
      };
    });
  }

  /**
   * Get result for a bid (visible to any authenticated user once admin has declared winner)
   */
  async getResultForUser(userId: number, bidId: number): Promise<BidResultResponse | null> {
    if (!userId || !bidId) {
      throw new AppError('Invalid parameters', 400);
    }

    const result = await Result.findOne({
      where: { bidId },
      include: [{ model: User, as: 'winner', attributes: ['id', 'name'] }],
    });

    if (!result) return null;

    const resultWithWinner = result as { winner?: { name?: string } };
    return {
      bidId,
      winnerUserId: result.winnerUserId,
      winnerName: resultWithWinner.winner?.name || 'Unknown',
      winningAmount: Number(result.winningAmount),
      announcedAt: result.announcedAt,
      isWinner: result.winnerUserId === userId,
    };
  }

  /**
   * Place bid on active bid
   */
  async placeBid(userId: number, bidId: number, amount: number): Promise<UserBidResponse> {
    if (!userId || !bidId) {
      throw new AppError('Invalid parameters', 400);
    }
    const bid = await this.ensureBidIsBiddable(bidId);
    this.validateAmount(amount, Number(bid.baseBidPrice));

    const existingUserBid = await UserBid.findOne({
      where: { userId, bidId },
    });

    if (existingUserBid) {
      throw new AppError(
        'You already have a bid on this auction. Use update to change your bid amount.',
        409
      );
    }

    const userBid = await UserBid.create({
      userId,
      bidId,
      amount,
    });

    const result = await UserBid.findByPk(userBid.id, {
      include: [
        { model: Bid, as: 'bid', include: [{ model: Diamond, as: 'diamond' }] },
      ],
    });

    return this.formatUserBid(result!, true);
  }

  /**
   * Update bid amount (edit until end time)
   */
  async updateBidAmount(userId: number, bidId: number, amount: number): Promise<UserBidResponse> {
    const bid = await this.ensureBidIsBiddable(bidId);
    this.validateAmount(amount, Number(bid.baseBidPrice));

    const userBid = await UserBid.findOne({
      where: { userId, bidId },
      include: [{ model: Bid, as: 'bid', include: [{ model: Diamond, as: 'diamond' }] }],
    });

    if (!userBid) {
      throw new AppError('You have not placed a bid on this auction yet.', 404);
    }

    const previousAmount = Number(userBid.amount);

    if (amount === previousAmount) {
      throw new AppError('New amount must be different from current bid amount', 400);
    }

    await userBid.update({ amount });

    await BidHistory.create({
      userBidId: userBid.id,
      previousAmount,
      newAmount: amount,
    });

    const updatedUserBid = await UserBid.findByPk(userBid.id, {
      include: [
        { model: Bid, as: 'bid', include: [{ model: Diamond, as: 'diamond' }] },
      ],
    });

    return this.formatUserBid(updatedUserBid!, true);
  }

  /**
   * List user's own bids only
   */
  async listMyBids(
    userId: number,
    query: ListMyBidsQuery
  ): Promise<PaginatedResponse<UserBidResponse>> {
    await bidService.syncBidStatusesByTime();
    const {
      page = 1,
      limit = 10,
      bidId,
      status,
      sortBy = 'createdAt',
      sortOrder = 'DESC',
    } = query;

    const where: Record<string, unknown> = { userId };

    if (bidId != null) {
      where.bidId = bidId;
    }

    const bidInclude: any = {
      model: Bid,
      as: 'bid',
      include: [
        { model: Diamond, as: 'diamond' },
        {
          model: Result,
          as: 'result',
          required: false,
          include: [{ model: User, as: 'winner', attributes: ['name'] }],
        },
      ],
      required: true,
    };

    if (status === 'active') {
      bidInclude.where = { status: BidStatus.ACTIVE };
    } else if (status === 'closed') {
      bidInclude.where = { status: BidStatus.CLOSED };
    }

    const offset = (page - 1) * limit;

    const { count, rows } = await UserBid.findAndCountAll({
      where,
      include: [bidInclude],
      order: [[sortBy, sortOrder.toUpperCase()]],
      limit,
      offset,
    });

    const totalPages = Math.ceil(count / limit);

    return {
      data: rows.map((ub) => {
        const formatted = this.formatUserBid(ub, true);
        const bidWithResult = ub.bid as { result?: { winnerUserId: number; winningAmount: number; winner?: { name?: string } } } | null | undefined;
        if (bidWithResult?.result) {
          formatted.result = {
            winnerName: bidWithResult.result.winner?.name || 'Unknown',
            winningAmount: Number(bidWithResult.result.winningAmount),
            isWinner: bidWithResult.result.winnerUserId === userId,
          };
        }
        return formatted;
      }),
      pagination: {
        currentPage: page,
        totalPages,
        totalItems: count,
        itemsPerPage: limit,
      },
    };
  }

  /**
   * Get user's bid for specific bid
   */
  async getMyBid(userId: number, bidId: number): Promise<UserBidResponse> {
    await bidService.syncBidStatusesByTime();
    const userBid = await UserBid.findOne({
      where: { userId, bidId },
      include: [
        { model: Bid, as: 'bid', include: [{ model: Diamond, as: 'diamond' }] },
      ],
    });

    if (!userBid) {
      throw new AppError('You have not placed a bid on this auction', 404);
    }

    return this.formatUserBid(userBid, true);
  }

  /**
   * Get bid edit history (user's own bids only)
   */
  async getBidHistory(userId: number, bidId: number): Promise<BidHistoryResponse[]> {
    const userBid = await UserBid.findOne({
      where: { userId, bidId },
      include: [{ model: BidHistory, as: 'bidHistories', order: [['createdAt', 'DESC']] }],
    });

    if (!userBid) {
      throw new AppError('You have not placed a bid on this auction', 404);
    }

    const histories = await BidHistory.findAll({
      where: { userBidId: userBid.id },
      order: [['createdAt', 'DESC']],
    });

    return histories.map((h) => this.formatBidHistory(h));
  }
}

export default new BiddingService();
