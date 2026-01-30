import { Router } from 'express';
import authController from '../controllers/auth.controller';
import { authenticate, adminOnly } from '../middlewares/auth.middleware';
import validate from '../middlewares/validate.middleware';
import {
  registerValidation,
  loginValidation,
  changePasswordValidation,
  adminCreateUserValidation,
} from '../validators/auth.validator';

const router = Router();

// ==========================================
// Public Routes (No authentication required)
// ==========================================

/**
 * @route   POST /api/auth/register
 * @desc    Register a new user
 * @access  Public
 */
router.post(
  '/register',
  registerValidation,
  validate,
  authController.register
);

/**
 * @route   POST /api/auth/login
 * @desc    Login user and get token
 * @access  Public
 */
router.post(
  '/login',
  loginValidation,
  validate,
  authController.login
);

// ==========================================
// Protected Routes (Authentication required)
// ==========================================

/**
 * @route   GET /api/auth/verify
 * @desc    Verify if token is valid
 * @access  Private
 */
router.get(
  '/verify',
  authenticate,
  authController.verifyToken
);

/**
 * @route   GET /api/auth/profile
 * @desc    Get current user profile
 * @access  Private
 */
router.get(
  '/profile',
  authenticate,
  authController.getProfile
);

/**
 * @route   PUT /api/auth/profile
 * @desc    Update current user profile
 * @access  Private
 */
router.put(
  '/profile',
  authenticate,
  authController.updateProfile
);

/**
 * @route   POST /api/auth/change-password
 * @desc    Change user password
 * @access  Private
 */
router.post(
  '/change-password',
  authenticate,
  changePasswordValidation,
  validate,
  authController.changePassword
);

// ==========================================
// Admin Routes (Admin role required)
// ==========================================

/**
 * @route   POST /api/auth/admin/create-user
 * @desc    Admin creates a new user
 * @access  Admin
 */
router.post(
  '/admin/create-user',
  authenticate,
  adminOnly,
  adminCreateUserValidation,
  validate,
  authController.adminCreateUser
);

/**
 * @route   PATCH /api/auth/admin/users/:id/status
 * @desc    Admin toggles user active status
 * @access  Admin
 */
router.patch(
  '/admin/users/:id/status',
  authenticate,
  adminOnly,
  authController.toggleUserStatus
);

export default router;
