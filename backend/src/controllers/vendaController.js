const Venda = require('../models/Venda');
const { success, notFound, badRequest, created } = require('../utils/response');

class VendaController {
  async getAll(req, res) {
    try {
      const vendas = await Venda.findAll();
      return success(res, vendas);
    } catch (error) {
      console.error('Erro ao buscar vendas:', error);
      return badRequest(res, 'Erro ao buscar vendas');
    }
  }

  async getById(req, res) {
    try {
      const { id } = req.params;
      const venda = await Venda.findById(id);

      if (!venda) {
        return notFound(res, 'Venda não encontrada');
      }

      const itens = await Venda.getItens(id);
      return success(res, { ...venda, itens });
    } catch (error) {
      console.error('Erro ao buscar venda:', error);
      return badRequest(res, 'Erro ao buscar venda');
    }
  }

  async create(req, res) {
    try {
      const { usuario_id, total, tipo_pagamento, valor_pago, troco, itens } = req.body;

      if (!total || !itens || itens.length === 0) {
        return badRequest(res, 'Total e itens são obrigatórios');
      }

      const venda = await Venda.create({
        usuario_id,
        total,
        tipo_pagamento: tipo_pagamento || 'dinheiro',
        valor_pago,
        troco,
        itens
      });

      return created(res, venda, 'Venda criada com sucesso');
    } catch (error) {
      console.error('Erro ao criar venda:', error);
      return badRequest(res, 'Erro ao criar venda');
    }
  }

  async getVendasHoje(req, res) {
    try {
      const vendas = await Venda.getVendasHoje();
      return success(res, vendas);
    } catch (error) {
      console.error('Erro ao buscar vendas de hoje:', error);
      return badRequest(res, 'Erro ao buscar vendas de hoje');
    }
  }

  async getTotalVendasHoje(req, res) {
    try {
      const total = await Venda.getTotalVendasHoje();
      return success(res, { total });
    } catch (error) {
      console.error('Erro ao buscar total de vendas:', error);
      return badRequest(res, 'Erro ao buscar total de vendas');
    }
  }
}

module.exports = new VendaController();
