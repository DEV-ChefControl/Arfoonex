const express = require('express');
const router = express.Router();
const fornecedorController = require('../controllers/fornecedorController');
const { authMiddleware } = require('../middleware/auth');
const { asyncHandler } = require('../middleware/errorHandler');

// Todas as rotas requerem autenticação
router.use(authMiddleware);

// @route   GET /api/fornecedores
// @desc    Listar todos os fornecedores
// @access  Private
router.get('/', asyncHandler(fornecedorController.getAll));

// @route   GET /api/fornecedores/search
// @desc    Buscar fornecedores por termo
// @access  Private
router.get('/search', asyncHandler(fornecedorController.search));

// @route   GET /api/fornecedores/estatisticas
// @desc    Estatísticas de fornecedores
// @access  Private
router.get('/estatisticas', asyncHandler(fornecedorController.getEstatisticas));

// @route   GET /api/fornecedores/:id
// @desc    Buscar fornecedor por ID
// @access  Private
router.get('/:id', asyncHandler(fornecedorController.getById));

// @route   POST /api/fornecedores
// @desc    Criar novo fornecedor
// @access  Private
router.post('/', asyncHandler(fornecedorController.create));

// @route   PUT /api/fornecedores/:id
// @desc    Atualizar fornecedor
// @access  Private
router.put('/:id', asyncHandler(fornecedorController.update));

// @route   DELETE /api/fornecedores/:id
// @desc    Deletar fornecedor
// @access  Private
router.delete('/:id', asyncHandler(fornecedorController.delete));

module.exports = router;
