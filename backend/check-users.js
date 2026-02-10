const Database = require('better-sqlite3');
const path = require('path');

const dbPath = path.join(__dirname, 'data', 'master', 'system.db');
const db = new Database(dbPath);

console.log('=== VERIFICANDO USUÁRIOS NO BANCO DE DADOS ===\n');

// Listar todos os usuários
const users = db.prepare('SELECT id, name, email, company_id, active, created_at FROM users ORDER BY created_at DESC').all();

console.log(`Total de usuários: ${users.length}\n`);

if (users.length === 0) {
  console.log('NENHUM USUÁRIO ENCONTRADO!');
} else {
  console.log('USUÁRIOS CADASTRADOS:');
  console.log('='.repeat(100));
  users.forEach((user, index) => {
    console.log(`\n[${index + 1}] ID: ${user.id}`);
    console.log(`    Nome: ${user.name}`);
    console.log(`    Email: "${user.email}"`);
    console.log(`    Company ID: ${user.company_id || 'NULO'}`);
    console.log(`    Active: ${user.active ? 'SIM' : 'NÃO'}`);
    console.log(`    Criado em: ${user.created_at}`);
  });
}

// Verificar emails específicos
console.log('\n\n=== VERIFICANDO EMAILS ESPECÍFICOS ===\n');

const testEmails = ['teste2@gmail.com', 'teste@gmail.com', 'teste2@gmail.com '];

testEmails.forEach(email => {
  console.log(`\nBuscando por email: "${email}"`);
  const stmt = db.prepare('SELECT id, name, email, company_id FROM users WHERE email = ?');
  const user = stmt.get(email);
  
  if (user) {
    console.log(`  ✓ ENCONTRADO:`);
    console.log(`    ID: ${user.id}`);
    console.log(`    Nome: ${user.name}`);
    console.log(`    Email: "${user.email}"`);
    console.log(`    Company ID: ${user.company_id || 'NULO'}`);
  } else {
    console.log(`  ✗ NÃO ENCONTRADO`);
  }
});

// Verificar emails com espaços ou case diferente
console.log('\n\n=== VERIFICANDO EMAILS COM VARIAÇÕES ===\n');

const variations = [
  'teste2@gmail.com',
  'teste2@gmail.com ',
  ' teste2@gmail.com',
  '  teste2@gmail.com  ',
  'TESTE2@GMAIL.COM',
  'Teste2@Gmail.com'
];

variations.forEach(email => {
  console.log(`\nBuscando por email: "${email}"`);
  const stmt = db.prepare('SELECT id, name, email FROM users WHERE email = ?');
  const user = stmt.get(email);
  
  if (user) {
    console.log(`  ✓ ENCONTRADO (com espaços ou case diferente):`);
    console.log(`    ID: ${user.id}`);
    console.log(`    Nome: ${user.name}`);
    console.log(`    Email: "${user.email}"`);
  } else {
    console.log(`  ✗ NÃO ENCONTRADO`);
  }
});

db.close();

console.log('\n\n=== FIM DA VERIFICAÇÃO ===');
