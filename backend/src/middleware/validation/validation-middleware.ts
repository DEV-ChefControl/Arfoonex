import { Request, Response, NextFunction } from 'express';
import { AnyZodObject, ZodError } from 'zod';
import { logger } from '../../utils/logger';

export const validate = (schema: AnyZodObject) => {
  return (req: Request, res: Response, next: NextFunction): void => {
    try {
      schema.parse({
        body: req.body,
        query: req.query,
        params: req.params,
      });
      next();
    } catch (error) {
      if (error instanceof ZodError) {
        logger.error('Validation error:', error.errors);
        res.status(400).json({
          error: 'Erro de validação',
          details: error.errors,
        });
        return;
      }
      res.status(400).json({ error: 'Erro de validação' });
    }
  };
};

// Sanitização de entrada para prevenir XSS e injeção SQL
export const sanitizeInput = (req: Request, res: Response, next: NextFunction): void => {
  if (req.body) {
    Object.keys(req.body).forEach(key => {
      if (typeof req.body[key] === 'string') {
        // Remove scripts e tags perigosas, mas mantém HTML básico seguro
        req.body[key] = req.body[key]
          .replace(/<script\b[^>]*>([\s\S]*?)<\/script>/gim, '')
          .replace(/<iframe\b[^>]*>([\s\S]*?)<\/iframe>/gim, '')
          .replace(/<embed\b[^>]*>/gim, '')
          .replace(/<object\b[^>]*>([\s\S]*?)<\/object>/gim, '')
          .replace(/javascript:/gim, '')
          .replace(/on\w+\s*=\s*["'].*?["']/gim, '')
          .trim();
      }
    });
  }
  next();
};

// Validação de email
export const isValidEmail = (email: string): boolean => {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
};

// Validação de senha forte
export const isStrongPassword = (password: string): boolean => {
  return password.length >= 8 &&
    /[A-Z]/.test(password) &&
    /[a-z]/.test(password) &&
    /[0-9]/.test(password) &&
    /[^A-Za-z0-9]/.test(password);
};
