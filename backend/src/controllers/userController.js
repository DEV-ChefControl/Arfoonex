const User = require('../models/User');
const { success, notFound, badRequest, created } = require('../utils/response');

class UserController {
  async getAll(req, res) {
    try {
      const users = await User.findAll();
      return success(res, users);
    } catch (error) {
      console.error('Erro ao buscar usuários:', error);
      return badRequest(res, 'Erro ao buscar usuários');
    }
  }

  async getById(req, res) {
    try {
      const { id } = req.params;
      const user = await User.findById(id);

      if (!user) {
        return notFound(res, 'Usuário não encontrado');
      }

      const { senha, ...userWithoutPassword } = user;
      return success(res, userWithoutPassword);
    } catch (error) {
      console.error('Erro ao buscar usuário:', error);
      return badRequest(res, 'Erro ao buscar usuário');
    }
  }

  async create(req, res) {
    try {
      const { nome, email, senha, cargo } = req.body;

      if (!nome || !email || !senha) {
        return badRequest(res, 'Nome, email e senha são obrigatórios');
      }

      const existingUser = await User.findByEmail(email);
      if (existingUser) {
        return badRequest(res, 'Email já cadastrado');
      }

      const user = await User.create({
        nome,
        email,
        senha,
        cargo: cargo || 'funcionario'
      });

      const { senha: _, ...userWithoutPassword } = user;
      return created(res, userWithoutPassword, 'Usuário criado com sucesso');
    } catch (error) {
      console.error('Erro ao criar usuário:', error);
      return badRequest(res, 'Erro ao criar usuário');
    }
  }

  async update(req, res) {
    try {
      const { id } = req.params;
      const { nome, email, senha, cargo } = req.body;

      if (!nome || !email) {
        return badRequest(res, 'Nome e email são obrigatórios');
      }

      const user = await User.update(id, {
        nome,
        email,
        senha,
        cargo
      });

      if (!user) {
        return notFound(res, 'Usuário não encontrado');
      }

      const { senha: _, ...userWithoutPassword } = user;
      return success(res, userWithoutPassword, 'Usuário atualizado com sucesso');
    } catch (error) {
      console.error('Erro ao atualizar usuário:', error);
      return badRequest(res, 'Erro ao atualizar usuário');
    }
  }

  async delete(req, res) {
    try {
      const { id } = req.params;

      const user = await User.delete(id);

      if (!user) {
        return notFound(res, 'Usuário não encontrado');
      }

      return success(res, null, 'Usuário deletado com sucesso');
    } catch (error) {
      console.error('Erro ao deletar usuário:', error);
      return badRequest(res, 'Erro ao deletar usuário');
    }
  }
}

module.exports = new UserController();
