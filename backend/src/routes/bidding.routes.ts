import { Router } from 'express';
import biddingController from '../controllers/bidding.controller';
import { authenticate, userOnly } from '../middlewares/auth.middleware';
import validate from '../middlewares/validate.middleware';
import {
  placeBidValidation,
  updateBidAmountValidation,
  bidIdParamValidation,
  listMyBidsValidation,
} from '../validators/bidding.validator';

const router = Router();

// All routes require user authentication (excludes admin)
router.use(authenticate, userOnly);

/**
 * @route   GET /api/bidding/active-bids
 * @desc    List active bids (auctions) users can bid on
 * @access  User only
 */
router.get('/active-bids', biddingController.listActiveBids);

/**
 * @route   GET /api/bidding/my-bids
 * @desc    List user's own bids
 * @access  User only
 */
router.get(
  '/my-bids',
  listMyBidsValidation,
  validate,
  biddingController.listMyBids
);

/**
 * @route   POST /api/bidding
 * @desc    Place bid on active bid
 * @access  User only
 */
router.post(
  '/',
  placeBidValidation,
  validate,
  biddingController.placeBid
);

/**
 * @route   GET /api/bidding/bids/:bidId
 * @desc    Get user's bid for specific bid
 * @access  User only
 */
router.get(
  '/bids/:bidId',
  bidIdParamValidation,
  validate,
  biddingController.getMyBid
);

/**
 * @route   PUT /api/bidding/bids/:bidId
 * @desc    Update bid amount (edit until end time)
 * @access  User only
 */
router.put(
  '/bids/:bidId',
  updateBidAmountValidation,
  validate,
  biddingController.updateBidAmount
);

/**
 * @route   GET /api/bidding/bids/:bidId/result
 * @desc    Get result for a bid (visible only after declaration)
 * @access  User only
 */
router.get(
  '/bids/:bidId/result',
  bidIdParamValidation,
  validate,
  biddingController.getResult
);

/**
 * @route   GET /api/bidding/bids/:bidId/history
 * @desc    Get bid edit history
 * @access  User only
 */
router.get(
  '/bids/:bidId/history',
  bidIdParamValidation,
  validate,
  biddingController.getBidHistory
);

export default router;
