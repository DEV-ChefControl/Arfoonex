import { Request, Response, NextFunction } from 'express';
import { logger } from '../../utils/logger';

export const asyncHandler = (fn: (req: Request, res: Response, next: NextFunction) => Promise<void>) => {
  return (req: Request, res: Response, next: NextFunction): void => {
    Promise.resolve(fn(req, res, next)).catch((error) => {
      logger.error('Async handler error:', error);
      res.status(500).json({ error: error.message || 'Erro interno do servidor' });
    });
  };
};
