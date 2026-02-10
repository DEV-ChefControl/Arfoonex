import { Request, Response } from 'express';
import { AuthService } from '../services/auth-service';

export class AuthController {
  private authService: AuthService;

  constructor() {
    this.authService = new AuthService();
  }

  register = async (req: Request, res: Response): Promise<void> => {
    try {
      const { name, email, password, companyName } = req.body;

      if (!name || name.length < 3) {
        res.status(400).json({ error: 'Nome deve ter pelo menos 3 caracteres' });
        return;
      }

      if (!email) {
        res.status(400).json({ error: 'Email inválido' });
        return;
      }

      if (!password || password.length < 8) {
        res.status(400).json({ error: 'Senha deve ter pelo menos 8 caracteres' });
        return;
      }

      if (companyName && companyName.length < 2) {
        res.status(400).json({ error: 'Nome da empresa deve ter pelo menos 2 caracteres' });
        return;
      }

      const result = await this.authService.registerUser({ name, email, password, companyName });
      res.status(201).json(result);
    } catch (error) {
      res.status(400).json({ error: (error as Error).message });
    }
  };

  login = async (req: Request, res: Response): Promise<void> => {
    try {
      const { email, password } = req.body;

      if (!email) {
        res.status(400).json({ error: 'Email inválido' });
        return;
      }

      if (!password || password.length < 1) {
        res.status(400).json({ error: 'Senha é obrigatória' });
        return;
      }

      const result = await this.authService.login(email, password);
      res.json(result);
    } catch (error) {
      res.status(401).json({ error: (error as Error).message });
    }
  };
}
