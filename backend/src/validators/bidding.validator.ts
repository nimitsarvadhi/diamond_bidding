import { body, param, query } from 'express-validator';

// Place bid validation
export const placeBidValidation = [
  body('bidId')
    .notEmpty()
    .withMessage('Bid ID is required')
    .isInt({ min: 1 })
    .withMessage('Bid ID must be a positive integer'),

  body('amount')
    .notEmpty()
    .withMessage('Amount is required')
    .isFloat({ min: 0.01 })
    .withMessage('Amount must be greater than 0'),
];

// Update bid validation
export const updateBidAmountValidation = [
  param('bidId')
    .isInt({ min: 1 })
    .withMessage('Invalid bid ID'),

  body('amount')
    .notEmpty()
    .withMessage('Amount is required')
    .isFloat({ min: 0.01 })
    .withMessage('Amount must be greater than 0'),
];

// Bid ID param validation
export const bidIdParamValidation = [
  param('bidId')
    .isInt({ min: 1 })
    .withMessage('Invalid bid ID'),
];

// List my bids query validation
export const listMyBidsValidation = [
  query('page')
    .optional()
    .isInt({ min: 1 })
    .withMessage('Page must be a positive integer'),

  query('limit')
    .optional()
    .isInt({ min: 1, max: 50 })
    .withMessage('Limit must be between 1 and 50'),

  query('bidId')
    .optional()
    .isInt({ min: 1 })
    .withMessage('Bid ID must be a positive integer'),

  query('status')
    .optional()
    .isIn(['active', 'closed'])
    .withMessage('Status must be active or closed'),

  query('sortBy')
    .optional()
    .isIn(['createdAt', 'updatedAt', 'amount'])
    .withMessage('Invalid sort field'),

  query('sortOrder')
    .optional()
    .isIn(['ASC', 'DESC', 'asc', 'desc'])
    .withMessage('Sort order must be ASC or DESC'),
];
