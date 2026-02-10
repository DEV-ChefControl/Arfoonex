import { BaseRepository } from './base-repository';
import { connectionManager } from '../database/connection-manager';

export class CustomerRepository extends BaseRepository {
  create(customer: Omit<Customer, 'id' | 'created_at' | 'updated_at'>): Customer {
    const db = this.getDb(customer.company_id);
    const id = this.generateId();
    const now = this.formatDate();

    const stmt = db.prepare(`
      INSERT INTO customers (id, company_id, name, email, phone, cpf_cnpj, address, active, created_at, updated_at)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);

    stmt.run(
      id,
      customer.company_id,
      customer.name,
      customer.email || null,
      customer.phone || null,
      customer.cpf_cnpj || null,
      customer.address || null,
      customer.active ? 1 : 0,
      now,
      now
    );

    return {
      id,
      ...customer,
      created_at: this.parseDate(now),
      updated_at: this.parseDate(now),
    };
  }

  findById(companyId: string, id: string): Customer | null {
    const db = this.getDb(companyId);
    const stmt = db.prepare('SELECT * FROM customers WHERE id = ? AND company_id = ?');
    const row = stmt.get(id, companyId) as any;
    
    if (!row) return null;

    return this.mapRowToCustomer(row);
  }

  findByCpfCnpj(companyId: string, cpfCnpj: string): Customer | null {
    const db = this.getDb(companyId);
    const stmt = db.prepare('SELECT * FROM customers WHERE cpf_cnpj = ? AND company_id = ?');
    const row = stmt.get(cpfCnpj, companyId) as any;
    
    if (!row) return null;

    return this.mapRowToCustomer(row);
  }

  findAll(companyId: string, filters?: { active?: boolean; search?: string }): Customer[] {
    const db = this.getDb(companyId);
    let query = 'SELECT * FROM customers WHERE company_id = ?';
    const params: any[] = [companyId];

    if (filters?.active !== undefined) {
      query += ' AND active = ?';
      params.push(filters.active ? 1 : 0);
    }

    if (filters?.search) {
      query += ' AND (name LIKE ? OR email LIKE ? OR phone LIKE ? OR cpf_cnpj LIKE ?)';
      const searchTerm = `%${filters.search}%`;
      params.push(searchTerm, searchTerm, searchTerm, searchTerm);
    }

    query += ' ORDER BY created_at DESC';

    const stmt = db.prepare(query);
    const rows = stmt.all(...params) as any[];
    
    return rows.map(row => this.mapRowToCustomer(row));
  }

  async update(companyId: string, id: string, updates: Partial<Omit<Customer, 'company_id' | 'id' | 'created_at' | 'updated_at'>>): Promise<Customer | null> {
    const db = await connectionManager.getConnection(companyId);
    const now = this.formatDate();

    const fields: string[] = [];
    const values: any[] = [];

    Object.entries(updates).forEach(([key, value]) => {
      if (value !== undefined) {
        fields.push(`${key} = ?`);
        values.push(key === 'active' ? (value ? 1 : 0) : value);
      }
    });

    if (fields.length === 0) return await this.findById(companyId, id);

    fields.push('updated_at = ?');
    values.push(now);
    values.push(id);

    const stmt = db.prepare(`
      UPDATE customers SET ${fields.join(', ')} WHERE id = ?
    `);
    stmt.run(...values);

    return await this.findById(companyId, id);
  }

  delete(companyId: string, id: string): boolean {
    const db = this.getDb(companyId);
    const stmt = db.prepare('DELETE FROM customers WHERE id = ? AND company_id = ?');
    const result = stmt.run(id, companyId);
    return result.changes > 0;
  }

  private mapRowToCustomer(row: any): Customer {
    return {
      id: row.id,
      company_id: row.company_id,
      name: row.name,
      email: row.email,
      phone: row.phone,
      cpf_cnpj: row.cpf_cnpj,
      address: row.address,
      active: row.active === 1,
      created_at: this.parseDate(row.created_at),
      updated_at: this.parseDate(row.updated_at),
    };
  }
}
