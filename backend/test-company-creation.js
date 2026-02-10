const Database = require('better-sqlite3');
const { v4: uuidv4 } = require('uuid');
const { initializePadariaDatabase } = require('./src/database/modules/padaria');
const fs = require('fs');
const path = require('path');

// Simular criação de empresa
console.log('=== Testando criação de empresa com novo mecanismo ===\n');

const userId = 'test-user-123';
const randomId = uuidv4().substring(0, 8);
const databasePath = `data/companies/${userId}_${randomId}`;

console.log('1. Gerando caminho do banco de dados:', databasePath);

// Criar diretório se não existir
const dir = path.dirname(databasePath);
if (!fs.existsSync(dir)) {
  fs.mkdirSync(dir, { recursive: true });
  console.log('2. Diretório criado:', dir);
}

// Criar banco de dados da empresa
const db = new Database(databasePath);
console.log('3. Banco de dados criado:', databasePath);

// Inicializar schema da padaria no banco da empresa
initializePadariaDatabase(db);
console.log('4. Schema da padaria inicializado');

// Verificar tabelas criadas
const tables = db.prepare("SELECT name FROM sqlite_master WHERE type='table'").all();
console.log('5. Tabelas criadas:', tables.map(t => t.name));

// Verificar se o arquivo existe
const exists = fs.existsSync(databasePath);
console.log('6. Arquivo de banco de dados existe:', exists);

// Listar arquivos no diretório companies
const files = fs.readdirSync('data/companies');
console.log('7. Arquivos em data/companies:', files);

db.close();
console.log('\n=== Teste concluído com sucesso! ===');
