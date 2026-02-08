const express = require('express');
const router = express.Router();
const authService = require('../services/authService');
const { authMiddleware, authorize } = require('../middleware/auth');
const { asyncHandler } = require('../middleware/errorHandler');
const { success, notFound, badRequest } = require('../utils/response');

// @route   GET /api/users
// @desc    Listar todos os usuários
// @access  Private (Admin)
router.get('/', authMiddleware, authorize('admin'), asyncHandler(async (req, res) => {
  const users = await authService.getAllUsers();
  return success(res, users);
}));

// @route   GET /api/users/:id
// @desc    Buscar usuário por ID
// @access  Private
router.get('/:id', authMiddleware, asyncHandler(async (req, res) => {
  const user = await authService.getUserById(req.params.id);
  if (!user) {
    return notFound(res, 'Usuário não encontrado');
  }
  return success(res, user);
}));

// @route   PUT /api/users/:id
// @desc    Atualizar usuário
// @access  Private
router.put('/:id', authMiddleware, asyncHandler(async (req, res) => {
  const { nome, email, senha, cargo } = req.body;

  if (!nome || !email) {
    return badRequest(res, 'Nome e email são obrigatórios');
  }

  const user = await authService.updateUser(req.params.id, {
    nome,
    email,
    senha,
    cargo
  });

  if (!user) {
    return notFound(res, 'Usuário não encontrado');
  }

  return success(res, user, 'Usuário atualizado com sucesso');
}));

// @route   DELETE /api/users/:id
// @desc    Deletar usuário
// @access  Private (Admin)
router.delete('/:id', authMiddleware, authorize('admin'), asyncHandler(async (req, res) => {
  const result = await authService.deleteUser(req.params.id);
  if (!result) {
    return notFound(res, 'Usuário não encontrado');
  }
  return success(res, null, 'Usuário deletado com sucesso');
}));

module.exports = router;
