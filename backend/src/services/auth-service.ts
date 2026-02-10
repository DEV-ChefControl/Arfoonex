import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { UserRepository } from '../repositories/user-repository';
import { User } from '../types';
import { config } from '../config/env';
import { logger } from '../utils/logger';

export class AuthService {
  private userRepository: UserRepository;

  constructor() {
    this.userRepository = new UserRepository();
  }

  async registerUser(userData: { name: string; email: string; password: string; companyName?: string }): Promise<{ user: any; token: string }> {
    logger.info(`Registering user: ${userData.name}, email: ${userData.email}`);
    
    const existingUser = await this.userRepository.findByEmail('', userData.email);
    if (existingUser) {
      logger.error(`Email already exists: ${userData.email}`);
      throw new Error('Email já cadastrado');
    }

    const passwordHash = await bcrypt.hash(userData.password, 10);

    logger.info('Creating user without company association');
    const user = await this.userRepository.create({
      company_id: null, // Usuário registrado sem empresa associada
      name: userData.name,
      email: userData.email,
      password_hash: passwordHash,
      role: 'user',
      active: true,
    });
    logger.info('User created successfully without company');

    const token = this.generateToken(user);

    logger.info(`User registered: ${user.id} - ${user.email}`);

    return { user: this.sanitizeUser(user), token };
  }

  async login(email: string, password: string, companyId?: string): Promise<{ user: any; token: string }> {
    logger.info(`Login attempt: email=${email}, companyId=${companyId || 'not provided'}`);
    
    let user: User | null = null;

    if (companyId) {
      logger.info(`Looking for user in company ${companyId}`);
      user = await this.userRepository.findByEmail(companyId, email);
    } else {
      logger.info(`Looking for user by email: ${email}`);
      user = await this.userRepository.findByEmail('', email);
    }

    if (!user) {
      logger.error(`User not found for email: ${email}`);
      throw new Error('Credenciais inválidas');
    }

    logger.info(`User found: ${user.id} - ${user.email}, active: ${user.active}`);

    if (!user.active) {
      logger.error(`User is not active: ${user.id}`);
      throw new Error('Usuário desativado');
    }

    logger.info('Verifying password...');
    const isValidPassword = await bcrypt.compare(password, user.password_hash);
    if (!isValidPassword) {
      logger.error(`Invalid password for user: ${user.id}`);
      throw new Error('Credenciais inválidas');
    }

    logger.info('Password verified successfully');

    const token = this.generateToken(user);

    logger.info(`User logged in: ${user.id} - ${user.email}`);

    return { user: this.sanitizeUser(user), token };
  }

  async validateToken(token: string): Promise<{ userId: string; companyId: string; role: string } | null> {
    try {
      const decoded = jwt.verify(token, config.jwt.secret) as any;
      return {
        userId: decoded.userId,
        companyId: decoded.companyId,
        role: decoded.role,
      };
    } catch (error) {
      return null;
    }
  }

  private generateToken(user: User): string {
    return jwt.sign(
      {
        userId: user.id,
        companyId: user.company_id,
        role: user.role,
      },
      config.jwt.secret as string,
      { expiresIn: config.jwt.expiresIn as string }
    );
  }

  private sanitizeUser(user: User): any {
    const { password_hash, ...sanitized } = user;
    return sanitized;
  }
}
