import { NextFunction, Request, Response } from 'express';
import { ZodSchema } from 'zod';
import { BadRequestError } from '../utils/errors';

export function validateBody<T>(schema: ZodSchema<T>) {
  return (req: Request, _res: Response, next: NextFunction): void => {
    const result = schema.safeParse(req.body);
    if (!result.success) {
      const fieldErrors: Record<string, string[]> = {};
      for (const issue of result.error.issues) {
        const key = issue.path.length > 0 ? issue.path.join('.') : 'body';
        const existing = fieldErrors[key] ?? [];
        existing.push(issue.message);
        fieldErrors[key] = existing;
      }

      next(
        new BadRequestError(
          'Validation failed. Please check your input.',
          'VALIDATION_ERROR',
          fieldErrors
        )
      );
      return;
    }

    req.body = result.data;
    next();
  };
}
