const Database = require('better-sqlite3');
const { v4: uuidv4 } = require('uuid');
const fs = require('fs');
const path = require('path');

console.log('=== Testando criação de empresa com banco de dados específico ===\n');

// Conectar ao banco master
const masterDb = new Database('data/master/system.db');

// Buscar usuário sem empresa
const user = masterDb.prepare("SELECT id, name, email FROM users WHERE company_id IS NULL LIMIT 1").get();
console.log('Usuário encontrado:', user);

if (!user) {
  console.log('Nenhum usuário sem empresa encontrado');
  process.exit(0);
}

// Gerar ID aleatório para o banco de dados
const randomId = uuidv4().substring(0, 8);
const databasePath = `data/companies/${user.id}_${randomId}`;

console.log('\n1. Gerando caminho do banco de dados:', databasePath);

// Criar diretório se não existir
const dir = path.dirname(databasePath);
if (!fs.existsSync(dir)) {
  fs.mkdirSync(dir, { recursive: true });
  console.log('2. Diretório criado:', dir);
}

// Criar banco de dados da empresa
const companyDb = new Database(databasePath);
console.log('3. Banco de dados criado');

// Criar tabelas básicas (simulando schema da padaria)
companyDb.exec(`
  CREATE TABLE IF NOT EXISTS products (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    active INTEGER DEFAULT 1
  );
`);

console.log('4. Tabela products criada');

// Criar empresa no banco master
const companyId = uuidv4();
const now = new Date().toISOString();

masterDb.prepare(`
  INSERT INTO companies (id, name, email, category, database_path, active, created_at, updated_at)
  VALUES (?, ?, ?, ?, ?, ?, ?, ?)
`).run(
  companyId,
  'Padaria Teste',
  user.email,
  'Padaria',
  databasePath,
  1,
  now,
  now
);

console.log('5. Empresa criada no banco master:', companyId);

// Atualizar usuário com company_id
masterDb.prepare('UPDATE users SET company_id = ? WHERE id = ?').run(companyId, user.id);
console.log('6. Usuário atualizado com company_id');

// Verificar se o arquivo existe
const exists = fs.existsSync(databasePath);
console.log('7. Arquivo de banco de dados existe:', exists);

// Listar arquivos no diretório companies
const files = fs.readdirSync('data/companies');
console.log('8. Arquivos em data/companies:', files);

// Verificar empresa criada
const company = masterDb.prepare('SELECT * FROM companies WHERE id = ?').get(companyId);
console.log('9. Empresa criada:', {
  id: company.id,
  name: company.name,
  category: company.category,
  database_path: company.database_path
});

companyDb.close();
masterDb.close();

console.log('\n=== Teste concluído com sucesso! ===');
