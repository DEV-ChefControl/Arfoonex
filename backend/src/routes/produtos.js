const express = require('express');
const router = express.Router();
const produtoController = require('../controllers/produtoController');
const { authMiddleware } = require('../middleware/auth');

// Todas as rotas requerem autenticação
router.use(authMiddleware);

// @route   GET /api/produtos
// @desc    Listar todos os produtos
// @access  Private
router.get('/', produtoController.getAll);

// @route   GET /api/produtos/search
// @desc    Buscar produtos por termo
// @access  Private
router.get('/search', produtoController.search);

// @route   GET /api/produtos/:id
// @desc    Buscar produto por ID
// @access  Private
router.get('/:id', produtoController.getById);

// @route   POST /api/produtos
// @desc    Criar novo produto
// @access  Private
router.post('/', produtoController.create);

// @route   PUT /api/produtos/:id
// @desc    Atualizar produto
// @access  Private
router.put('/:id', produtoController.update);

// @route   DELETE /api/produtos/:id
// @desc    Deletar produto
// @access  Private
router.delete('/:id', produtoController.delete);

module.exports = router;
