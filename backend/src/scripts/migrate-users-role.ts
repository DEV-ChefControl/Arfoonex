import Database from 'better-sqlite3';
import path from 'path';

const dbDir = path.join(__dirname, '../../data');
const masterDbPath = path.join(dbDir, 'master', 'system.db');

console.log('=== Migrando tabela users para incluir role=user ===\n');

const db = new Database(masterDbPath);

try {
    console.log('1. Criando nova tabela users_new com CHECK constraint atualizado...');
    db.exec(`
        CREATE TABLE users_new (
            id TEXT PRIMARY KEY,
            company_id TEXT,
            name TEXT NOT NULL,
            email TEXT NOT NULL,
            password_hash TEXT NOT NULL,
            role TEXT NOT NULL CHECK(role IN ('admin', 'manager', 'employee', 'user')),
            active INTEGER DEFAULT 1,
            created_at TEXT NOT NULL,
            updated_at TEXT NOT NULL,
            FOREIGN KEY (company_id) REFERENCES companies(id)
        );
    `);

    console.log('✓ Tabela users_new criada\n');

    console.log('2. Migrando dados de users para users_new...');
    db.exec(`
        INSERT INTO users_new (id, company_id, name, email, password_hash, role, active, created_at, updated_at)
        SELECT id, company_id, name, email, password_hash, role, active, created_at, updated_at
        FROM users;
    `);

    console.log('✓ Dados migrados\n');

    console.log('3. Atualizando todos os registros para role=user...');
    db.exec(`
        UPDATE users_new SET role = 'user';
    `);

    console.log('✓ Registros atualizados para role=user\n');

    console.log('4. Recriando índices...');
    db.exec(`
        CREATE UNIQUE INDEX IF NOT EXISTS idx_users_email_new ON users_new(email);
        CREATE INDEX IF NOT EXISTS idx_users_company_id_new ON users_new(company_id);
    `);

    console.log('✓ Índices criados\n');

    console.log('5. Renomeando tabelas...');
    db.exec(`
        DROP TABLE users;
        ALTER TABLE users_new RENAME TO users;
        DROP INDEX IF EXISTS idx_users_email_new;
        DROP INDEX IF EXISTS idx_users_company_id_new;
    `);

    console.log('✓ Tabelas renomeadas\n');

    console.log('6. Recriando índices finais...');
    db.exec(`
        CREATE UNIQUE INDEX IF NOT EXISTS idx_users_email ON users(email);
        CREATE INDEX IF NOT EXISTS idx_users_company_id ON users(company_id);
    `);

    console.log('✓ Índices recriados\n');

    console.log('=== Migração concluída com sucesso! ===');
    console.log('Agora todos os usuários têm role=user e o CHECK constraint inclui user.');

} catch (error) {
    console.error('Erro durante migração:', error);
    process.exit(1);
} finally {
    db.close();
}
