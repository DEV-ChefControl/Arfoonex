import { Router } from 'express';
import { AuthController } from '../controllers/auth-controller';
import { sanitizeInput } from '../middleware';
import rateLimit from 'express-rate-limit';

const router = Router();
const authController = new AuthController();

// Rate limiting para autenticação
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutos
  max: 5, // máximo 5 tentativas
  message: 'Muitas tentativas de autenticação. Tente novamente em 15 minutos.',
});

// Sanitização de entrada
router.use(sanitizeInput);

// Rotas de autenticação
router.post('/register', authLimiter, authController.register);
router.post('/login', authLimiter, authController.login);

export default router;
