import { Router } from 'express';
import bidController from '../controllers/bid.controller';
import { authenticate, adminOnly } from '../middlewares/auth.middleware';
import validate from '../middlewares/validate.middleware';
import {
  createBidValidation,
  updateBidValidation,
  updateBidStatusValidation,
  bidIdValidation,
  listBidsValidation,
} from '../validators/bid.validator';

const router = Router();

router.use(authenticate, adminOnly);

router.get(
  '/',
  listBidsValidation,
  validate,
  bidController.list
);

router.get(
  '/:id',
  bidIdValidation,
  validate,
  bidController.getById
);

router.post(
  '/',
  createBidValidation,
  validate,
  bidController.create
);

router.put(
  '/:id',
  updateBidValidation,
  validate,
  bidController.update
);

router.patch(
  '/:id/status',
  updateBidStatusValidation,
  validate,
  bidController.updateStatus
);

router.delete(
  '/:id',
  bidIdValidation,
  validate,
  bidController.delete
);

export default router;
