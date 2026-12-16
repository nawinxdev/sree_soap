import type { NextFunction, Request, Response } from 'express';
import type { ZodTypeAny } from 'zod';
import { ValidationError, type ErrorDetail } from '../errors/app-error';

export interface ValidationSchemas {
  body?: ZodTypeAny;
  query?: ZodTypeAny;
  params?: ZodTypeAny;
}

export function validate(schemas: ValidationSchemas) {
  return (req: Request, _res: Response, next: NextFunction): void => {
    const details: ErrorDetail[] = [];
    const validated: NonNullable<Request['validated']> = {};

    if (schemas.params) {
      const result = schemas.params.safeParse(req.params);
      if (!result.success) {
        for (const issue of result.error.issues) {
          details.push({
            field: ['params', ...issue.path].join('.'),
            message: issue.message,
          });
        }
      } else {
        validated.params = result.data;
      }
    }

    if (schemas.query) {
      const result = schemas.query.safeParse(req.query);
      if (!result.success) {
        for (const issue of result.error.issues) {
          details.push({
            field: ['query', ...issue.path].join('.'),
            message: issue.message,
          });
        }
      } else {
        validated.query = result.data;
      }
    }

    if (schemas.body) {
      const result = schemas.body.safeParse(req.body);
      if (!result.success) {
        for (const issue of result.error.issues) {
          details.push({
            field: ['body', ...issue.path].join('.'),
            message: issue.message,
          });
        }
      } else {
        req.body = result.data;
        validated.body = result.data;
      }
    }

    if (details.length > 0) {
      next(new ValidationError('Invalid request data', details));
      return;
    }

    req.validated = validated;
    next();
  };
}
