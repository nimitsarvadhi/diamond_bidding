import { Request, Response, NextFunction } from 'express';
import { ValidationError, UniqueConstraintError, ForeignKeyConstraintError } from 'sequelize';
import config from '../config';
import logger from '../utils/logger';

export class AppError extends Error {
  statusCode: number;
  isOperational: boolean;

  constructor(message: string, statusCode: number) {
    super(message);
    this.statusCode = statusCode;
    this.isOperational = true;

    Error.captureStackTrace(this, this.constructor);
  }
}

function getSequelizeErrorMessage(err: ValidationError | UniqueConstraintError | ForeignKeyConstraintError): string {
  if (err instanceof UniqueConstraintError) {
    const firstError = err.errors?.[0] as { path?: string } | undefined;
    const field = firstError?.path ?? 'field';
    return `${field} already exists`;
  }
  if (err instanceof ForeignKeyConstraintError) {
    return 'Referenced resource does not exist';
  }
  if (err instanceof ValidationError) {
    const msg = err.errors?.[0]?.message;
    return msg || 'Validation failed';
  }
  return 'Database error';
}

function getStatusCode(err: Error): number {
  if (err instanceof AppError) return err.statusCode;
  if (err instanceof UniqueConstraintError) return 409;
  if (err instanceof ForeignKeyConstraintError) return 400;
  if (err instanceof ValidationError) return 400;
  return 500;
}

export const notFoundHandler = (req: Request, res: Response, next: NextFunction): void => {
  next(new AppError(`Route ${req.originalUrl} not found`, 404));
};

export const errorHandler = (
  err: AppError | Error,
  req: Request,
  res: Response,
  _next: NextFunction
): void => {
  let statusCode = getStatusCode(err);
  let message = 'Internal Server Error';

  if (err instanceof AppError) {
    message = err.message;
  } else if (err instanceof UniqueConstraintError || err instanceof ForeignKeyConstraintError || err instanceof ValidationError) {
    message = getSequelizeErrorMessage(err);
  } else if (err instanceof Error) {
    message = config.nodeEnv === 'production' ? 'Something went wrong' : err.message;
  }

  const stack = config.nodeEnv === 'development' ? err.stack : undefined;

  logger.error(`[${statusCode}] ${message}`, {
    path: req.path,
    method: req.method,
    stack: err.stack,
  });

  res.status(statusCode).json({
    success: false,
    message,
    ...(stack && { stack }),
  });
};
