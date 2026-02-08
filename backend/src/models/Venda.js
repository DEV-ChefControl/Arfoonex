const { dbAll, dbGet, dbRun, db } = require('../config/database');

class Venda {
  static async findAll() {
    const result = await dbAll(`
      SELECT v.*, u.nome as usuario_nome 
      FROM vendas v 
      LEFT JOIN usuarios u ON v.usuario_id = u.id 
      ORDER BY v.created_at DESC
    `);
    return result;
  }

  static async findById(id) {
    const result = await dbGet('SELECT * FROM vendas WHERE id = ?', [id]);
    return result;
  }

  static async findByUsuario(usuarioId) {
    const result = await dbAll(
      'SELECT * FROM vendas WHERE usuario_id = ? ORDER BY created_at DESC',
      [usuarioId]
    );
    return result;
  }

  static async findByData(dataInicio, dataFim) {
    const result = await dbAll(
      'SELECT * FROM vendas WHERE created_at BETWEEN ? AND ? ORDER BY created_at DESC',
      [dataInicio, dataFim]
    );
    return result;
  }

  static async create(data) {
    const { usuario_id, total, tipo_pagamento, valor_pago, troco, itens } = data;
    
    return new Promise((resolve, reject) => {
      db.serialize(() => {
        db.run('BEGIN TRANSACTION', (err) => {
          if (err) return reject(err);

          db.run(
            'INSERT INTO vendas (usuario_id, total, tipo_pagamento, valor_pago, troco) VALUES (?, ?, ?, ?, ?)',
            [usuario_id, total, tipo_pagamento, valor_pago, troco],
            function(err) {
              if (err) {
                db.run('ROLLBACK');
                return reject(err);
              }

              const vendaId = this.lastID;
              let itemsProcessed = 0;

              itens.forEach((item, index) => {
                db.run(
                  'INSERT INTO itens_venda (venda_id, produto_id, quantidade, preco_unitario, subtotal) VALUES (?, ?, ?, ?, ?)',
                  [vendaId, item.produto_id, item.quantidade, item.preco_unitario, item.subtotal],
                  (err) => {
                    if (err) {
                      db.run('ROLLBACK');
                      return reject(err);
                    }

                    // Atualizar estoque
                    db.run(
                      'UPDATE produtos SET quantidade = quantidade - ? WHERE id = ?',
                      [item.quantidade, item.produto_id],
                      (err) => {
                        if (err) {
                          db.run('ROLLBACK');
                          return reject(err);
                        }

                        itemsProcessed++;
                        if (itemsProcessed === itens.length) {
                          db.run('COMMIT', (err) => {
                            if (err) return reject(err);
                            resolve({ id: vendaId });
                          });
                        }
                      }
                    );
                  }
                );
              });

              if (itens.length === 0) {
                db.run('COMMIT', (err) => {
                  if (err) return reject(err);
                  resolve({ id: vendaId });
                });
              }
            }
          );
        });
      });
    });
  }

  static async getItens(vendaId) {
    const result = await dbAll(`
      SELECT iv.*, p.nome as produto_nome 
      FROM itens_venda iv 
      JOIN produtos p ON iv.produto_id = p.id 
      WHERE iv.venda_id = ?
    `, [vendaId]);
    return result;
  }

  static async getVendasHoje() {
    const hoje = new Date().toISOString().split('T')[0];
    const result = await dbAll(
      'SELECT * FROM vendas WHERE DATE(created_at) = ? ORDER BY created_at DESC',
      [hoje]
    );
    return result;
  }

  static async getTotalVendasHoje() {
    const hoje = new Date().toISOString().split('T')[0];
    const result = await dbGet(
      'SELECT COALESCE(SUM(total), 0) as total FROM vendas WHERE DATE(created_at) = ?',
      [hoje]
    );
    return parseFloat(result.total);
  }
}

module.exports = Venda;
