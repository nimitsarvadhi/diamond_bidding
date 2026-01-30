import { Bid, UserBid, Result, User } from '../models';
import { AppError } from '../middlewares/error.middleware';

export interface ResultResponse {
  id: number;
  bidId: number;
  winnerUserId: number;
  winnerName: string;
  winnerEmail: string;
  winningAmount: number;
  announcedAt: Date;
}

class ResultService {
  /**
   * Declare winner for a bid
   * Rules: Only after end time, cannot declare twice
   * Backend determines winner: if winnerUserId not provided, selects highest bidder
   */
  async declareWinner(bidId: number, winnerUserId?: number): Promise<ResultResponse> {
    const bid = await Bid.findByPk(bidId);

    if (!bid) {
      throw new AppError('Bid not found', 404);
    }

    const now = new Date();
    if (now < bid.endTime) {
      throw new AppError(
        'Cannot declare winner before bid end time',
        400
      );
    }

    const existingResult = await Result.findOne({ where: { bidId } });
    if (existingResult) {
      throw new AppError(
        'Winner has already been declared for this bid',
        409
      );
    }

    let userBid: UserBid | null;

    if (winnerUserId != null) {
      userBid = await UserBid.findOne({
        where: { bidId, userId: winnerUserId },
      });

      if (!userBid) {
        throw new AppError(
          'Selected user has not placed a bid on this auction',
          400
        );
      }
    } else {
      // Backend determines winner: select highest bidder
      userBid = await UserBid.findOne({
        where: { bidId },
        order: [['amount', 'DESC']],
      });

      if (!userBid) {
        throw new AppError(
          'No bids placed on this auction. Cannot declare winner.',
          400
        );
      }
    }

    const winningAmount = Number(userBid.amount);
    const selectedWinnerUserId = userBid.userId;

    const result = await Result.create({
      bidId,
      winnerUserId: selectedWinnerUserId,
      winningAmount,
      announcedAt: new Date(),
    });

    const resultWithWinner = await Result.findByPk(result.id, {
      include: [{ model: User, as: 'winner', attributes: ['id', 'name', 'email'] }],
    });

    const resultWithWinnerData = resultWithWinner as { winner?: { name?: string; email?: string } };
    return {
      id: result.id,
      bidId: result.bidId,
      winnerUserId: result.winnerUserId,
      winnerName: resultWithWinnerData.winner?.name || 'Unknown',
      winnerEmail: resultWithWinnerData.winner?.email || '',
      winningAmount: result.winningAmount,
      announcedAt: result.announcedAt,
    };
  }

  /**
   * Get result for a bid
   */
  async getResult(bidId: number): Promise<ResultResponse | null> {
    const result = await Result.findOne({
      where: { bidId },
      include: [{ model: User, as: 'winner', attributes: ['id', 'name', 'email'] }],
    });

    if (!result) {
      return null;
    }

    const resultData = result as { winner?: { name?: string; email?: string } };
    return {
      id: result.id,
      bidId: result.bidId,
      winnerUserId: result.winnerUserId,
      winnerName: resultData.winner?.name || 'Unknown',
      winnerEmail: resultData.winner?.email || '',
      winningAmount: Number(result.winningAmount),
      announcedAt: result.announcedAt,
    };
  }
}

export default new ResultService();
