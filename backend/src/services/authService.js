const User = require('../models/User');

class AuthService {
  async register(data) {
    const { nome, email, senha, cargo } = data;

    // Validação
    if (!nome || !email || !senha) {
      throw new Error('Campos obrigatórios faltando');
    }

    // Verificar se usuário já existe
    const existingUser = await User.findByEmail(email);
    if (existingUser) {
      throw new Error('Email já cadastrado');
    }

    // Criar usuário
    const user = await User.create({
      nome,
      email,
      senha, // Em produção, usar bcrypt para hash
      cargo: cargo || 'funcionario'
    });

    return user;
  }

  async login(email, senha) {
    // Buscar usuário
    const user = await User.findByEmail(email);
    if (!user) {
      throw new Error('Credenciais inválidas');
    }

    // Verificar senha (em produção, usar bcrypt.compare)
    if (user.senha !== senha) {
      throw new Error('Credenciais inválidas');
    }

    // Retornar usuário sem senha
    const { senha: _, ...userWithoutPassword } = user;
    return userWithoutPassword;
  }

  async getUserById(id) {
    const user = await User.findById(id);
    if (!user) {
      throw new Error('Usuário não encontrado');
    }
    const { senha: _, ...userWithoutPassword } = user;
    return userWithoutPassword;
  }

  async getAllUsers() {
    const users = await User.findAll();
    return users.map(user => {
      const { senha, ...userWithoutPassword } = user;
      return userWithoutPassword;
    });
  }

  async updateUser(id, data) {
    const user = await User.update(id, data);
    if (!user) {
      throw new Error('Usuário não encontrado');
    }
    const { senha: _, ...userWithoutPassword } = user;
    return userWithoutPassword;
  }

  async deleteUser(id) {
    const user = await User.delete(id);
    if (!user) {
      throw new Error('Usuário não encontrado');
    }
    return { message: 'Usuário deletado com sucesso' };
  }
}

module.exports = new AuthService();
