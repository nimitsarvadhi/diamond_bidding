import { Router } from 'express';
import userController from '../controllers/user.controller';
import { authenticate, adminOnly } from '../middlewares/auth.middleware';
import validate from '../middlewares/validate.middleware';
import {
  createUserValidation,
  updateUserValidation,
  assignRoleValidation,
  toggleStatusValidation,
  userIdValidation,
  listUsersValidation,
} from '../validators/user.validator';

const router = Router();

// ==========================================
// All routes require Admin authentication
// ==========================================

// Apply authentication and admin check to all routes
router.use(authenticate, adminOnly);

/**
 * @route   GET /api/users/stats
 * @desc    Get user statistics
 * @access  Admin
 */
router.get(
  '/stats',
  userController.getUserStats
);

/**
 * @route   GET /api/users
 * @desc    List all users with pagination and filters
 * @access  Admin
 * @query   page, limit, role, isActive, search, sortBy, sortOrder
 */
router.get(
  '/',
  listUsersValidation,
  validate,
  userController.listUsers
);

/**
 * @route   POST /api/users
 * @desc    Create a new user
 * @access  Admin
 */
router.post(
  '/',
  createUserValidation,
  validate,
  userController.createUser
);

/**
 * @route   GET /api/users/:id
 * @desc    Get user by ID
 * @access  Admin
 */
router.get(
  '/:id',
  userIdValidation,
  validate,
  userController.getUserById
);

/**
 * @route   PUT /api/users/:id
 * @desc    Update user details
 * @access  Admin
 */
router.put(
  '/:id',
  updateUserValidation,
  validate,
  userController.updateUser
);

/**
 * @route   PATCH /api/users/:id/role
 * @desc    Assign role to user
 * @access  Admin
 */
router.patch(
  '/:id/role',
  assignRoleValidation,
  validate,
  userController.assignRole
);

/**
 * @route   PATCH /api/users/:id/status
 * @desc    Toggle user active status (activate/deactivate)
 * @access  Admin
 */
router.patch(
  '/:id/status',
  toggleStatusValidation,
  validate,
  userController.toggleStatus
);

/**
 * @route   DELETE /api/users/:id
 * @desc    Delete user
 * @access  Admin
 */
router.delete(
  '/:id',
  userIdValidation,
  validate,
  userController.deleteUser
);

export default router;
