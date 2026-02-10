import bcrypt from 'bcryptjs';
import { connectionManager } from '../database/connection-manager';
import { logger } from '../utils/logger';

export async function resetAllPasswords(): Promise<void> {
    try {
        const db = await connectionManager.getMasterConnection();
        const newPassword = 'teste123';
        
        const saltRounds = 10;
        const passwordHash = bcrypt.hashSync(newPassword, saltRounds);
        
        logger.info('Resetando senhas de todos os usuários...');
        logger.info(`Nova senha: ${newPassword}`);
        
        const updateStmt = db.prepare(`
            UPDATE users 
            SET password_hash = ?,
                updated_at = datetime('now')
        `);
        
        const result = updateStmt.run(passwordHash);
        
        logger.info(`✓ ${result.changes} usuários atualizados com sucesso!`);
        logger.info(`Nova senha para todos: ${newPassword}`);
        
        const users = db.prepare('SELECT id, name, email, role FROM users').all();
        logger.info('\nUsuários atualizados:');
        users.forEach((user: any) => {
            logger.info(`  - ${user.name} (${user.email}) - Role: ${user.role}`);
        });
        
    } catch (error) {
        logger.error('Erro ao resetar senhas:', error);
        throw error;
    }
}

if (require.main === module) {
    resetAllPasswords();
}
