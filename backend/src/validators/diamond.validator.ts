import { body, param, query } from 'express-validator';

// Create diamond validation
export const createDiamondValidation = [
  body('name')
    .trim()
    .notEmpty()
    .withMessage('Name is required')
    .isLength({ min: 2, max: 200 })
    .withMessage('Name must be between 2 and 200 characters'),

  body('basePrice')
    .notEmpty()
    .withMessage('Base price is required')
    .isFloat({ min: 0 })
    .withMessage('Base price must be a positive number'),

  body('description')
    .optional()
    .trim()
    .isLength({ max: 5000 })
    .withMessage('Description must be less than 5000 characters'),

  body('carat')
    .optional()
    .isFloat({ min: 0 })
    .withMessage('Carat must be a positive number'),

  body('color')
    .optional()
    .trim()
    .isLength({ max: 50 })
    .withMessage('Color must be less than 50 characters'),

  body('clarity')
    .optional()
    .trim()
    .isLength({ max: 50 })
    .withMessage('Clarity must be less than 50 characters'),

  body('cut')
    .optional()
    .trim()
    .isLength({ max: 50 })
    .withMessage('Cut must be less than 50 characters'),

  body('imageUrl')
    .optional()
    .trim()
    .isURL()
    .withMessage('Image URL must be a valid URL')
    .isLength({ max: 500 })
    .withMessage('Image URL must be less than 500 characters'),

  body('isActive')
    .optional()
    .isBoolean()
    .withMessage('isActive must be a boolean'),
];

// Update diamond validation
export const updateDiamondValidation = [
  param('id')
    .isInt({ min: 1 })
    .withMessage('Invalid diamond ID'),

  body('name')
    .optional()
    .trim()
    .isLength({ min: 2, max: 200 })
    .withMessage('Name must be between 2 and 200 characters'),

  body('basePrice')
    .optional()
    .isFloat({ min: 0 })
    .withMessage('Base price must be a positive number'),

  body('description')
    .optional()
    .trim()
    .isLength({ max: 5000 })
    .withMessage('Description must be less than 5000 characters'),

  body('carat')
    .optional()
    .isFloat({ min: 0 })
    .withMessage('Carat must be a positive number'),

  body('color')
    .optional()
    .trim()
    .isLength({ max: 50 })
    .withMessage('Color must be less than 50 characters'),

  body('clarity')
    .optional()
    .trim()
    .isLength({ max: 50 })
    .withMessage('Clarity must be less than 50 characters'),

  body('cut')
    .optional()
    .trim()
    .isLength({ max: 50 })
    .withMessage('Cut must be less than 50 characters'),

  body('imageUrl')
    .optional()
    .trim()
    .isURL()
    .withMessage('Image URL must be a valid URL')
    .isLength({ max: 500 })
    .withMessage('Image URL must be less than 500 characters'),

  body('isActive')
    .optional()
    .isBoolean()
    .withMessage('isActive must be a boolean'),
];

// Diamond ID param validation
export const diamondIdValidation = [
  param('id')
    .isInt({ min: 1 })
    .withMessage('Invalid diamond ID'),
];

// List diamonds query validation
export const listDiamondsValidation = [
  query('page')
    .optional()
    .isInt({ min: 1 })
    .withMessage('Page must be a positive integer'),

  query('limit')
    .optional()
    .isInt({ min: 1, max: 100 })
    .withMessage('Limit must be between 1 and 100'),

  query('isActive')
    .optional()
    .isIn(['true', 'false'])
    .withMessage('isActive must be true or false'),

  query('search')
    .optional()
    .trim()
    .isLength({ max: 100 })
    .withMessage('Search term must be less than 100 characters'),

  query('sortBy')
    .optional()
    .isIn(['id', 'name', 'basePrice', 'createdAt'])
    .withMessage('Invalid sort field'),

  query('sortOrder')
    .optional()
    .isIn(['ASC', 'DESC', 'asc', 'desc'])
    .withMessage('Sort order must be ASC or DESC'),
];
