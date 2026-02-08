const sqlite3 = require('sqlite3').verbose();
const fs = require('fs');
const path = require('path');

const dbPath = path.join(__dirname, '../database.sqlite');
const sqlPath = path.join(__dirname, '../scripts/init_db.sql');

console.log('Inicializando banco de dados SQLite...');

// Ler o arquivo SQL
const sql = fs.readFileSync(sqlPath, 'utf8');

// Conectar ao banco e executar o SQL
const db = new sqlite3.Database(dbPath, (err) => {
  if (err) {
    console.error('Erro ao conectar ao banco de dados:', err);
    process.exit(1);
  }
  console.log('Conectado ao banco de dados');

  // Executar o SQL
  db.exec(sql, (err) => {
    if (err) {
      console.error('Erro ao criar tabelas:', err);
      db.close();
      process.exit(1);
    }

    console.log('Banco de dados inicializado com sucesso!');
    db.close();
  });
});
