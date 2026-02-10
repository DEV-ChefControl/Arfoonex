import { connectionManager } from '../database/connection-manager';

export async function migrateCompaniesDatabasePath(): Promise<void> {
    try {
        const db = await connectionManager.getMasterConnection();
        
        // Verificar se a coluna database_path já existe
        const tableInfo = db.prepare("PRAGMA table_info(companies)").all() as any[];
        const hasDatabasePath = tableInfo.some((col: any) => col.name === 'database_path');
        
        if (!hasDatabasePath) {
            console.log('Adicionando coluna database_path na tabela companies...');
            db.prepare('ALTER TABLE companies ADD COLUMN database_path TEXT').run();
            console.log('Coluna database_path adicionada com sucesso!');
        } else {
            console.log('Coluna database_path já existe na tabela companies');
        }
        
        console.log('Migração de database_path concluída com sucesso!');
    } catch (error) {
        console.error('Erro ao migrar database_path:', error);
        throw error;
    }
}
