const express = require('express');
const router = express.Router();
const authController = require('../controllers/authController');

// @route   POST /api/auth/register
// @desc    Registrar novo usuário
// @access  Public
router.post('/register', authController.register);

// @route   POST /api/auth/login
// @desc    Login do usuário
// @access  Public
router.post('/login', authController.login);

// @route   POST /api/auth/logout
// @desc    Logout do usuário
// @access  Public
router.post('/logout', authController.logout);

module.exports = router;
