import { BaseRepository } from './base-repository';
import { Company } from '../types';
import { connectionManager } from '../database/connection-manager';
import { logger } from '../utils/logger';

export class CompanyRepository extends BaseRepository {
  async create(company: Omit<Company, 'id' | 'created_at' | 'updated_at'>): Promise<Company> {
    const db = await connectionManager.getMasterConnection();
    const id = this.generateId();
    const now = this.formatDate();

    logger.info(`Preparing to insert company: ${id}, ${company.name}, ${company.email}`);

    const stmt = db.prepare(`
      INSERT INTO companies (id, name, email, cnpj, category, database_path, active, created_at, updated_at)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);

    logger.info('Executing INSERT statement...');
    stmt.run(
      id,
      company.name,
      company.email,
      company.cnpj || null,
      company.category || null,
      (company as any).database_path || null,
      company.active ? 1 : 0,
      now,
      now
    );

    logger.info('Company inserted successfully');

    return {
      id,
      ...company,
      created_at: this.parseDate(now),
      updated_at: this.parseDate(now),
    };
  }

  async findById(id: string): Promise<Company | null> {
    const db = await connectionManager.getMasterConnection();
    const stmt = db.prepare('SELECT * FROM companies WHERE id = ?');
    const row = stmt.get(id) as any;
    
    if (!row) return null;

    return this.mapRowToCompany(row);
  }

  async findByEmail(email: string): Promise<Company | null> {
    const db = await connectionManager.getMasterConnection();
    const stmt = db.prepare('SELECT * FROM companies WHERE email = ?');
    const row = stmt.get(email) as any;
    
    if (!row) return null;

    return this.mapRowToCompany(row);
  }

  async findAll(): Promise<Company[]> {
    const db = await connectionManager.getMasterConnection();
    const stmt = db.prepare('SELECT * FROM companies ORDER BY created_at DESC');
    const rows = stmt.all() as any[];
    
    return rows.map(row => this.mapRowToCompany(row));
  }

  async update(id: string, updates: Partial<Omit<Company, 'id' | 'created_at' | 'updated_at'>>): Promise<Company | null> {
    const db = await connectionManager.getMasterConnection();
    const now = this.formatDate();

    const fields: string[] = [];
    const values: any[] = [];

    Object.entries(updates).forEach(([key, value]) => {
      if (value !== undefined) {
        fields.push(`${key} = ?`);
        values.push(key === 'active' ? (value ? 1 : 0) : value);
      }
    });

    if (fields.length === 0) return await this.findById(id);

    fields.push('updated_at = ?');
    values.push(now);
    values.push(id);

    const stmt = db.prepare(`
      UPDATE companies SET ${fields.join(', ')} WHERE id = ?
    `);
    stmt.run(...values);

    return await this.findById(id);
  }

  async delete(id: string): Promise<boolean> {
    const db = await connectionManager.getMasterConnection();
    const stmt = db.prepare('DELETE FROM companies WHERE id = ?');
    const result = stmt.run(id);
    return result.changes > 0;
  }

  private mapRowToCompany(row: any): Company {
    return {
      id: row.id,
      name: row.name,
      cnpj: row.cnpj,
      email: row.email,
      phone: row.phone,
      address: row.address,
      category: row.category,
      business_type: row.business_type,
      database_path: row.database_path,
      active: row.active === 1,
      created_at: this.parseDate(row.created_at),
      updated_at: this.parseDate(row.updated_at),
    };
  }
}
