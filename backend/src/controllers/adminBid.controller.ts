import { Request, Response, NextFunction } from 'express';
import adminBidService from '../services/adminBid.service';
import ApiResponse from '../utils/apiResponse';

class AdminBidController {
  /**
   * GET /api/admin/bids/:bidId/user-bids
   * Get all user bids for a bid, grouped by users
   */
  async getBidsForBid(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const bidId = parseInt(req.params.bidId, 10);

      const result = await adminBidService.getBidsForBid(bidId);

      ApiResponse.success(res, 'Bids retrieved successfully', result);
    } catch (error) {
      next(error);
    }
  }

  /**
   * GET /api/admin/diamonds/:diamondId/bids
   * Get all bids (auctions) for a diamond with user bid counts
   */
  async getBidsForDiamond(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const diamondId = parseInt(req.params.diamondId, 10);

      const result = await adminBidService.getBidsForDiamond(diamondId);

      ApiResponse.success(res, 'Diamond bids retrieved successfully', result);
    } catch (error) {
      next(error);
    }
  }
}

export default new AdminBidController();
