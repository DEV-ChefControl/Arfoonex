import Database from 'better-sqlite3';
import path from 'path';
import fs from 'fs';
import { config } from '../config/env';
import { logger } from '../utils/logger';

interface ConnectionCache {
  [key: string]: Database.Database;
}

// Retry configuration for database operations
const MAX_RETRIES = 5;
const INITIAL_RETRY_DELAY = 100; // ms
const MAX_RETRY_DELAY = 2000; // ms

async function retryWithBackoff<T>(
  operation: () => T,
  operationName: string = 'database operation'
): Promise<T> {
  let lastError: any;
  
  for (let attempt = 1; attempt <= MAX_RETRIES; attempt++) {
    try {
      return operation();
    } catch (error: any) {
      lastError = error;
      
      if (error.code === 'SQLITE_BUSY' || error.code === 'SQLITE_LOCKED') {
        if (attempt < MAX_RETRIES) {
          const delay = Math.min(
            INITIAL_RETRY_DELAY * Math.pow(2, attempt - 1),
            MAX_RETRY_DELAY
          );
          
          logger.warn(
            `Database busy on ${operationName} (attempt ${attempt}/${MAX_RETRIES}), retrying in ${delay}ms...`
          );
          
          await new Promise(resolve => setTimeout(resolve, delay));
          continue;
        }
      }
      
      throw error;
    }
  }
  
  throw lastError;
}

class ConnectionManager {
  private connections: ConnectionCache = {};
  private readonly dbDir: string;
  private readonly masterDbPath: string;

  constructor() {
    this.dbDir = config.database.dir;
    this.masterDbPath = path.join(this.dbDir, 'master', 'system.db');
    this.ensureDataDirectory();
  }

  private ensureDataDirectory(): void {
    if (!fs.existsSync(this.dbDir)) {
      fs.mkdirSync(this.dbDir, { recursive: true });
      logger.info(`Created database directory: ${this.dbDir}`);
    }

    const masterDir = path.join(this.dbDir, 'master');
    if (!fs.existsSync(masterDir)) {
      fs.mkdirSync(masterDir, { recursive: true });
      logger.info(`Created master database directory: ${masterDir}`);
    }
  }

  getMasterDatabasePath(): string {
    return this.masterDbPath;
  }

  private configureDatabase(db: Database.Database): void {
    // Use WAL mode for better concurrency
    db.pragma('journal_mode = WAL');
    db.pragma('foreign_keys = ON');
    db.pragma('synchronous = NORMAL');
    db.pragma('busy_timeout = 10000'); // Wait up to 10 seconds for locked database
    db.pragma('cache_size = -64000'); // 64MB cache
    db.pragma('temp_store = MEMORY');
  }

  async getMasterConnection(): Promise<Database.Database> {
    // Se já existe uma conexão, retorná-la imediatamente
    if (this.connections['master']) {
      return this.connections['master'];
    }

    // Criar nova conexão com retry logic
    logger.info(`Creating master database connection: ${this.masterDbPath}`);
    
    const db = await retryWithBackoff(
      () => {
        return new Database(this.masterDbPath, {
          verbose: config.nodeEnv === 'development' ? (msg) => logger.debug(msg) : undefined,
        });
      },
      'create master connection'
    );
    
    this.configureDatabase(db);
    this.connections['master'] = db;
    
    return db;
  }

  async getConnection(companyId: string): Promise<Database.Database> {
    // Se já existe uma conexão, retorná-la imediatamente
    if (this.connections[companyId]) {
      return this.connections[companyId];
    }

    // Criar nova conexão com retry logic
    const companyDbPath = path.join(this.dbDir, companyId, 'company.db');
    
    if (!fs.existsSync(companyDbPath)) {
      throw new Error(`Database for company ${companyId} does not exist at ${companyDbPath}`);
    }

    logger.info(`Creating company database connection: ${companyDbPath}`);
    
    const db = await retryWithBackoff(
      () => {
        return new Database(companyDbPath, {
          verbose: config.nodeEnv === 'development' ? (msg) => logger.debug(msg) : undefined,
        });
      },
      `create company connection ${companyId}`
    );
    
    this.configureDatabase(db);
    this.connections[companyId] = db;
    
    return db;
  }

  closeConnection(companyId: string): void {
    if (this.connections[companyId]) {
      this.connections[companyId].close();
      delete this.connections[companyId];
      logger.info(`Closed connection for ${companyId}`);
    }
  }

  closeAllConnections(): void {
    Object.keys(this.connections).forEach((companyId) => {
      this.closeConnection(companyId);
    });
    logger.info('Closed all database connections');
  }

  databaseExists(companyId: string): boolean {
    const companyDbPath = path.join(this.dbDir, companyId, 'company.db');
    return fs.existsSync(companyDbPath);
  }
}

export const connectionManager = new ConnectionManager();
