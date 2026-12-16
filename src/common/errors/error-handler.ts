import type { NextFunction, Request, Response } from 'express';
import { ZodError } from 'zod';
import { AppError, NotFoundError, type ErrorDetail } from './app-error';

interface ErrorResponseBody {
  timestamp: string;
  status: number;
  error: string;
  message: string;
  path: string;
  details: ErrorDetail[];
}

export function notFoundHandler(
  req: Request,
  _res: Response,
  next: NextFunction,
): void {
  next(new NotFoundError(`Route ${req.method} ${req.originalUrl} not found`));
}

export function errorHandler(
  err: unknown,
  req: Request,
  res: Response,
  _next: NextFunction,
): void {
  let status = 500;
  let error = 'INTERNAL_SERVER_ERROR';
  let message = 'An unexpected error occurred';
  let details: ErrorDetail[] = [];

  if (err instanceof AppError) {
    status = err.statusCode;
    error = err.code;
    message = err.message;
    details = err.details;
  } else if (err instanceof ZodError) {
    status = 400;
    error = 'VALIDATION_ERROR';
    message = 'Invalid request payload';
    details = err.issues.map((issue) => ({
      field: issue.path.join('.'),
      message: issue.message,
    }));
  } else if (err instanceof SyntaxError && 'body' in err) {
    status = 400;
    error = 'INVALID_JSON';
    message = 'Malformed JSON in request body';
  } else {
    console.error('[Unhandled Error]', err);
  }

  const body: ErrorResponseBody = {
    timestamp: new Date().toISOString(),
    status,
    error,
    message,
    path: req.originalUrl,
    details,
  };

  res.status(status).json(body);
}
