import { Request } from 'express';

export interface Company {
  id: string;
  name: string;
  cnpj?: string;
  email: string;
  phone?: string;
  address?: string;
  category?: string;
  business_type?: string;
  database_path?: string;
  active: boolean;
  created_at: Date;
  updated_at: Date;
}

export interface User {
  id: string;
  company_id: string | null;
  name: string;
  email: string;
  password_hash: string;
  role: 'admin' | 'manager' | 'employee' | 'user';
  active: boolean;
  created_at: Date;
  updated_at: Date;
}

export interface AuthRequest extends Request {
  companyId?: string;
  userId?: string;
  userRole?: string;
}
