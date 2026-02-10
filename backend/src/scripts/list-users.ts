import { connectionManager } from '../database/connection-manager';
import { logger } from '../utils/logger';

export async function listUsers(): Promise<void> {
    try {
        const db = await connectionManager.getMasterConnection();
        
        logger.info('Usuários no banco de dados master:\n');
        
        const users = db.prepare('SELECT id, name, email, company_id, role, active FROM users').all();
        
        if (users.length === 0) {
            logger.info('Nenhum usuário encontrado.');
            return;
        }
        
        users.forEach((user: any) => {
            logger.info(`ID: ${user.id}`);
            logger.info(`Nome: ${user.name}`);
            logger.info(`Email: ${user.email}`);
            logger.info(`Company ID: ${user.company_id || 'NULL (sem empresa)'}`);
            logger.info(`Role: ${user.role}`);
            logger.info(`Active: ${user.active === 1 ? 'Sim' : 'Não'}`);
            logger.info('---');
        });
        
        logger.info(`\nTotal: ${users.length} usuários`);
        
    } catch (error) {
        logger.error('Erro ao listar usuários:', error);
        throw error;
    }
}

if (require.main === module) {
    listUsers();
}
