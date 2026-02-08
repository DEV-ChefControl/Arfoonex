const { dbAll, dbGet, dbRun } = require('../config/database');

class Produto {
  static async findAll() {
    const result = await dbAll('SELECT * FROM produtos ORDER BY nome');
    return result;
  }

  static async findById(id) {
    const result = await dbGet('SELECT * FROM produtos WHERE id = ?', [id]);
    return result;
  }

  static async findByCategoria(categoria) {
    const result = await dbAll('SELECT * FROM produtos WHERE categoria = ? ORDER BY nome', [categoria]);
    return result;
  }

  static async create(data) {
    const { nome, descricao, preco, custo, quantidade, unidade, categoria, codigo } = data;
    const result = await dbRun(
      'INSERT INTO produtos (nome, descricao, preco, custo, quantidade, unidade, categoria, codigo) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
      [nome, descricao, preco, custo, quantidade, unidade, categoria, codigo]
    );
    return result;
  }

  static async update(id, data) {
    const { nome, descricao, preco, custo, quantidade, unidade, categoria, codigo } = data;
    const result = await dbRun(
      'UPDATE produtos SET nome = ?, descricao = ?, preco = ?, custo = ?, quantidade = ?, unidade = ?, categoria = ?, codigo = ? WHERE id = ?',
      [nome, descricao, preco, custo, quantidade, unidade, categoria, codigo, id]
    );
    return result;
  }

  static async delete(id) {
    const result = await dbRun('DELETE FROM produtos WHERE id = ?', [id]);
    return result;
  }

  static async search(termo) {
    const result = await dbAll(
      'SELECT * FROM produtos WHERE nome LIKE ? OR codigo LIKE ? ORDER BY nome',
      [`%${termo}%`, `%${termo}%`]
    );
    return result;
  }
}

module.exports = Produto;
