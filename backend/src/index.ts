import express, { Express } from 'express';
import cors from 'cors';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';
import Database from 'better-sqlite3';
import { config } from './config/env';
import { logger } from './utils/logger';
import { errorHandler, notFoundHandler } from './middleware';
import { requestLogger } from './middleware';
import routes from './routes';
import { connectionManager } from './database/connection-manager';
import { initializeDatabase } from './database/schema';
import { initializeCompanyCategories } from './scripts/initialize-categories';
import { migrateCompaniesTable } from './scripts/migrate-companies-table';

class App {
  private app: Express;

  constructor() {
    this.app = express();
    this.initializeDatabase();
    this.migrateCompaniesTable();
    this.initializeCompanyCategories();
    this.configureMiddleware();
    this.configureRoutes();
    this.configureErrorHandling();
  }

  private initializeDatabase(): void {
    try {
      const masterDbPath = connectionManager.getMasterDatabasePath();
      const masterDb = new Database(masterDbPath);
      
      // Verificar e criar tabelas se necessário
      const tables = masterDb.prepare("SELECT name FROM sqlite_master WHERE type='table'").all() as any[];
      const tableNames = tables.map(t => t.name);
      
      logger.info(`Existing tables in master database: ${tableNames.join(', ')}`);
      
      const requiredTables = ['companies', 'users'];
      const missingTables = requiredTables.filter(t => !tableNames.includes(t));
      
      if (missingTables.length > 0) {
        logger.info(`Creating missing tables: ${missingTables.join(', ')}`);
        initializeDatabase(masterDb);
        logger.info('Master database tables created successfully');
      } else {
        logger.info('Master database tables already exist');
      }
      
      logger.info('Master database initialized successfully');
    } catch (error) {
      logger.error('Failed to initialize master database:', error);
      throw error;
    }
  }

  private initializeCompanyCategories(): void {
    try {
      initializeCompanyCategories();
    } catch (error) {
      logger.error('Failed to initialize company categories:', error);
      // Não lançar erro, permitir que o servidor continue mesmo se falhar
    }
  }

  private migrateCompaniesTable(): void {
    try {
      migrateCompaniesTable();
    } catch (error) {
      logger.error('Failed to migrate companies table:', error);
      // Não lançar erro, permitir que o servidor continue mesmo se falhar
    }
  }

  private configureMiddleware(): void {
    this.app.use(helmet({
      contentSecurityPolicy: false,
    }));
    
    this.app.use(cors());
    this.app.use(express.json());
    this.app.use(express.urlencoded({ extended: true }));
    this.app.use(requestLogger);

    const limiter = rateLimit({
      windowMs: config.rateLimit.windowMs,
      max: config.rateLimit.maxRequests,
      message: 'Muitas requisições, tente novamente mais tarde',
    });
    this.app.use('/api/', limiter);
  }

  private configureRoutes(): void {
    // Rotas da API primeiro
    this.app.use('/api', routes);

    // Servir todo o frontend como estático
    this.app.use(express.static('./frontend'));

    // Rota raiz manual para garantir index.html
    this.app.get('/', (_req, res) => {
      res.sendFile('index.html', { root: './frontend/index' });
    });

    // Rotas para servir arquivos CSS e JS do index
    this.app.use('/index', express.static('./frontend/index', {
      setHeaders: (res, path) => {
        if (path.endsWith('.css')) {
          res.setHeader('Content-Type', 'text/css');
        }
      }
    }));
    
    // Redirecionamentos
    this.app.get('/login.html', (_req, res) => res.redirect('/auth/auth.html'));
    this.app.get('/register.html', (_req, res) => res.redirect('/auth/auth.html'));
    this.app.get('/auth.html', (_req, res) => res.redirect('/auth/auth.html'));
    this.app.get('/dashboard.html', (_req, res) => res.redirect('/dashboard/dashboard.html'));
  }

  private configureErrorHandling(): void {
    this.app.use(notFoundHandler);
    this.app.use(errorHandler);
  }

  public start(): void {
    this.app.listen(config.port, config.host, () => {
      logger.info(`Server running on http://${config.host}:${config.port}`);
      logger.info(`Environment: ${config.nodeEnv}`);
      logger.info(`API available at http://${config.host}:${config.port}/api`);
    });
  }

  public getApp(): Express {
    return this.app;
  }
}

const app = new App();
app.start();

export default app;
