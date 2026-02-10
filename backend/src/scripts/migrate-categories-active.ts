import { connectionManager } from '../database/connection-manager';

export async function migrateCategoriesActive(): Promise<void> {
    try {
        const db = await connectionManager.getMasterConnection();
        
        // Atualizar todas as categorias para active=0
        db.prepare('UPDATE company_categories SET active = 0').run();
        
        // Ativar apenas Padaria
        db.prepare("UPDATE company_categories SET active = 1 WHERE name = 'Padaria'").run();
        
        // Verificar resultado
        const activeCategories = db.prepare('SELECT name FROM company_categories WHERE active = 1').all() as { name: string }[];
        console.log('Categorias ativas:', activeCategories.map(c => c.name));
        
        const totalCategories = db.prepare('SELECT COUNT(*) as count FROM company_categories').get() as { count: number };
        const activeCount = db.prepare('SELECT COUNT(*) as count FROM company_categories WHERE active = 1').get() as { count: number };
        
        console.log(`Total de categorias: ${totalCategories.count}`);
        console.log(`Categorias ativas: ${activeCount.count}`);
        
        console.log('Migração de categorias concluída com sucesso!');
    } catch (error) {
        console.error('Erro ao migrar categorias:', error);
        throw error;
    }
}
