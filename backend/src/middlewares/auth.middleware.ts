import { Request, Response, NextFunction } from 'express';
import { verifyToken, TokenPayload } from '../config/jwt';
import { User } from '../models';
import { UserRole } from '../types';
import ApiResponse from '../utils/apiResponse';
import logger from '../utils/logger';

/**
 * Authentication middleware
 * Verifies JWT token and attaches user to request
 */
export const authenticate = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    // Get token from Authorization header
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      ApiResponse.unauthorized(res, 'Access token is required');
      return;
    }

    const token = authHeader.split(' ')[1];

    if (!token) {
      ApiResponse.unauthorized(res, 'Access token is required');
      return;
    }

    // Verify token
    let decoded: TokenPayload;
    try {
      decoded = verifyToken(token);
    } catch (error: any) {
      if (error.name === 'TokenExpiredError') {
        ApiResponse.unauthorized(res, 'Token has expired. Please login again');
        return;
      }
      if (error.name === 'JsonWebTokenError') {
        ApiResponse.unauthorized(res, 'Invalid token');
        return;
      }
      throw error;
    }

    // Check if user exists and is active
    const user = await User.findByPk(decoded.userId, {
      attributes: ['id', 'email', 'role', 'isActive'],
    });

    if (!user) {
      ApiResponse.unauthorized(res, 'User not found');
      return;
    }

    if (!user.isActive) {
      ApiResponse.forbidden(res, 'Your account has been deactivated. Please contact admin');
      return;
    }

    // Attach user to request
    req.user = {
      userId: decoded.userId,
      email: decoded.email,
      role: decoded.role,
    };

    next();
  } catch (error) {
    logger.error('Authentication error:', error);
    ApiResponse.error(res, 'Authentication failed');
  }
};

/**
 * Role-based authorization middleware
 * Checks if user has required role(s)
 */
export const authorize = (...allowedRoles: UserRole[]) => {
  return (req: Request, res: Response, next: NextFunction): void => {
    if (!req.user) {
      ApiResponse.unauthorized(res, 'Authentication required');
      return;
    }

    if (!allowedRoles.includes(req.user.role)) {
      ApiResponse.forbidden(
        res,
        `Access denied. Required role: ${allowedRoles.join(' or ')}`
      );
      return;
    }

    next();
  };
};

/**
 * Admin only middleware
 * Shorthand for authorize(UserRole.ADMIN)
 */
export const adminOnly = (req: Request, res: Response, next: NextFunction): void => {
  if (!req.user) {
    ApiResponse.unauthorized(res, 'Authentication required');
    return;
  }

  if (req.user.role !== UserRole.ADMIN) {
    ApiResponse.forbidden(res, 'Admin access required');
    return;
  }

  next();
};

/**
 * User only middleware (excludes admin)
 * Shorthand for authorize(UserRole.USER)
 */
export const userOnly = (req: Request, res: Response, next: NextFunction): void => {
  if (!req.user) {
    ApiResponse.unauthorized(res, 'Authentication required');
    return;
  }

  if (req.user.role !== UserRole.USER) {
    ApiResponse.forbidden(res, 'User access required');
    return;
  }

  next();
};

/**
 * Optional authentication middleware
 * Attaches user to request if token is valid, but doesn't block if no token
 */
export const optionalAuth = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      next();
      return;
    }

    const token = authHeader.split(' ')[1];

    if (!token) {
      next();
      return;
    }

    try {
      const decoded = verifyToken(token);

      const user = await User.findByPk(decoded.userId, {
        attributes: ['id', 'email', 'role', 'isActive'],
      });

      if (user && user.isActive) {
        req.user = {
          userId: decoded.userId,
          email: decoded.email,
          role: decoded.role,
        };
      }
    } catch {
      // Token invalid or expired, continue without user
    }

    next();
  } catch (error) {
    next();
  }
};
