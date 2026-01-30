import { body, param } from 'express-validator';

export const declareWinnerValidation = [
  param('bidId')
    .isInt({ min: 1 })
    .withMessage('Invalid bid ID'),

  body('winnerUserId')
    .optional()
    .isInt({ min: 1 })
    .withMessage('Winner user ID must be a positive integer when provided'),
];

export const bidIdParamValidation = [
  param('bidId')
    .isInt({ min: 1 })
    .withMessage('Invalid bid ID'),
];
