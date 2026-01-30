import { Request, Response, NextFunction } from 'express';
import biddingService from '../services/bidding.service';
import ApiResponse from '../utils/apiResponse';
import logger from '../utils/logger';

class BiddingController {
  /**
   * GET /api/bidding/active-bids
   * List active bids (auctions) users can bid on
   */
  async listActiveBids(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const bids = await biddingService.listActiveBids();
      ApiResponse.success(res, 'Active bids retrieved successfully', bids);
    } catch (error) {
      next(error);
    }
  }

  /**
   * POST /api/bidding
   * Place bid on active bid
   */
  async placeBid(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const userId = req.user!.userId;
      const { bidId, amount } = req.body;

      const userBid = await biddingService.placeBid(userId, bidId, amount);

      logger.info(`User ${req.user!.email} placed bid ${amount} on bid ${bidId}`);

      ApiResponse.created(res, 'Bid placed successfully', userBid);
    } catch (error) {
      next(error);
    }
  }

  /**
   * PUT /api/bidding/:bidId
   * Update bid amount (edit until end time)
   */
  async updateBidAmount(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const userId = req.user!.userId;
      const bidId = parseInt(req.params.bidId, 10);
      const { amount } = req.body;

      const userBid = await biddingService.updateBidAmount(userId, bidId, amount);

      logger.info(`User ${req.user!.email} updated bid to ${amount} on bid ${bidId}`);

      ApiResponse.success(res, 'Bid updated successfully', userBid);
    } catch (error) {
      next(error);
    }
  }

  /**
   * GET /api/bidding/my-bids
   * List user's own bids
   */
  async listMyBids(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const userId = req.user!.userId;
      const { page, limit, bidId, status, sortBy, sortOrder } = req.query;

      const result = await biddingService.listMyBids(userId, {
        page: page ? parseInt(page as string, 10) : undefined,
        limit: limit ? parseInt(limit as string, 10) : undefined,
        bidId: bidId ? parseInt(bidId as string, 10) : undefined,
        status: status as 'active' | 'closed' | undefined,
        sortBy: sortBy as string | undefined,
        sortOrder: sortOrder?.toString().toUpperCase() as 'ASC' | 'DESC' | undefined,
      });

      ApiResponse.success(res, 'Bids retrieved successfully', result);
    } catch (error) {
      next(error);
    }
  }

  /**
   * GET /api/bidding/bids/:bidId
   * Get user's bid for specific bid
   */
  async getMyBid(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const userId = req.user!.userId;
      const bidId = parseInt(req.params.bidId, 10);

      const userBid = await biddingService.getMyBid(userId, bidId);

      ApiResponse.success(res, 'Bid retrieved successfully', userBid);
    } catch (error) {
      next(error);
    }
  }

  /**
   * GET /api/bidding/bids/:bidId/result
   * Get result for a bid (only visible after admin declares winner)
   */
  async getResult(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const userId = req.user!.userId;
      const bidId = parseInt(req.params.bidId, 10);
      if (isNaN(bidId) || bidId < 1) {
        ApiResponse.badRequest(res, 'Invalid bid ID');
        return;
      }

      const result = await biddingService.getResultForUser(userId, bidId);

      if (!result) {
        ApiResponse.success(res, 'Result not yet declared', null);
        return;
      }

      ApiResponse.success(res, 'Result retrieved successfully', result);
    } catch (error) {
      next(error);
    }
  }

  /**
   * GET /api/bidding/bids/:bidId/history
   * Get bid edit history
   */
  async getBidHistory(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const userId = req.user!.userId;
      const bidId = parseInt(req.params.bidId, 10);

      const history = await biddingService.getBidHistory(userId, bidId);

      ApiResponse.success(res, 'Bid history retrieved successfully', history);
    } catch (error) {
      next(error);
    }
  }
}

export default new BiddingController();
