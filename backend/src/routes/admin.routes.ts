import { Router } from 'express';
import adminBidController from '../controllers/adminBid.controller';
import resultController from '../controllers/result.controller';
import { authenticate, adminOnly } from '../middlewares/auth.middleware';
import validate from '../middlewares/validate.middleware';
import {
  bidIdParamValidation,
  diamondIdParamValidation,
} from '../validators/adminBid.validator';
import {
  declareWinnerValidation,
  bidIdParamValidation as resultBidIdValidation,
} from '../validators/result.validator';

const router = Router();

router.use(authenticate, adminOnly);

// ==========================================
// Admin Bid Monitoring
// ==========================================

/**
 * @route   GET /api/admin/bids/:bidId/user-bids
 * @desc    Get all user bids for a bid, grouped by users
 * @access  Admin
 */
router.get(
  '/bids/:bidId/user-bids',
  bidIdParamValidation,
  validate,
  adminBidController.getBidsForBid
);

/**
 * @route   GET /api/admin/diamonds/:diamondId/bids
 * @desc    Get all bids (auctions) for a diamond
 * @access  Admin
 */
router.get(
  '/diamonds/:diamondId/bids',
  diamondIdParamValidation,
  validate,
  adminBidController.getBidsForDiamond
);

// ==========================================
// Result Declaration
// ==========================================

/**
 * @route   POST /api/admin/bids/:bidId/declare-winner
 * @desc    Declare winner for a bid (only after end time, only once)
 * @access  Admin
 */
router.post(
  '/bids/:bidId/declare-winner',
  declareWinnerValidation,
  validate,
  resultController.declareWinner
);

/**
 * @route   GET /api/admin/bids/:bidId/result
 * @desc    Get result for a bid
 * @access  Admin
 */
router.get(
  '/bids/:bidId/result',
  resultBidIdValidation,
  validate,
  resultController.getResult
);

export default router;
