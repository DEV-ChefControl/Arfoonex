import { connectionManager } from '../database/connection-manager';
import { logger } from '../utils/logger';

export async function migrateCompaniesTable(): Promise<void> {
    try {
        const db = await connectionManager.getMasterConnection();
        
        logger.info('Verificando estrutura da tabela companies...');
        
        const tableExists = db.prepare(`
            SELECT name FROM sqlite_master 
            WHERE type='table' AND name='companies'
        `).get();

        if (!tableExists) {
            logger.info('Tabela companies não existe. Criando nova tabela...');
            db.exec(`
                CREATE TABLE companies (
                    id TEXT PRIMARY KEY,
                    name TEXT NOT NULL,
                    email TEXT NOT NULL,
                    cnpj TEXT,
                    category TEXT NOT NULL,
                    database_path TEXT,
                    active INTEGER DEFAULT 1,
                    created_at TEXT NOT NULL,
                    updated_at TEXT NOT NULL
                );

                CREATE INDEX IF NOT EXISTS idx_companies_cnpj ON companies(cnpj);
                CREATE INDEX IF NOT EXISTS idx_companies_email ON companies(email);
            `);
            logger.info('Tabela companies criada com sucesso!');
            return;
        }

        // Verificar se a coluna database_path existe
        const tableInfo = db.prepare("PRAGMA table_info(companies)").all() as any[];
        const hasDatabasePath = tableInfo.some((col: any) => col.name === 'database_path');
        
        if (!hasDatabasePath) {
            logger.info('Adicionando coluna database_path na tabela companies...');
            db.prepare('ALTER TABLE companies ADD COLUMN database_path TEXT').run();
            logger.info('Coluna database_path adicionada com sucesso!');
        } else {
            logger.info('Estrutura da tabela companies está correta');
        }

        logger.info('Verificação da tabela companies concluída!');
    } catch (error) {
        logger.error('Erro ao verificar tabela companies:', error);
        // Não lançar erro, permitir que o servidor continue
    }
}
