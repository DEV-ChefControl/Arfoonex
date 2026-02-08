const User = require('../models/User');

class UserService {
  async getAllUsers() {
    const users = await User.findAll();
    return users.map(user => {
      const { senha, ...userWithoutPassword } = user;
      return userWithoutPassword;
    });
  }

  async getUserById(id) {
    const user = await User.findById(id);
    if (!user) {
      throw new Error('Usuário não encontrado');
    }
    const { senha, ...userWithoutPassword } = user;
    return userWithoutPassword;
  }

  async createUser(data) {
    const { nome, email, senha, cargo } = data;

    if (!nome || !email || !senha) {
      throw new Error('Nome, email e senha são obrigatórios');
    }

    const existingUser = await User.findByEmail(email);
    if (existingUser) {
      throw new Error('Email já cadastrado');
    }

    const user = await User.create({
      nome,
      email,
      senha,
      cargo: cargo || 'funcionario'
    });

    const { senha: _, ...userWithoutPassword } = user;
    return userWithoutPassword;
  }

  async updateUser(id, data) {
    const { nome, email, senha, cargo } = data;

    if (!nome || !email) {
      throw new Error('Nome e email são obrigatórios');
    }

    const user = await User.update(id, {
      nome,
      email,
      senha,
      cargo
    });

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

  async getUserByEmail(email) {
    const user = await User.findByEmail(email);
    if (!user) {
      throw new Error('Usuário não encontrado');
    }
    const { senha, ...userWithoutPassword } = user;
    return userWithoutPassword;
  }
}

module.exports = new UserService();
