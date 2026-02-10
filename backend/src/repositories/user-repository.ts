import { BaseRepository } from './base-repository';
import { User } from '../types';
import { connectionManager } from '../database/connection-manager';
import { logger } from '../utils/logger';

export class UserRepository extends BaseRepository {
  async create(user: Omit<User, 'id' | 'created_at' | 'updated_at'>): Promise<User> {
    const db = await connectionManager.getMasterConnection();
    const id = this.generateId();
    const now = this.formatDate();

    logger.info(`Preparing to insert user: ${id}, ${user.name}, ${user.email}, company_id=${user.company_id}`);

    const stmt = db.prepare(`
      INSERT INTO users (id, company_id, name, email, password_hash, role, active, created_at, updated_at)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);

    logger.info('Executing INSERT statement for user...');
    stmt.run(
      id,
      user.company_id,
      user.name,
      user.email,
      user.password_hash,
      user.role,
      user.active ? 1 : 0,
      now,
      now
    );

    logger.info('User inserted successfully');

    return {
      id,
      ...user,
      created_at: this.parseDate(now),
      updated_at: this.parseDate(now),
    };
  }

  async findById(id: string): Promise<User | null> {
    const db = await connectionManager.getMasterConnection();
    const stmt = db.prepare('SELECT * FROM users WHERE id = ?');
    const row = stmt.get(id) as any;
    
    if (!row) return null;

    return this.mapRowToUser(row);
  }

  async findByEmail(companyId: string, email: string): Promise<User | null> {
    const db = await connectionManager.getMasterConnection();
    let row: any;
    
    // Se companyId não foi fornecido ou é vazio, buscar por email independente da empresa
    if (!companyId || companyId === '') {
      const stmt = db.prepare('SELECT * FROM users WHERE email = ? LIMIT 1');
      row = stmt.get(email) as any;
    } else {
      // Buscar usuários de uma empresa específica
      const stmt = db.prepare('SELECT * FROM users WHERE company_id = ? AND email = ?');
      row = stmt.get(companyId, email) as any;
      
      // Se não encontrou com company_id específico, tentar buscar sem empresa
      if (!row) {
        const stmt2 = db.prepare('SELECT * FROM users WHERE company_id IS NULL AND email = ?');
        row = stmt2.get(email) as any;
      }
    }
    
    if (!row) return null;

    return this.mapRowToUser(row);
  }

  async findByCompanyId(companyId: string): Promise<User[]> {
    const db = await connectionManager.getMasterConnection();
    const stmt = db.prepare('SELECT * FROM users WHERE company_id = ? ORDER BY created_at DESC');
    const rows = stmt.all(companyId) as any[];
    
    return rows.map(row => this.mapRowToUser(row));
  }

  async findAll(): Promise<User[]> {
    const db = await connectionManager.getMasterConnection();
    const stmt = db.prepare('SELECT * FROM users ORDER BY created_at DESC');
    const rows = stmt.all() as any[];
    
    return rows.map(row => this.mapRowToUser(row));
  }

  async update(id: string, updates: Partial<Omit<User, 'id' | 'created_at' | 'updated_at'>>): Promise<User | null> {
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
      UPDATE users SET ${fields.join(', ')} WHERE id = ?
    `);
    stmt.run(...values);

    return await this.findById(id);
  }

  async updateCompany(userId: string, companyId: string): Promise<User | null> {
    return this.update(userId, { company_id: companyId });
  }

  async delete(id: string): Promise<boolean> {
    const db = await connectionManager.getMasterConnection();
    const stmt = db.prepare('DELETE FROM users WHERE id = ?');
    const result = stmt.run(id);
    return result.changes > 0;
  }

  private mapRowToUser(row: any): User {
    return {
      id: row.id,
      company_id: row.company_id,
      name: row.name,
      email: row.email,
      password_hash: row.password_hash,
      role: row.role,
      active: row.active === 1,
      created_at: this.parseDate(row.created_at),
      updated_at: this.parseDate(row.updated_at),
    };
  }
}
