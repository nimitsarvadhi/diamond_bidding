import { Request, Response, NextFunction } from 'express';
import resultService from '../services/result.service';
import ApiResponse from '../utils/apiResponse';
import logger from '../utils/logger';

class ResultController {
  /**
   * POST /api/admin/bids/:bidId/declare-winner
   * Declare winner for a bid (only after end time, only once)
   */
  async declareWinner(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const bidId = parseInt(req.params.bidId, 10);
      const winnerUserId = req.body.winnerUserId
        ? parseInt(req.body.winnerUserId, 10)
        : undefined;

      const result = await resultService.declareWinner(bidId, winnerUserId);

      logger.info(`Admin declared winner ${result.winnerUserId} for bid ${bidId}`);

      ApiResponse.created(res, 'Winner declared successfully', result);
    } catch (error) {
      next(error);
    }
  }

  /**
   * GET /api/admin/bids/:bidId/result
   * Get result for a bid
   */
  async getResult(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const bidId = parseInt(req.params.bidId, 10);

      const result = await resultService.getResult(bidId);

      if (!result) {
        ApiResponse.notFound(res, 'No result declared for this bid yet');
        return;
      }

      ApiResponse.success(res, 'Result retrieved successfully', result);
    } catch (error) {
      next(error);
    }
  }
}

export default new ResultController();
