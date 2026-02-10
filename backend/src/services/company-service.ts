import { CompanyRepository } from '../repositories/company-repository';
import { UserRepository } from '../repositories/user-repository';
import { Company } from '../types';
import { logger } from '../utils/logger';
import Database from 'better-sqlite3';
import { v4 as uuidv4 } from 'uuid';
import { initializePadariaDatabase } from '../database/modules/padaria';
import * as fs from 'fs';
import * as path from 'path';

export class CompanyService {
  private companyRepository: CompanyRepository;
  private userRepository: UserRepository;

  constructor() {
    this.companyRepository = new CompanyRepository();
    this.userRepository = new UserRepository();
  }

  async createCompanyForUser(
    userId: string,
    companyData: {
      name: string;
      cnpj?: string;
      email: string;
      phone?: string;
      address?: string;
      category?: string;
      business_type?: string;
    }
  ): Promise<Company> {
    logger.info(`Creating company for user: ${userId}`);

    // Gerar ID aleatório para o banco de dados
    const randomId = uuidv4().substring(0, 8);
    const databasePath = `data/companies/${userId}_${randomId}`;

    // Criar diretório se não existir
    const dir = path.dirname(databasePath);
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
      logger.info(`Directory created: ${dir}`);
    }

    // Criar banco de dados da empresa
    const db = new Database(databasePath);
    logger.info(`Database created: ${databasePath}`);

    // Inicializar schema da padaria no banco da empresa
    initializePadariaDatabase(db);
    logger.info(`Padaria schema initialized for company`);

    // Criar empresa com database_path
    const company = await this.companyRepository.create({
      name: companyData.name,
      cnpj: companyData.cnpj,
      email: companyData.email,
      phone: companyData.phone,
      address: companyData.address,
      category: companyData.category,
      business_type: companyData.business_type,
      database_path: databasePath,
      active: true,
    });

    logger.info(`Company created: ${company.id}`);

    // Atualizar usuário com company_id
    await this.userRepository.updateCompany(userId, company.id);
    logger.info(`User ${userId} associated with company ${company.id}`);

    return company;
  }

  async getCompanyById(id: string): Promise<Company | null> {
    return await this.companyRepository.findById(id);
  }
}
