import { Request, Response, NextFunction } from 'express';
import authService from '../services/auth.service';
import ApiResponse from '../utils/apiResponse';
import logger from '../utils/logger';

class AuthController {
  /**
   * POST /api/auth/register
   * Register a new user
   */
  async register(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { name, email, password } = req.body;

      const result = await authService.register({ name, email, password });

      logger.info(`New user registered: ${email}`);

      ApiResponse.created(res, 'Registration successful', result);
    } catch (error) {
      next(error);
    }
  }

  /**
   * POST /api/auth/login
   * Login user and return JWT token
   */
  async login(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { email, password } = req.body;

      const result = await authService.login(email, password);

      logger.info(`User logged in: ${email}`);

      ApiResponse.success(res, 'Login successful', result);
    } catch (error) {
      next(error);
    }
  }

  /**
   * GET /api/auth/profile
   * Get current user profile
   */
  async getProfile(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const userId = req.user!.userId;

      const user = await authService.getProfile(userId);

      ApiResponse.success(res, 'Profile retrieved successfully', user);
    } catch (error) {
      next(error);
    }
  }

  /**
   * PUT /api/auth/profile
   * Update current user profile
   */
  async updateProfile(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const userId = req.user!.userId;
      const { name, email } = req.body;

      const user = await authService.updateProfile(userId, { name, email });

      logger.info(`User profile updated: ${user.email}`);

      ApiResponse.success(res, 'Profile updated successfully', user);
    } catch (error) {
      next(error);
    }
  }

  /**
   * POST /api/auth/change-password
   * Change user password
   */
  async changePassword(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const userId = req.user!.userId;
      const { currentPassword, newPassword } = req.body;

      await authService.changePassword(userId, currentPassword, newPassword);

      logger.info(`User changed password: ${req.user!.email}`);

      ApiResponse.success(res, 'Password changed successfully');
    } catch (error) {
      next(error);
    }
  }

  /**
   * POST /api/auth/admin/create-user
   * Admin: Create a new user with specific role
   */
  async adminCreateUser(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { name, email, password, role, isActive } = req.body;

      const user = await authService.adminCreateUser({
        name,
        email,
        password,
        role,
        isActive,
      });

      logger.info(`Admin created user: ${email} with role: ${role}`);

      ApiResponse.created(res, 'User created successfully', user);
    } catch (error) {
      next(error);
    }
  }

  /**
   * PATCH /api/auth/admin/users/:id/status
   * Admin: Toggle user active status
   */
  async toggleUserStatus(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const userId = parseInt(req.params.id, 10);
      const { isActive } = req.body;

      if (isNaN(userId)) {
        ApiResponse.badRequest(res, 'Invalid user ID');
        return;
      }

      // Prevent admin from deactivating themselves
      if (userId === req.user!.userId && isActive === false) {
        ApiResponse.badRequest(res, 'You cannot deactivate your own account');
        return;
      }

      const user = await authService.toggleUserStatus(userId, isActive);

      const status = isActive ? 'activated' : 'deactivated';
      logger.info(`Admin ${status} user: ${user.email}`);

      ApiResponse.success(res, `User ${status} successfully`, user);
    } catch (error) {
      next(error);
    }
  }

  /**
   * GET /api/auth/verify
   * Verify if token is valid
   */
  async verifyToken(req: Request, res: Response): Promise<void> {
    // If we reach here, the token is valid (auth middleware passed)
    ApiResponse.success(res, 'Token is valid', {
      userId: req.user!.userId,
      email: req.user!.email,
      role: req.user!.role,
    });
  }
}

export default new AuthController();
