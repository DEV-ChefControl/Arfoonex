const Fornecedor = require('../models/Fornecedor');
const { success, notFound, badRequest, created } = require('../utils/response');

class FornecedorController {
  async getAll(req, res) {
    try {
      const fornecedores = await Fornecedor.findAll();
      return success(res, fornecedores);
    } catch (error) {
      console.error('Erro ao buscar fornecedores:', error);
      return badRequest(res, 'Erro ao buscar fornecedores');
    }
  }

  async getById(req, res) {
    try {
      const { id } = req.params;
      const fornecedor = await Fornecedor.findById(id);

      if (!fornecedor) {
        return notFound(res, 'Fornecedor não encontrado');
      }

      return success(res, fornecedor);
    } catch (error) {
      console.error('Erro ao buscar fornecedor:', error);
      return badRequest(res, 'Erro ao buscar fornecedor');
    }
  }

  async create(req, res) {
    try {
      const { nome, cnpj, telefone, email, endereco, cidade, uf, cep, tipo, contato, observacoes } = req.body;

      if (!nome || !telefone) {
        return badRequest(res, 'Nome e telefone são obrigatórios');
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

      return created(res, fornecedor, 'Fornecedor criado com sucesso');
    } catch (error) {
      console.error('Erro ao criar fornecedor:', error);
      return badRequest(res, 'Erro ao criar fornecedor');
    }
  }

  async update(req, res) {
    try {
      const { id } = req.params;
      const { nome, cnpj, telefone, email, endereco, cidade, uf, cep, tipo, contato, observacoes } = req.body;

      if (!nome || !telefone) {
        return badRequest(res, 'Nome e telefone são obrigatórios');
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
        return notFound(res, 'Fornecedor não encontrado');
      }

      return success(res, fornecedor, 'Fornecedor atualizado com sucesso');
    } catch (error) {
      console.error('Erro ao atualizar fornecedor:', error);
      return badRequest(res, 'Erro ao atualizar fornecedor');
    }
  }

  async delete(req, res) {
    try {
      const { id } = req.params;

      const fornecedor = await Fornecedor.delete(id);

      if (!fornecedor) {
        return notFound(res, 'Fornecedor não encontrado');
      }

      return success(res, null, 'Fornecedor deletado com sucesso');
    } catch (error) {
      console.error('Erro ao deletar fornecedor:', error);
      return badRequest(res, 'Erro ao deletar fornecedor');
    }
  }

  async search(req, res) {
    try {
      const { termo } = req.query;

      if (!termo) {
        return badRequest(res, 'Termo de busca é obrigatório');
      }

      const fornecedores = await Fornecedor.search(termo);

      return success(res, {
        termo,
        resultados: fornecedores.length,
        fornecedores
      });
    } catch (error) {
      console.error('Erro ao buscar fornecedores:', error);
      return badRequest(res, 'Erro ao buscar fornecedores');
    }
  }

  async getEstatisticas(req, res) {
    try {
      const estatisticas = await Fornecedor.getEstatisticas();
      return success(res, estatisticas);
    } catch (error) {
      console.error('Erro ao buscar estatísticas:', error);
      return badRequest(res, 'Erro ao buscar estatísticas');
    }
  }
}

module.exports = new FornecedorController();
