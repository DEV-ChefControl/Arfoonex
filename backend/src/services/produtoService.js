const Produto = require('../models/Produto');

class ProdutoService {
  async getAllProdutos() {
    return await Produto.findAll();
  }

  async getProdutoById(id) {
    const produto = await Produto.findById(id);
    if (!produto) {
      throw new Error('Produto não encontrado');
    }
    return produto;
  }

  async createProduto(data) {
    const { nome, descricao, preco, custo, quantidade, unidade, categoria, codigo } = data;

    // Validação
    if (!nome || !preco) {
      throw new Error('Nome e preço são obrigatórios');
    }

    if (preco < 0) {
      throw new Error('Preço não pode ser negativo');
    }

    if (quantidade < 0) {
      throw new Error('Quantidade não pode ser negativa');
    }

    const produto = await Produto.create({
      nome,
      descricao,
      preco: parseFloat(preco),
      custo: parseFloat(custo) || 0,
      quantidade: parseInt(quantidade) || 0,
      unidade: unidade || 'un',
      categoria: categoria || 'geral',
      codigo: codigo || null
    });

    return produto;
  }

  async updateProduto(id, data) {
    const { nome, descricao, preco, custo, quantidade, unidade, categoria, codigo } = data;

    if (preco < 0) {
      throw new Error('Preço não pode ser negativo');
    }

    if (quantidade < 0) {
      throw new Error('Quantidade não pode ser negativa');
    }

    const produto = await Produto.update(id, {
      nome,
      descricao,
      preco: parseFloat(preco),
      custo: parseFloat(custo) || 0,
      quantidade: parseInt(quantidade) || 0,
      unidade: unidade || 'un',
      categoria: categoria || 'geral',
      codigo: codigo || null
    });

    if (!produto) {
      throw new Error('Produto não encontrado');
    }

    return produto;
  }

  async deleteProduto(id) {
    const produto = await Produto.delete(id);
    if (!produto) {
      throw new Error('Produto não encontrado');
    }
    return { message: 'Produto deletado com sucesso' };
  }

  async searchProdutos(termo) {
    if (!termo) {
      throw new Error('Termo de busca é obrigatório');
    }

    const produtos = await Produto.search(termo);
    return {
      termo,
      resultados: produtos.length,
      produtos
    };
  }

  async getProdutosByCategoria(categoria) {
    return await Produto.findByCategoria(categoria);
  }
}

module.exports = new ProdutoService();
