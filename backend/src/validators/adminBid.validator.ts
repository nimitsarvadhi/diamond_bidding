import { param } from 'express-validator';

export const bidIdParamValidation = [
  param('bidId')
    .isInt({ min: 1 })
    .withMessage('Invalid bid ID'),
];

export const diamondIdParamValidation = [
  param('diamondId')
    .isInt({ min: 1 })
    .withMessage('Invalid diamond ID'),
];
