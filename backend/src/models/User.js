const { dbAll, dbGet, dbRun } = require('../config/database');

class User {
  static async findAll() {
    const result = await dbAll('SELECT * FROM usuarios ORDER BY nome');
    return result;
  }

  static async findById(id) {
    const result = await dbGet('SELECT * FROM usuarios WHERE id = ?', [id]);
    return result;
  }

  static async findByEmail(email) {
    const result = await dbGet('SELECT * FROM usuarios WHERE email = ?', [email]);
    return result;
  }

  static async create(data) {
    const { nome, email, senha, cargo } = data;
    const result = await dbRun(
      'INSERT INTO usuarios (nome, email, senha, cargo) VALUES (?, ?, ?, ?)',
      [nome, email, senha, cargo || 'funcionario']
    );
    return result;
  }

  static async update(id, data) {
    const { nome, email, senha, cargo } = data;
    const result = await dbRun(
      'UPDATE usuarios SET nome = ?, email = ?, senha = ?, cargo = ? WHERE id = ?',
      [nome, email, senha, cargo, id]
    );
    return result;
  }

  static async delete(id) {
    const result = await dbRun('DELETE FROM usuarios WHERE id = ?', [id]);
    return result;
  }
}

module.exports = User;
