import { connectionManager } from '../database/connection-manager';

export async function resetMasterUsers(): Promise<void> {
    try {
        const db = await connectionManager.getMasterConnection();
        
        // Verificar usuários existentes
        const usersBefore = db.prepare('SELECT id, name, email, company_id FROM users').all();
        console.log(`Usuários antes do reset: ${usersBefore.length}`);
        console.log('Usuários:', JSON.stringify(usersBefore, null, 2));
        
        // Deletar todos os usuários
        const result = db.prepare('DELETE FROM users').run();
        console.log(`Usuários deletados: ${result.changes}`);
        
        // Verificar usuários após reset
        const usersAfter = db.prepare('SELECT COUNT(*) as count FROM users').get() as { count: number };
        console.log(`Usuários após reset: ${usersAfter.count}`);
        
        console.log('Reset de usuários concluído com sucesso!');
    } catch (error) {
        console.error('Erro ao resetar usuários:', error);
        throw error;
    }
}
