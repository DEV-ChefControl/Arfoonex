const { dbAll, dbGet, dbRun } = require('../config/database');

class Fornecedor {
  static async findAll() {
    const result = await dbAll('SELECT * FROM fornecedores ORDER BY nome');
    return result;
  }

  static async findById(id) {
    const result = await dbGet('SELECT * FROM fornecedores WHERE id = ?', [id]);
    return result;
  }

  static async findByTipo(tipo) {
    const result = await dbAll('SELECT * FROM fornecedores WHERE tipo = ? ORDER BY nome', [tipo]);
    return result;
  }

  static async search(termo) {
    const result = await dbAll(
      'SELECT * FROM fornecedores WHERE nome LIKE ? OR cnpj LIKE ? OR cidade LIKE ? ORDER BY nome',
      [`%${termo}%`, `%${termo}%`, `%${termo}%`]
    );
    return result;
  }

  static async create(data) {
    const { nome, cnpj, telefone, email, endereco, cidade, uf, cep, tipo, contato, observacoes } = data;
    const result = await dbRun(
      'INSERT INTO fornecedores (nome, cnpj, telefone, email, endereco, cidade, uf, cep, tipo, contato, observacoes) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)',
      [nome, cnpj, telefone, email, endereco, cidade, uf, cep, tipo || 'produto', contato, observacoes]
    );
    return result;
  }

  static async update(id, data) {
    const { nome, cnpj, telefone, email, endereco, cidade, uf, cep, tipo, contato, observacoes } = data;
    const result = await dbRun(
      'UPDATE fornecedores SET nome = ?, cnpj = ?, telefone = ?, email = ?, endereco = ?, cidade = ?, uf = ?, cep = ?, tipo = ?, contato = ?, observacoes = ? WHERE id = ?',
      [nome, cnpj, telefone, email, endereco, cidade, uf, cep, tipo, contato, observacoes, id]
    );
    return result;
  }

  static async delete(id) {
    const result = await dbRun('DELETE FROM fornecedores WHERE id = ?', [id]);
    return result;
  }

  static async getEstatisticas() {
    const result = await dbGet(`
      SELECT 
        COUNT(*) as total,
        SUM(CASE WHEN tipo = 'produto' THEN 1 ELSE 0 END) as produtos,
        SUM(CASE WHEN tipo = 'servico' THEN 1 ELSE 0 END) as servicos,
        SUM(CASE WHEN tipo = 'ambos' THEN 1 ELSE 0 END) as ambos
      FROM fornecedores
    `);
    return result;
  }
}

module.exports = Fornecedor;
