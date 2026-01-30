import { body, param, query } from 'express-validator';
import { BidStatus } from '../types';

const validStatuses = [BidStatus.DRAFT, BidStatus.ACTIVE, BidStatus.CLOSED, BidStatus.CANCELLED];

// Create bid validation
export const createBidValidation = [
  body('diamondId')
    .notEmpty()
    .withMessage('Diamond ID is required')
    .isInt({ min: 1 })
    .withMessage('Diamond ID must be a positive integer'),

  body('baseBidPrice')
    .notEmpty()
    .withMessage('Base bid price is required')
    .isFloat({ min: 0 })
    .withMessage('Base bid price must be a positive number'),

  body('startTime')
    .notEmpty()
    .withMessage('Start time is required')
    .isISO8601()
    .withMessage('Start time must be a valid ISO 8601 date'),

  body('endTime')
    .notEmpty()
    .withMessage('End time is required')
    .isISO8601()
    .withMessage('End time must be a valid ISO 8601 date')
    .custom((value, { req }) => {
      const startTime = new Date(req.body.startTime);
      const endTime = new Date(value);
      if (endTime <= startTime) {
        throw new Error('End time must be after start time');
      }
      return true;
    }),
];

// Update bid validation (only for draft bids)
export const updateBidValidation = [
  param('id')
    .isInt({ min: 1 })
    .withMessage('Invalid bid ID'),

  body('baseBidPrice')
    .optional()
    .isFloat({ min: 0 })
    .withMessage('Base bid price must be a positive number'),

  body('startTime')
    .optional()
    .isISO8601()
    .withMessage('Start time must be a valid ISO 8601 date'),

  body('endTime')
    .optional()
    .isISO8601()
    .withMessage('End time must be a valid ISO 8601 date')
    .custom((value, { req }) => {
      const start = req.body.startTime ? new Date(req.body.startTime) : null;
      const end = value ? new Date(value) : null;
      if (start && end && end <= start) {
        throw new Error('End time must be after start time');
      }
      return true;
    }),
];

// Update bid status validation
export const updateBidStatusValidation = [
  param('id')
    .isInt({ min: 1 })
    .withMessage('Invalid bid ID'),

  body('status')
    .notEmpty()
    .withMessage('Status is required')
    .isIn(validStatuses)
    .withMessage(`Status must be one of: ${validStatuses.join(', ')}`),
];

// Bid ID param validation
export const bidIdValidation = [
  param('id')
    .isInt({ min: 1 })
    .withMessage('Invalid bid ID'),
];

// List bids query validation
export const listBidsValidation = [
  query('page')
    .optional()
    .isInt({ min: 1 })
    .withMessage('Page must be a positive integer'),

  query('limit')
    .optional()
    .isInt({ min: 1, max: 100 })
    .withMessage('Limit must be between 1 and 100'),

  query('diamondId')
    .optional()
    .isInt({ min: 1 })
    .withMessage('Diamond ID must be a positive integer'),

  query('status')
    .optional()
    .isIn(validStatuses)
    .withMessage(`Status must be one of: ${validStatuses.join(', ')}`),

  query('sortBy')
    .optional()
    .isIn(['id', 'baseBidPrice', 'startTime', 'endTime', 'status', 'createdAt'])
    .withMessage('Invalid sort field'),

  query('sortOrder')
    .optional()
    .isIn(['ASC', 'DESC', 'asc', 'desc'])
    .withMessage('Sort order must be ASC or DESC'),
];
