const { dbGet, dbRun } = require('../config/database');

class AuthController {
  async register(req, res) {
    try {
      const { nome, email, senha, cargo } = req.body;

      // Validação básica
      if (!nome || !email || !senha) {
        return res.status(400).json({ error: 'Campos obrigatórios faltando' });
      }

      // Verificar se usuário já existe
      const existingUser = await dbGet(
        'SELECT id FROM usuarios WHERE email = ?',
        [email]
      );

      if (existingUser) {
        return res.status(400).json({ error: 'Email já cadastrado' });
      }

      // Criar usuário
      const result = await dbRun(
        'INSERT INTO usuarios (nome, email, senha, cargo) VALUES (?, ?, ?, ?)',
        [nome, email, senha, cargo || 'funcionario']
      );

      res.status(201).json({
        message: 'Usuário criado com sucesso',
        user: { id: result.id, nome, email, cargo: cargo || 'funcionario' }
      });
    } catch (error) {
      console.error('Erro ao registrar usuário:', error);
      res.status(500).json({ error: 'Erro ao criar usuário' });
    }
  }

  async login(req, res) {
    try {
      const { email, senha } = req.body;

      // Validação básica
      if (!email || !senha) {
        return res.status(400).json({ error: 'Email e senha são obrigatórios' });
      }

      // Buscar usuário
      const user = await dbGet(
        'SELECT * FROM usuarios WHERE email = ?',
        [email]
      );

      if (!user) {
        return res.status(401).json({ error: 'Credenciais inválidas' });
      }

      // Verificar senha (em produção, usar bcrypt)
      if (user.senha !== senha) {
        return res.status(401).json({ error: 'Credenciais inválidas' });
      }

      // Gerar token JWT (em produção, usar jsonwebtoken)
      const token = 'token_jwt_aqui';

      res.json({
        message: 'Login realizado com sucesso',
        token,
        user: {
          id: user.id,
          nome: user.nome,
          email: user.email,
          cargo: user.cargo
        }
      });
    } catch (error) {
      console.error('Erro ao fazer login:', error);
      res.status(500).json({ error: 'Erro ao fazer login' });
    }
  }

  async logout(req, res) {
    res.json({ message: 'Logout realizado com sucesso' });
  }
}

module.exports = new AuthController();
