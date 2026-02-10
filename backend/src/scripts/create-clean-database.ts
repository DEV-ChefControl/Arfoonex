import Database from 'better-sqlite3';
import path from 'path';
import fs from 'fs';

const dbDir = path.join(__dirname, '../../data');
const masterDbPath = path.join(dbDir, 'master', 'system.db');
const backupDbPath = path.join(dbDir, 'master', 'system.db.backup');

console.log('=== Criando novo banco de dados master ===\n');

// Fazer backup se não existir
if (!fs.existsSync(backupDbPath) && fs.existsSync(masterDbPath)) {
    fs.copyFileSync(masterDbPath, backupDbPath);
    console.log('Backup criado:', backupDbPath);
}

// Renomear banco antigo em vez de deletar
if (fs.existsSync(masterDbPath)) {
    const lockedDbPath = path.join(dbDir, 'master', 'system.db.locked');
    fs.renameSync(masterDbPath, lockedDbPath);
    console.log('Banco antigo renomeado para:', lockedDbPath);
}

// Remover arquivos WAL
const walFiles = [
    path.join(dbDir, 'master', 'system.db-shm'),
    path.join(dbDir, 'master', 'system.db-wal')
];

walFiles.forEach(file => {
    if (fs.existsSync(file)) {
        fs.unlinkSync(file);
        console.log('Arquivo WAL removido:', file);
    }
});

// Criar novo banco
const db = new Database(masterDbPath);
console.log('Novo banco criado:', masterDbPath);

// Configurar banco
db.pragma('journal_mode = DELETE');
db.pragma('foreign_keys = ON');
db.pragma('synchronous = NORMAL');
db.pragma('busy_timeout = 5000');

// Criar tabelas
db.exec(`
    CREATE TABLE IF NOT EXISTS company_categories (
        id TEXT PRIMARY KEY,
        name TEXT NOT NULL UNIQUE,
        active INTEGER DEFAULT 1,
        created_at TEXT NOT NULL,
        updated_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS companies (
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

    CREATE TABLE IF NOT EXISTS users (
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

    CREATE INDEX IF NOT EXISTS idx_companies_cnpj ON companies(cnpj);
    CREATE INDEX IF NOT EXISTS idx_companies_email ON companies(email);
    CREATE INDEX IF NOT EXISTS idx_users_email ON users(email);
    CREATE INDEX IF NOT EXISTS idx_users_company_id ON users(company_id);
`);

console.log('Tabelas criadas com sucesso');

// Fechar conexão
db.close();
console.log('Conexão fechada');

console.log('\n=== Novo banco de dados criado com sucesso! ===');
console.log('Agora você pode iniciar o servidor normalmente.');
