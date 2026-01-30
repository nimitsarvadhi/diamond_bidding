import { Request, Response, NextFunction } from 'express';
import { validationResult, ValidationError } from 'express-validator';
import ApiResponse from '../utils/apiResponse';

// Format validation errors
const formatErrors = (errors: ValidationError[]): Record<string, string> => {
  const formattedErrors: Record<string, string> = {};
  errors.forEach((error) => {
    if (error.type === 'field') {
      const path = (error as { path?: string }).path;
      if (path) formattedErrors[path] = error.msg;
    }
  });
  return formattedErrors;
};

// Validation middleware
export const validate = (req: Request, res: Response, next: NextFunction): void => {
  const errors = validationResult(req);

  if (!errors.isEmpty()) {
    const formattedErrors = formatErrors(errors.array());
    ApiResponse.badRequest(res, 'Validation failed', formattedErrors);
    return;
  }

  next();
};

export default validate;
