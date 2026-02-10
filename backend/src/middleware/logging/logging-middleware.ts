import { Request, Response, NextFunction } from 'express';
import { logger } from '../../utils/logger';

export const requestLogger = (req: Request, res: Response, next: NextFunction): void => {
  const start = Date.now();
  let logged = false;

  res.on('finish', () => {
    if (!logged) {
      logged = true;
      const duration = Date.now() - start;
      logger.info(`${req.method} ${req.path} ${res.statusCode} - ${duration}ms - ${req.ip}`);
    }
  });

  next();
};
