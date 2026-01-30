import { Op } from 'sequelize';
import { Bid, Diamond } from '../models';
import { BidStatus, BID_EDITABLE_STATUSES, PaginatedResponse } from '../types';
import { AppError } from '../middlewares/error.middleware';

export interface BidResponse {
  id: number;
  diamondId: number;
  baseBidPrice: number;
  startTime: Date;
  endTime: Date;
  status: BidStatus;
  createdAt: Date;
  updatedAt: Date;
  diamond?: { id: number; name: string; basePrice: number };
}

export interface ListBidsQuery {
  page?: number;
  limit?: number;
  diamondId?: number;
  status?: BidStatus;
  sortBy?: string;
  sortOrder?: 'ASC' | 'DESC';
}

export interface CreateBidInput {
  diamondId: number;
  baseBidPrice: number;
  startTime: Date;
  endTime: Date;
  status?: BidStatus;
}

export interface UpdateBidInput {
  baseBidPrice?: number;
  startTime?: Date;
  endTime?: Date;
}

// Allowed status transitions
const ALLOWED_TRANSITIONS: Record<BidStatus, BidStatus[]> = {
  [BidStatus.DRAFT]: [BidStatus.ACTIVE, BidStatus.CANCELLED],
  [BidStatus.ACTIVE]: [BidStatus.CLOSED, BidStatus.CANCELLED],
  [BidStatus.CLOSED]: [], // Read-only
  [BidStatus.CANCELLED]: [], // Read-only
};

class BidService {
  private formatBid(bid: Bid, includeDiamond = false): BidResponse {
    const result: BidResponse = {
      id: bid.id,
      diamondId: bid.diamondId,
      baseBidPrice: Number(bid.baseBidPrice),
      startTime: bid.startTime,
      endTime: bid.endTime,
      status: bid.status,
      createdAt: bid.createdAt,
      updatedAt: bid.updatedAt,
    };

    if (includeDiamond && bid.diamond) {
      const diamond = bid.diamond as { id: number; name: string; basePrice: number };
      result.diamond = {
        id: diamond.id,
        name: diamond.name,
        basePrice: Number(diamond.basePrice),
      };
    }

    return result;
  }

  private ensureEditable(bid: Bid): void {
    if (!BID_EDITABLE_STATUSES.includes(bid.status)) {
      throw new AppError(
        `Bid cannot be edited after activation. Current status: ${bid.status}`,
        403
      );
    }
  }

  private ensureNotReadOnly(bid: Bid, action: string): void {
    if (bid.status === BidStatus.CLOSED) {
      throw new AppError(`Closed bids are read-only. Cannot ${action}.`, 403);
    }
    if (bid.status === BidStatus.CANCELLED) {
      throw new AppError(`Cancelled bids are read-only. Cannot ${action}.`, 403);
    }
  }

  private validateStatusTransition(current: BidStatus, next: BidStatus): void {
    const allowed = ALLOWED_TRANSITIONS[current];
    if (!allowed || !allowed.includes(next)) {
      throw new AppError(
        `Invalid status transition from ${current} to ${next}. Allowed: ${allowed?.join(', ') || 'none'}`,
        400
      );
    }
  }

  /**
   * Sync bid statuses by current time:
   * - After endTime → CLOSED (was ACTIVE or DRAFT)
   * - Between startTime and endTime → ACTIVE (was DRAFT)
   * - Before startTime → remains DRAFT
   * Does not change CANCELLED or already CLOSED.
   */
  async syncBidStatusesByTime(): Promise<void> {
    const now = new Date();
    await Bid.update(
      { status: BidStatus.CLOSED },
      {
        where: {
          status: { [Op.in]: [BidStatus.ACTIVE, BidStatus.DRAFT] },
          endTime: { [Op.lte]: now },
        },
      }
    );
    await Bid.update(
      { status: BidStatus.ACTIVE },
      {
        where: {
          status: BidStatus.DRAFT,
          startTime: { [Op.lte]: now },
          endTime: { [Op.gt]: now },
        },
      }
    );
  }

