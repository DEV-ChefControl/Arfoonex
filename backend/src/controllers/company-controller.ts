import { Response } from 'express';
import { CompanyService } from '../services/company-service';
import { AuthRequest } from '../types';

export class CompanyController {
  private companyService: CompanyService;

  constructor() {
    this.companyService = new CompanyService();
  }

  create = async (req: AuthRequest, res: Response): Promise<void> => {
    try {
      if (!req.userId) {
        res.status(401).json({ error: 'Não autorizado' });
        return;
      }
      
      const { name, cnpj, email, phone, address, category, business_type } = req.body;
      
      if (!name || name.trim().length < 2) {
        res.status(400).json({ error: 'Nome da empresa deve ter pelo menos 2 caracteres' });
        return;
      }
      
      if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        res.status(400).json({ error: 'Email inválido' });
        return;
      }

      const company = await this.companyService.createCompanyForUser(
        req.userId,
        { name, cnpj, email, phone, address, category, business_type }
      );
      
      res.status(201).json(company);
    } catch (error) {
      res.status(400).json({ error: (error as Error).message });
    }
  };

  getById = async (req: AuthRequest, res: Response): Promise<void> => {
    try {
      const { id } = req.params;
      const company = await this.companyService.getCompanyById(id);
      
      if (!company) {
        res.status(404).json({ error: 'Empresa não encontrada' });
        return;
      }
      
      res.json(company);
    } catch (error) {
      res.status(500).json({ error: (error as Error).message });
    }
  };
}
