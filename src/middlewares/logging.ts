import { logger } from '@/utils/logger';
import { NextFunction, Request, Response } from 'express';

export const loggerMiddleware = (req: Request, _res: Response, next: NextFunction) => {
  logger.info({ msg: 'incoming_request', method: req.method, url: req.url });
  next();
};
