import { Router } from 'express';
import authRoutes from './auth.routes';
import userRoutes from './user.routes';
import diamondRoutes from './diamond.routes';
import bidRoutes from './bid.routes';
import biddingRoutes from './bidding.routes';
import adminRoutes from './admin.routes';

const router = Router();

// Auth routes
router.use('/auth', authRoutes);

// User management routes (Admin only)
router.use('/users', userRoutes);

// Diamond management routes (Admin only)
router.use('/diamonds', diamondRoutes);

// Bid management routes (Admin only)
router.use('/bids', bidRoutes);

// User bidding routes (User only)
router.use('/bidding', biddingRoutes);

// Admin bid monitoring & result declaration
router.use('/admin', adminRoutes);

export default router;
