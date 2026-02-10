import { Request, Response } from 'express';
import { connectionManager } from '../database/connection-manager';

export const getCompanyCategories = async (_req: Request, res: Response): Promise<void> => {
    try {
        const db = await connectionManager.getMasterConnection();
        const categories = db.prepare('SELECT * FROM company_categories WHERE active = 1 ORDER BY name').all();
        res.json(categories);
    } catch (error) {
        console.error('Error fetching company categories:', error);
        res.status(500).json({ error: 'Erro ao buscar categorias de empresas' });
    }
};
