// Importar módulos shared
import { formatCurrency, formatDate, getStatusBadge, getFromLocalStorage } from '../shared/utils.js';
import { mockData } from './mock-data.js';

document.addEventListener('DOMContentLoaded', function() {
    // Configuração de paginação
    const ITEMS_PER_PAGE = 5;
    let currentPage = {
        products: 1,
        orders: 1
    };

    // Elementos DOM cacheados
    const sidebar = document.querySelector('.sidebar');

    // Carregar dados mockup
    const stats = mockData.stats;
    const products = mockData.products;
    const orders = mockData.orders;
    const activities = mockData.activities;

    // Função de logout
    function logout() {
        window.location.href = '../auth/auth.html';
    }

    // Carregar estatísticas do dashboard
    function loadStats() {
        document.getElementById('totalVendas').textContent = formatCurrency(stats.totalVendas);
        document.getElementById('totalPedidos').textContent = stats.totalPedidos;
        document.getElementById('totalProdutos').textContent = stats.totalProdutos;
        document.getElementById('totalClientes').textContent = stats.totalClientes;
    }

    // Carregar pedidos recentes (apenas 5)
    function loadRecentOrders() {
        const tableBody = document.getElementById('recentOrdersTable');
        const recentOrders = orders.slice(0, 5);
        
        tableBody.innerHTML = recentOrders.map(order => `
            <tr>
                <td>#${order.id}</td>
                <td>${order.cliente}</td>
                <td>${formatDate(order.data)}</td>
                <td>${formatCurrency(order.total)}</td>
                <td>${getStatusBadge(order.status)}</td>
            </tr>
        `).join('');
    }

    // Carregar atividades recentes
    function loadActivities() {
        const activitiesList = document.getElementById('activitiesList');
        
        activitiesList.innerHTML = activities.map(activity => `
            <div class="activity-item">
                <div class="activity-icon">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                        <path d="M13 10V3L4 14h7v7l9-11h-7z"/>
                    </svg>
                </div>
                <div class="activity-content">
                    <div class="activity-description">${activity.descricao}</div>
                    <div class="activity-time">${activity.tempo}</div>
                </div>
            </div>
        `).join('');
    }

    // Paginação de produtos
    function loadPaginatedData(type, page = 1) {
        const data = type === 'products' ? products : orders;
        const tableBody = document.getElementById(`${type}Table`);
        const pagination = document.getElementById(`${type}Pagination`);
        
        const startIndex = (page - 1) * ITEMS_PER_PAGE;
        const endIndex = startIndex + ITEMS_PER_PAGE;
        const pageData = data.slice(startIndex, endIndex);
        const totalPages = Math.ceil(data.length / ITEMS_PER_PAGE);
        
        tableBody.innerHTML = pageData.map(item => {
            if (type === 'products') {
                return `
                    <tr>
                        <td>${item.id}</td>
                        <td>${item.nome}</td>
                        <td>${item.categoria}</td>
                        <td>${formatCurrency(item.preco)}</td>
                        <td>${item.estoque}</td>
                        <td>${item.vendas}</td>
                        <td>${getStatusBadge(item.status)}</td>
                    </tr>
                `;
            } else {
                return `
                    <tr>
                        <td>#${item.id}</td>
                        <td>${item.cliente}</td>
                        <td>${formatDate(item.data)}</td>
                        <td>${item.itens}</td>
                        <td>${formatCurrency(item.total)}</td>
                        <td>${getStatusBadge(item.status)}</td>
                        <td>
                            <button class="btn-icon" title="Ver detalhes">
                                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                                    <path d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"/>
                                    <path d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z"/>
                                </svg>
                            </button>
                        </td>
                    </tr>
                `;
            }
        }).join('');
        
        pagination.innerHTML = renderPagination(page, totalPages, type);
    }

    // Paginação de produtos (legado - wrapper)
    function loadProducts(page = 1) {
        loadPaginatedData('products', page);
    }

    // Paginação de pedidos (legado - wrapper)
    function loadOrders(page = 1) {
        loadPaginatedData('orders', page);
    }

    // Renderizar paginação
    function renderPagination(currentPage, totalPages, type) {
        const startItem = (currentPage - 1) * ITEMS_PER_PAGE + 1;
        const endItem = Math.min(currentPage * ITEMS_PER_PAGE, type === 'products' ? products.length : orders.length);
        const totalItems = type === 'products' ? products.length : orders.length;
        
        let buttons = '';
        
        // Botão anterior
        buttons += `<button class="pagination-btn" onclick="changePage('${type}', ${currentPage - 1})" ${currentPage === 1 ? 'disabled' : ''}>←</button>`;
        
        // Números de página
        for (let i = 1; i <= totalPages; i++) {
            buttons += `<button class="pagination-btn ${i === currentPage ? 'active' : ''}" onclick="changePage('${type}', ${i})">${i}</button>`;
        }
        
        // Botão próximo
        buttons += `<button class="pagination-btn" onclick="changePage('${type}', ${currentPage + 1})" ${currentPage === totalPages ? 'disabled' : ''}>→</button>`;
        
        return `
            <div class="pagination-info">${startItem}-${endItem} de ${totalItems} itens</div>
            <div class="pagination-controls">${buttons}</div>
        `;
    }

    // Mudar página
    window.changePage = function(type, page) {
        if (type === 'products') {
            currentPage.products = page;
            loadProducts(page);
        } else if (type === 'orders') {
            currentPage.orders = page;
            loadOrders(page);
        }
    };

    // Navegação SPA
    function navigateToPage(pageName) {
        // Esconder todas as páginas
        document.querySelectorAll('.page').forEach(page => {
            page.classList.remove('active');
        });
        
        // Mostrar página selecionada
        const targetPage = document.getElementById(`page-${pageName}`);
        if (targetPage) {
            targetPage.classList.add('active');
        }
        
        // Atualizar menu ativo
        document.querySelectorAll('.nav-menu a').forEach(link => {
            link.classList.remove('active');
            if (link.dataset.page === pageName) {
                link.classList.add('active');
            }
        });
        
        // Carregar dados da página
        switch (pageName) {
            case 'dashboard':
                loadStats();
                loadRecentOrders();
                loadActivities();
                break;
            case 'products':
                loadProducts(currentPage.products);
                break;
            case 'orders':
                loadOrders(currentPage.orders);
                break;
        }
    }

    // Event listeners de navegação
    document.querySelectorAll('.nav-menu a').forEach(link => {
        link.addEventListener('click', function(e) {
            e.preventDefault();
            const pageName = this.dataset.page;
            if (pageName) {
                navigateToPage(pageName);
            }
        });
    });

    // Event listeners de links "Ver todos"
    document.querySelectorAll('.view-all').forEach(link => {
        link.addEventListener('click', function(e) {
            e.preventDefault();
            const pageName = this.dataset.page;
            if (pageName) {
                navigateToPage(pageName);
            }
        });
    });

    // User menu dropdown functionality
    const userMenuBtn = document.getElementById('userMenuBtn');
    const userDropdown = document.getElementById('userDropdown');
    const arrowIcon = document.querySelector('.arrow-icon');

    if (userMenuBtn && userDropdown && arrowIcon) {
        userMenuBtn.addEventListener('click', function(e) {
            e.stopPropagation();
            
            // Ajustar posição do dropdown quando sidebar está colapsada
            if (sidebar.classList.contains('collapsed')) {
                const rect = userMenuBtn.getBoundingClientRect();
                userDropdown.style.position = 'fixed';
                userDropdown.style.left = rect.right + 10 + 'px';
                userDropdown.style.top = rect.top + 'px';
                userDropdown.style.bottom = 'auto';
                userDropdown.style.right = 'auto';
                
                // Garantir que o dropdown não saia da viewport
                const dropdownHeight = userDropdown.offsetHeight || 200;
                const viewportHeight = window.innerHeight;
                if (rect.top + dropdownHeight > viewportHeight) {
                    userDropdown.style.top = (viewportHeight - dropdownHeight - 20) + 'px';
                }
            } else {
                userDropdown.style.position = '';
                userDropdown.style.left = '';
                userDropdown.style.top = '';
                userDropdown.style.bottom = '';
                userDropdown.style.right = '';
            }
            
            userDropdown.classList.toggle('show');
            arrowIcon.classList.toggle('rotated');
        });

        document.addEventListener('click', function(e) {
            if (!userMenuBtn.contains(e.target) && !userDropdown.contains(e.target)) {
                userDropdown.classList.remove('show');
                arrowIcon.classList.remove('rotated');
            }
        });
    }

    // Logout button
    const logoutBtn = document.getElementById('logoutBtn');
    if (logoutBtn) {
        logoutBtn.addEventListener('click', logout);
    }

    // Carregar página inicial
    navigateToPage('dashboard');

    // Carregar nome da empresa do usuário
    function loadCompanyName() {
        const company = getFromLocalStorage('company', {});
        const companyNameEl = document.getElementById('companyName');
        
        if (companyNameEl && company.name) {
            // Dividir o nome em letras e envolver cada uma em uma tag span
            const letters = company.name.split('');
            const wrappedName = letters.map(letter => `<span>${letter}</span>`).join('');
            companyNameEl.innerHTML = wrappedName;
        }
    }

    // Carregar nome da empresa
    loadCompanyName();

    // Colapsar/Expandir sidebar
    const collapseBtn = document.getElementById('collapseBtn');

    if (collapseBtn && sidebar) {
        collapseBtn.addEventListener('click', function() {
            sidebar.classList.toggle('collapsed');
        });
    }
});
