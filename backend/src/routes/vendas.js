const express = require('express');
const router = express.Router();
const vendaController = require('../controllers/vendaController');
const { authMiddleware } = require('../middleware/auth');
const { asyncHandler } = require('../middleware/errorHandler');

// Todas as rotas requerem autenticação
router.use(authMiddleware);

// @route   GET /api/vendas
// @desc    Listar todas as vendas
// @access  Private
router.get('/', asyncHandler(vendaController.getAll));

// @route   GET /api/vendas/hoje
// @desc    Listar vendas de hoje
// @access  Private
router.get('/hoje', asyncHandler(vendaController.getVendasHoje));

// @route   GET /api/vendas/hoje/total
// @desc    Total de vendas de hoje
// @access  Private
router.get('/hoje/total', asyncHandler(vendaController.getTotalVendasHoje));

// @route   GET /api/vendas/:id
// @desc    Buscar venda por ID
// @access  Private
router.get('/:id', asyncHandler(vendaController.getById));

// @route   POST /api/vendas
// @desc    Criar nova venda
// @access  Private
router.post('/', asyncHandler(vendaController.create));

module.exports = router;