  async create(data: CreateBidInput): Promise<BidResponse> {
    const diamond = await Diamond.findByPk(data.diamondId);
    if (!diamond) {
      throw new AppError('Diamond not found. Bid cannot exist without a diamond.', 404);
    }

    const startTime = new Date(data.startTime);
    const endTime = new Date(data.endTime);
    if (endTime <= startTime) {
      throw new AppError('End time must be after start time', 400);
    }

    const bid = await Bid.create({
      diamondId: data.diamondId,
      baseBidPrice: data.baseBidPrice,
      startTime,
      endTime,
      status: data.status ?? BidStatus.DRAFT,
    });

    return this.formatBid(bid);
  }

  async list(query: ListBidsQuery): Promise<PaginatedResponse<BidResponse>> {
    await this.syncBidStatusesByTime();
    const {
      page = 1,
      limit = 10,
      diamondId,
      status,
      sortBy = 'createdAt',
      sortOrder = 'DESC',
    } = query;

    const where: Record<string, unknown> = {};
    if (diamondId != null) where.diamondId = diamondId;
    if (status != null) where.status = status;

    const offset = (page - 1) * limit;

    const { count, rows } = await Bid.findAndCountAll({
      where,
      include: [{ model: Diamond, as: 'diamond', attributes: ['id', 'name', 'basePrice'] }],
      order: [[sortBy, sortOrder.toUpperCase()]],
      limit,
      offset,
    });

    const totalPages = Math.ceil(count / limit);

    return {
      data: rows.map((b) => this.formatBid(b, true)),
      pagination: {
        currentPage: page,
        totalPages,
        totalItems: count,
        itemsPerPage: limit,
      },
    };
  }

  async getById(id: number): Promise<BidResponse> {
    await this.syncBidStatusesByTime();
    const bid = await Bid.findByPk(id, {
      include: [{ model: Diamond, as: 'diamond', attributes: ['id', 'name', 'basePrice'] }],
    });

    if (!bid) {
      throw new AppError('Bid not found', 404);
    }

    return this.formatBid(bid, true);
  }

  async update(id: number, data: UpdateBidInput): Promise<BidResponse> {
    const bid = await Bid.findByPk(id);
    if (!bid) {
      throw new AppError('Bid not found', 404);
    }

    this.ensureEditable(bid);

    if (data.startTime != null && data.endTime != null) {
      const end = new Date(data.endTime);
      const start = new Date(data.startTime);
      if (end <= start) {
        throw new AppError('End time must be after start time', 400);
      }
    } else if (data.endTime != null) {
      const end = new Date(data.endTime);
      const start = new Date(data.startTime ?? bid.startTime);
      if (end <= start) {
        throw new AppError('End time must be after start time', 400);
      }
    } else if (data.startTime != null) {
      const start = new Date(data.startTime);
      const end = new Date(bid.endTime);
      if (end <= start) {
        throw new AppError('End time must be after start time', 400);
      }
    }

    await bid.update({
      ...(data.baseBidPrice != null && { baseBidPrice: data.baseBidPrice }),
      ...(data.startTime != null && { startTime: data.startTime }),
      ...(data.endTime != null && { endTime: data.endTime }),
    });

    return this.formatBid(bid);
  }

  async updateStatus(id: number, status: BidStatus): Promise<BidResponse> {
    const bid = await Bid.findByPk(id);
    if (!bid) {
      throw new AppError('Bid not found', 404);
    }

    this.ensureNotReadOnly(bid, 'change status');

    this.validateStatusTransition(bid.status, status);

    await bid.update({ status });
    return this.formatBid(bid);
  }

  async delete(id: number): Promise<void> {
    const bid = await Bid.findByPk(id);
    if (!bid) {
      throw new AppError('Bid not found', 404);
    }

    this.ensureEditable(bid);

    await bid.destroy();
  }
}

export default new BidService();
