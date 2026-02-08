const Venda = require('../models/Venda');

class VendaService {
  async getAllVendas() {
    return await Venda.findAll();
  }

  async getVendaById(id) {
    const venda = await Venda.findById(id);
    if (!venda) {
      throw new Error('Venda não encontrada');
    }
    const itens = await Venda.getItens(id);
    return { ...venda, itens };
  }

  async createVenda(data) {
    const { usuario_id, total, tipo_pagamento, valor_pago, troco, itens } = data;

    if (!total || !itens || itens.length === 0) {
      throw new Error('Total e itens são obrigatórios');
    }

    if (total <= 0) {
      throw new Error('Total deve ser maior que zero');
    }

    const venda = await Venda.create({
      usuario_id,
      total,
      tipo_pagamento: tipo_pagamento || 'dinheiro',
      valor_pago,
      troco,
      itens
    });

    return venda;
  }

  async getVendasHoje() {
    return await Venda.getVendasHoje();
  }

  async getTotalVendasHoje() {
    const total = await Venda.getTotalVendasHoje();
    return { total };
  }

  async getVendasByUsuario(usuarioId) {
    return await Venda.findByUsuario(usuarioId);
  }

  async getVendasByPeriodo(dataInicio, dataFim) {
    return await Venda.findByData(dataInicio, dataFim);
  }
}

module.exports = new VendaService();
