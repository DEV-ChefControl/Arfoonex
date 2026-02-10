import { Request, Response, NextFunction } from 'express';
import { AuthService } from '../../services/auth-service';
import { logger } from '../../utils/logger';

let authServiceInstance: AuthService | null = null;

function getAuthService(): AuthService {
  if (!authServiceInstance) {
    authServiceInstance = new AuthService();
  }
  return authServiceInstance;
}

export const authenticate = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      res.status(401).json({ error: 'Token não fornecido' });
      return;
    }

    const token = authHeader.substring(7);
    const decoded = await getAuthService().validateToken(token);

    if (!decoded) {
      res.status(401).json({ error: 'Token inválido' });
      return;
    }

    (req as any).companyId = decoded.companyId;
    (req as any).userId = decoded.userId;
    (req as any).userRole = decoded.role;

    next();
  } catch (error) {
    logger.error('Authentication error:', error);
    res.status(401).json({ error: 'Erro de autenticação' });
  }
};

export const authorize = (roles: string[]) => {
  return (req: Request, res: Response, next: NextFunction): void => {
    const userRole = (req as any).userRole;

    if (!userRole || !roles.includes(userRole)) {
      res.status(403).json({ error: 'Permissão insuficiente' });
      return;
    }

    next();
  };
};
