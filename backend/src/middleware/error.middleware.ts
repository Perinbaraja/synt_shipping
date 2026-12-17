import { NextFunction, Request, Response } from 'express';
import { env } from '../config/env';
import { ApiErrorResponse } from '../types/auth.types';
import { AppError, NotFoundError } from '../utils/errors';

export function notFoundHandler(
  req: Request,
  _res: Response,
  next: NextFunction
): void {
  next(
    new NotFoundError(
      `Route not found: ${req.method} ${req.originalUrl}`,
      'ROUTE_NOT_FOUND'
    )
  );
}

export function errorHandler(
  err: unknown,
  _req: Request,
  res: Response,
  _next: NextFunction
): void {
  if (err instanceof AppError) {
    const response: ApiErrorResponse = {
      success: false,
      message: err.message,
      code: err.code,
      ...(err.errors ? { errors: err.errors } : {}),
    };
    res.status(err.statusCode).json(response);
    return;
  }

  if (env.NODE_ENV !== 'production') {
    console.error('Unhandled server error:', err);
  } else {
    console.error('Unhandled server error occurred');
  }

  const response: ApiErrorResponse = {
    success: false,
    message: 'An unexpected internal server error occurred.',
    code: 'INTERNAL_SERVER_ERROR',
  };

  res.status(500).json(response);
}
