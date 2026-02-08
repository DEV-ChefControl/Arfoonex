const Produto = require('../models/Produto');
const { validateEmail, formatarMoeda } = require('../utils/validators');

class ProdutoController {
  async getAll(req, res) {
    try {
      const produtos = await Produto.findAll();
      res.json(produtos);
    } catch (error) {
      console.error('Erro ao buscar produtos:', error);
      res.status(500).json({ error: 'Erro ao buscar produtos' });
    }
  }

  async getById(req, res) {
    try {
      const { id } = req.params;
      const produto = await Produto.findById(id);

      if (!produto) {
        return res.status(404).json({ error: 'Produto não encontrado' });
      }

      res.json(produto);
    } catch (error) {
      console.error('Erro ao buscar produto:', error);
      res.status(500).json({ error: 'Erro ao buscar produto' });
    }
  }

  async create(req, res) {
    try {
      const { nome, descricao, preco, custo, quantidade, unidade, categoria, codigo } = req.body;

      // Validação básica
      if (!nome || !preco) {
        return res.status(400).json({ error: 'Nome e preço são obrigatórios' });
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

      res.status(201).json({
        message: 'Produto criado com sucesso',
        produto
      });
    } catch (error) {
      console.error('Erro ao criar produto:', error);
      res.status(500).json({ error: 'Erro ao criar produto' });
    }
  }

  async update(req, res) {
    try {
      const { id } = req.params;
      const { nome, descricao, preco, custo, quantidade, unidade, categoria, codigo } = req.body;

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
        return res.status(404).json({ error: 'Produto não encontrado' });
      }

      res.json({
        message: 'Produto atualizado com sucesso',
        produto
      });
    } catch (error) {
      console.error('Erro ao atualizar produto:', error);
      res.status(500).json({ error: 'Erro ao atualizar produto' });
    }
  }

  async delete(req, res) {
    try {
      const { id } = req.params;

      const produto = await Produto.delete(id);

      if (!produto) {
        return res.status(404).json({ error: 'Produto não encontrado' });
      }

      res.json({ message: 'Produto deletado com sucesso' });
    } catch (error) {
      console.error('Erro ao deletar produto:', error);
      res.status(500).json({ error: 'Erro ao deletar produto' });
    }
  }

  async search(req, res) {
    try {
      const { termo } = req.query;

      if (!termo) {
        return res.status(400).json({ error: 'Termo de busca é obrigatório' });
      }

      const produtos = await Produto.search(termo);

      res.json({
        termo,
        resultados: produtos.length,
        produtos
      });
    } catch (error) {
      console.error('Erro ao buscar produtos:', error);
      res.status(500).json({ error: 'Erro ao buscar produtos' });
    }
  }
}

module.exports = new ProdutoController();
