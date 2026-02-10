import { migrateCategoriesActive } from './src/scripts/migrate-categories-active';
import { migrateCompaniesDatabasePath } from './src/scripts/migrate-companies-database-path';

console.log('=== Executando migrações manuais ===\n');

try {
  console.log('1. Migrando categorias (ativando apenas Padaria)...');
  migrateCategoriesActive();
  console.log('✓ Categorias migradas com sucesso\n');

  console.log('2. Migrando tabela companies (adicionando database_path)...');
  migrateCompaniesDatabasePath();
  console.log('✓ Tabela companies migrada com sucesso\n');

  console.log('=== Todas as migrações concluídas! ===');
} catch (error) {
  console.error('Erro durante migrações:', error);
  process.exit(1);
}
