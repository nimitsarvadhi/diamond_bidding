import { Router } from 'express';
import diamondController from '../controllers/diamond.controller';
import { authenticate, adminOnly } from '../middlewares/auth.middleware';
import validate from '../middlewares/validate.middleware';
import {
  createDiamondValidation,
  updateDiamondValidation,
  diamondIdValidation,
  listDiamondsValidation,
} from '../validators/diamond.validator';

const router = Router();

router.use(authenticate, adminOnly);

router.get(
  '/',
  listDiamondsValidation,
  validate,
  diamondController.list
);

router.get(
  '/:id',
  diamondIdValidation,
  validate,
  diamondController.getById
);

router.post(
  '/',
  createDiamondValidation,
  validate,
  diamondController.create
);

router.put(
  '/:id',
  updateDiamondValidation,
  validate,
  diamondController.update
);

router.delete(
  '/:id',
  diamondIdValidation,
  validate,
  diamondController.delete
);

export default router;
