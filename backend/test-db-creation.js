const Database = require('better-sqlite3');
const { v4: uuidv4 } = require('uuid');
const fs = require('fs');
const path = require('path');

console.log('=== Testando criação de banco de dados da empresa ===\n');

const userId = 'test-user-123';
const randomId = uuidv4().substring(0, 8);
const databasePath = `data/companies/${userId}_${randomId}`;

console.log('1. Caminho do banco de dados:', databasePath);

// Criar diretório se não existir
const dir = path.dirname(databasePath);
if (!fs.existsSync(dir)) {
  fs.mkdirSync(dir, { recursive: true });
  console.log('2. Diretório criado:', dir);
}

// Criar banco de dados
const db = new Database(databasePath);
console.log('3. Banco de dados criado');

// Criar tabelas básicas
db.exec(`
  CREATE TABLE IF NOT EXISTS products (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    active INTEGER DEFAULT 1
  );
`);

console.log('4. Tabela products criada');

// Verificar tabelas
const tables = db.prepare("SELECT name FROM sqlite_master WHERE type='table'").all();
console.log('5. Tabelas criadas:', tables.map(t => t.name));

// Verificar arquivo
const exists = fs.existsSync(databasePath);
console.log('6. Arquivo existe:', exists);

// Listar arquivos
const files = fs.readdirSync('data/companies');
console.log('7. Arquivos em data/companies:', files);

db.close();
console.log('\n=== Teste concluído! ===');
