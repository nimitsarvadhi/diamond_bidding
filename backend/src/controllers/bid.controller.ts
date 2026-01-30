import { Request, Response, NextFunction } from 'express';
import bidService from '../services/bid.service';
import ApiResponse from '../utils/apiResponse';
import logger from '../utils/logger';
import { BidStatus } from '../types';

class BidController {
  async create(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { diamondId, baseBidPrice, startTime, endTime } = req.body;

      const bid = await bidService.create({
        diamondId,
        baseBidPrice,
        startTime: new Date(startTime),
        endTime: new Date(endTime),
      });

      logger.info(`Admin created bid for diamond ${diamondId} (ID: ${bid.id})`);

      ApiResponse.created(res, 'Bid created successfully', bid);
    } catch (error) {
      next(error);
    }
  }

  async list(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { page, limit, diamondId, status, sortBy, sortOrder } = req.query;

      const result = await bidService.list({
        page: page ? parseInt(page as string, 10) : undefined,
        limit: limit ? parseInt(limit as string, 10) : undefined,
        diamondId: diamondId ? parseInt(diamondId as string, 10) : undefined,
        status: status as BidStatus | undefined,
        sortBy: sortBy as string | undefined,
        sortOrder: sortOrder?.toString().toUpperCase() as 'ASC' | 'DESC' | undefined,
      });

      ApiResponse.success(res, 'Bids retrieved successfully', result);
    } catch (error) {
      next(error);
    }
  }

  async getById(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const id = parseInt(req.params.id, 10);
      const bid = await bidService.getById(id);
      ApiResponse.success(res, 'Bid retrieved successfully', bid);
    } catch (error) {
      next(error);
    }
  }

  async update(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const id = parseInt(req.params.id, 10);
      const { baseBidPrice, startTime, endTime } = req.body;

      const bid = await bidService.update(id, {
        baseBidPrice,
        startTime: startTime != null ? new Date(startTime) : undefined,
        endTime: endTime != null ? new Date(endTime) : undefined,
      });

      logger.info(`Admin updated bid ID: ${id}`);

      ApiResponse.success(res, 'Bid updated successfully', bid);
    } catch (error) {
      next(error);
    }
  }

  async updateStatus(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const id = parseInt(req.params.id, 10);
      const { status } = req.body;

      const bid = await bidService.updateStatus(id, status);

      logger.info(`Admin updated bid ID ${id} status to ${status}`);

      ApiResponse.success(res, 'Bid status updated successfully', bid);
    } catch (error) {
      next(error);
    }
  }

  async delete(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const id = parseInt(req.params.id, 10);
      await bidService.delete(id);
      logger.info(`Admin deleted bid ID: ${id}`);
      ApiResponse.success(res, 'Bid deleted successfully');
    } catch (error) {
      next(error);
    }
  }
}

export default new BidController();
