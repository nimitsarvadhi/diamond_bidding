import { Request, Response, NextFunction } from 'express';
import diamondService from '../services/diamond.service';
import ApiResponse from '../utils/apiResponse';
import logger from '../utils/logger';

class DiamondController {
  async create(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { name, basePrice, description, carat, color, clarity, cut, imageUrl, isActive } =
        req.body;

      const diamond = await diamondService.create({
        name,
        basePrice,
        description,
        carat,
        color,
        clarity,
        cut,
        imageUrl,
        isActive,
      });

      logger.info(`Admin created diamond: ${diamond.name} (ID: ${diamond.id})`);

      ApiResponse.created(res, 'Diamond created successfully', diamond);
    } catch (error) {
      next(error);
    }
  }

  async list(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { page, limit, isActive, search, sortBy, sortOrder } = req.query;

      const result = await diamondService.list({
        page: page ? parseInt(page as string, 10) : undefined,
        limit: limit ? parseInt(limit as string, 10) : undefined,
        isActive: isActive !== undefined ? isActive === 'true' : undefined,
        search: search as string | undefined,
        sortBy: sortBy as string | undefined,
        sortOrder: sortOrder?.toString().toUpperCase() as 'ASC' | 'DESC' | undefined,
      });

      ApiResponse.success(res, 'Diamonds retrieved successfully', result);
    } catch (error) {
      next(error);
    }
  }

  async getById(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const id = parseInt(req.params.id, 10);
      const diamond = await diamondService.getById(id);
      ApiResponse.success(res, 'Diamond retrieved successfully', diamond);
    } catch (error) {
      next(error);
    }
  }

  async update(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const id = parseInt(req.params.id, 10);
      const { name, basePrice, description, carat, color, clarity, cut, imageUrl, isActive } =
        req.body;

      const diamond = await diamondService.update(id, {
        name,
        basePrice,
        description,
        carat,
        color,
        clarity,
        cut,
        imageUrl,
        isActive,
      });

      logger.info(`Admin updated diamond ID: ${id}`);

      ApiResponse.success(res, 'Diamond updated successfully', diamond);
    } catch (error) {
      next(error);
    }
  }

  async delete(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const id = parseInt(req.params.id, 10);
      await diamondService.delete(id);
      logger.info(`Admin deleted diamond ID: ${id}`);
      ApiResponse.success(res, 'Diamond deleted successfully');
    } catch (error) {
      next(error);
    }
  }
}

export default new DiamondController();
