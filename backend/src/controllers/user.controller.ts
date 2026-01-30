import { Request, Response, NextFunction } from 'express';
import userService from '../services/user.service';
import ApiResponse from '../utils/apiResponse';
import logger from '../utils/logger';
import { UserRole } from '../types';

class UserController {
  /**
   * POST /api/users
   * Create a new user (Admin only)
   */
  async createUser(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { name, email, password, role, isActive } = req.body;

      const user = await userService.createUser({
        name,
        email,
        password,
        role,
        isActive,
      });

      logger.info(`Admin ${req.user!.email} created user: ${email}`);

      ApiResponse.created(res, 'User created successfully', user);
    } catch (error) {
      next(error);
    }
  }

  /**
   * GET /api/users
   * List all users with pagination and filters (Admin only)
   */
  async listUsers(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const {
        page,
        limit,
        role,
        isActive,
        search,
        sortBy,
        sortOrder,
      } = req.query;

      const result = await userService.listUsers({
        page: page ? parseInt(page as string, 10) : undefined,
        limit: limit ? parseInt(limit as string, 10) : undefined,
        role: role as UserRole | undefined,
        isActive: isActive !== undefined ? isActive === 'true' : undefined,
        search: search as string | undefined,
        sortBy: sortBy as string | undefined,
        sortOrder: sortOrder?.toString().toUpperCase() as 'ASC' | 'DESC' | undefined,
      });

      ApiResponse.success(res, 'Users retrieved successfully', result);
    } catch (error) {
      next(error);
    }
  }

  /**
   * GET /api/users/stats
   * Get user statistics (Admin only)
   */
  async getUserStats(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const stats = await userService.getUserStats();

      ApiResponse.success(res, 'User statistics retrieved successfully', stats);
    } catch (error) {
      next(error);
    }
  }

  /**
   * GET /api/users/:id
   * Get user by ID (Admin only)
   */
  async getUserById(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const userId = parseInt(req.params.id, 10);

      const user = await userService.getUserById(userId);

      ApiResponse.success(res, 'User retrieved successfully', user);
    } catch (error) {
      next(error);
    }
  }

  /**
   * PUT /api/users/:id
   * Update user (Admin only)
   */
  async updateUser(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const userId = parseInt(req.params.id, 10);
      const { name, email, password } = req.body;

      const user = await userService.updateUser(userId, {
        name,
        email,
        password,
      });

      logger.info(`Admin ${req.user!.email} updated user ID: ${userId}`);

      ApiResponse.success(res, 'User updated successfully', user);
    } catch (error) {
      next(error);
    }
  }

  /**
   * PATCH /api/users/:id/role
   * Assign role to user (Admin only)
   */
  async assignRole(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const userId = parseInt(req.params.id, 10);
      const { role } = req.body;
      const adminUserId = req.user!.userId;

      const user = await userService.assignRole(userId, role, adminUserId);

      logger.info(`Admin ${req.user!.email} changed role of user ID ${userId} to ${role}`);

      ApiResponse.success(res, 'User role updated successfully', user);
    } catch (error) {
      next(error);
    }
  }

  /**
   * PATCH /api/users/:id/status
   * Toggle user active status (Admin only)
   */
  async toggleStatus(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const userId = parseInt(req.params.id, 10);
      const { isActive } = req.body;
      const adminUserId = req.user!.userId;

      const user = await userService.toggleStatus(userId, isActive, adminUserId);

      const status = isActive ? 'activated' : 'deactivated';
      logger.info(`Admin ${req.user!.email} ${status} user ID: ${userId}`);

      ApiResponse.success(res, `User ${status} successfully`, user);
    } catch (error) {
      next(error);
    }
  }

  /**
   * DELETE /api/users/:id
   * Delete user (Admin only)
   */
  async deleteUser(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const userId = parseInt(req.params.id, 10);
      const adminUserId = req.user!.userId;

      await userService.deleteUser(userId, adminUserId);

      logger.info(`Admin ${req.user!.email} deleted user ID: ${userId}`);

      ApiResponse.success(res, 'User deleted successfully');
    } catch (error) {
      next(error);
    }
  }
}

export default new UserController();
