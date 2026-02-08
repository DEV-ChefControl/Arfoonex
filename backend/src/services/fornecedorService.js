const Fornecedor = require('../models/Fornecedor');

class FornecedorService {
  async getAllFornecedores() {
    return await Fornecedor.findAll();
  }

  async getFornecedorById(id) {
    const fornecedor = await Fornecedor.findById(id);
    if (!fornecedor) {
      throw new Error('Fornecedor não encontrado');
    }
    return fornecedor;
  }

  async createFornecedor(data) {
    const { nome, cnpj, telefone, email, endereco, cidade, uf, cep, tipo, contato, observacoes } = data;

    if (!nome || !telefone) {
      throw new Error('Nome e telefone são obrigatórios');
    }

    const fornecedor = await Fornecedor.create({
      nome,
      cnpj,
      telefone,
      email,
      endereco,
      cidade,
      uf,
      cep,
      tipo: tipo || 'produto',
      contato,
      observacoes
    });

    return fornecedor;
  }

  async updateFornecedor(id, data) {
    const { nome, cnpj, telefone, email, endereco, cidade, uf, cep, tipo, contato, observacoes } = data;

    if (!nome || !telefone) {
      throw new Error('Nome e telefone são obrigatórios');
    }

    const fornecedor = await Fornecedor.update(id, {
      nome,
      cnpj,
      telefone,
      email,
      endereco,
      cidade,
      uf,
      cep,
      tipo: tipo || 'produto',
      contato,
      observacoes
    });

    if (!fornecedor) {
      throw new Error('Fornecedor não encontrado');
    }

    return fornecedor;
  }

  async deleteFornecedor(id) {
    const fornecedor = await Fornecedor.delete(id);
    if (!fornecedor) {
      throw new Error('Fornecedor não encontrado');
    }
    return { message: 'Fornecedor deletado com sucesso' };
  }

  async searchFornecedores(termo) {
    if (!termo) {
      throw new Error('Termo de busca é obrigatório');
    }

    const fornecedores = await Fornecedor.search(termo);
    return {
      termo,
      resultados: fornecedores.length,
      fornecedores
    };
  }

  async getFornecedoresByTipo(tipo) {
    return await Fornecedor.findByTipo(tipo);
  }

  async getEstatisticas() {
    return await Fornecedor.getEstatisticas();
  }
}

module.exports = new FornecedorService();
