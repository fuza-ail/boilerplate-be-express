import { AppError } from '@/types/error.types';
import { logger } from '@/utils/logger';
import { NextFunction, Request, Response } from 'express';

export const errorHandler = (err: AppError, _req: Request, res: Response, _next: NextFunction) => {
  console.log('================================');
  console.log(err);
  logger.error({ err });

  const status = err?.statusCode || 500;
  const message = err?.message || 'Internal Server Error';
  res.status(status).json({ error: message });
};
