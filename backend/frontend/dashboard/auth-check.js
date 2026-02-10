// Verificação de autenticação para todas as páginas
// Incluir este script em todas as páginas que requerem autenticação

(function() {
    'use strict';

    // Páginas que não requerem autenticação
    const publicPages = ['index.html', 'login.html', 'register.html', 'auth.html', 'company-setup.html'];
    
    // Verificar se a página atual é pública
    const currentPage = window.location.pathname.split('/').pop() || 'index.html';
    const isPublicPage = publicPages.includes(currentPage);

    if (isPublicPage) {
        return; // Não verificar autenticação em páginas públicas
    }

    // Verificar se o usuário está autenticado
    const token = localStorage.getItem('token');
    const user = JSON.parse(localStorage.getItem('user') || '{}');

    if (!token || !user || !user.id) {
        // Redirecionar para login se não estiver autenticado
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        localStorage.removeItem('company');
        window.location.href = 'login.html';
        return;
    }

    // Verificar se o token ainda é válido
    try {
        const tokenPayload = JSON.parse(atob(token.split('.')[1]));
        const expirationTime = tokenPayload.exp * 1000;
        
        if (Date.now() > expirationTime) {
            // Token expirado
            localStorage.removeItem('token');
            localStorage.removeItem('user');
            localStorage.removeItem('company');
            window.location.href = 'login.html';
            return;
        }
    } catch (error) {
        // Token inválido
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        localStorage.removeItem('company');
        window.location.href = 'login.html';
        return;
    }

    // Token válido, usuário autenticado
    console.log('Usuário autenticado:', user.name);
})();
