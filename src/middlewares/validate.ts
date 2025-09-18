// src/middlewares/validate.ts
import { NextFunction, Request, Response } from 'express';
import { ZodType } from 'zod';

export function validateBody<T>(schema: ZodType<T>) {
  return (req: Request, res: Response, next: NextFunction) => {
    const parseResult = schema.safeParse(req.body);
    if (!parseResult.success) {
      return res.status(400).json({
        message: 'Validation error',
        errors: parseResult.error.format(),
      });
    }
    req.body = parseResult.data;
    return next();
  };
}
