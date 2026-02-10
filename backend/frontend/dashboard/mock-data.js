// Dados Mockup para o Dashboard Arfoonex

export const mockData = {
    // Estatísticas gerais
    stats: {
        totalVendas: 125430.50,
        totalPedidos: 342,
        totalProdutos: 156,
        totalClientes: 89,
        crescimentoVendas: 15.3,
        crescimentoPedidos: 8.7,
        crescimentoProdutos: 12.1,
        crescimentoClientes: 5.4
    },

    // Vendas por período
    salesByMonth: [
        { mes: 'Jan', valor: 85430 },
        { mes: 'Fev', valor: 92150 },
        { mes: 'Mar', valor: 98760 },
        { mes: 'Abr', valor: 105430 },
        { mes: 'Mai', valor: 112890 },
        { mes: 'Jun', valor: 125430 }
    ],

    // Categorias de produtos
    categories: [
        { id: 1, nome: 'Eletrônicos', total: 45, vendas: 54320 },
        { id: 2, nome: 'Roupas', total: 38, vendas: 32150 },
        { id: 3, nome: 'Alimentos', total: 28, vendas: 18760 },
        { id: 4, nome: 'Bebidas', total: 22, vendas: 15200 },
        { id: 5, nome: 'Outros', total: 23, vendas: 5000 }
    ],

    // Produtos
    products: [
        { id: 1, nome: 'Smartphone Galaxy S24', categoria: 'Eletrônicos', preco: 4999.90, estoque: 45, vendas: 23, status: 'ativo' },
        { id: 2, nome: 'Notebook Dell Inspiron', categoria: 'Eletrônicos', preco: 3299.90, estoque: 32, vendas: 18, status: 'ativo' },
        { id: 3, nome: 'Camiseta Premium', categoria: 'Roupas', preco: 89.90, estoque: 150, vendas: 67, status: 'ativo' },
        { id: 4, nome: 'Calça Jeans', categoria: 'Roupas', preco: 149.90, estoque: 85, vendas: 34, status: 'ativo' },
        { id: 5, nome: 'Arroz Tio João 5kg', categoria: 'Alimentos', preco: 29.90, estoque: 200, vendas: 156, status: 'ativo' },
        { id: 6, nome: 'Coca-Cola 2L', categoria: 'Bebidas', preco: 8.90, estoque: 300, vendas: 234, status: 'ativo' },
        { id: 7, nome: 'iPhone 15 Pro', categoria: 'Eletrônicos', preco: 7999.90, estoque: 28, vendas: 15, status: 'ativo' },
        { id: 8, nome: 'MacBook Air M2', categoria: 'Eletrônicos', preco: 9999.90, estoque: 15, vendas: 8, status: 'ativo' },
        { id: 9, nome: 'Tênis Nike Air', categoria: 'Roupas', preco: 599.90, estoque: 60, vendas: 28, status: 'ativo' },
        { id: 10, nome: 'Feijão Carioca 1kg', categoria: 'Alimentos', preco: 7.90, estoque: 250, vendas: 189, status: 'ativo' },
        { id: 11, nome: 'Guaraná Antarctica 2L', categoria: 'Bebidas', preco: 7.50, estoque: 280, vendas: 198, status: 'ativo' },
        { id: 12, nome: 'Samsung TV 55"', categoria: 'Eletrônicos', preco: 2499.90, estoque: 18, vendas: 12, status: 'ativo' },
        { id: 13, nome: 'Jaqueta Couro', categoria: 'Roupas', preco: 399.90, estoque: 40, vendas: 19, status: 'ativo' },
        { id: 14, nome: 'Açúcar Refinado 1kg', categoria: 'Alimentos', preco: 5.90, estoque: 220, vendas: 167, status: 'ativo' },
        { id: 15, nome: 'Pepsi 2L', categoria: 'Bebidas', preco: 7.90, estoque: 260, vendas: 176, status: 'ativo' }
    ],

    // Pedidos
    orders: [
        { id: 1001, cliente: 'João Silva', data: '2024-01-15', total: 4999.90, itens: 3, status: 'concluído' },
        { id: 1002, cliente: 'Maria Santos', data: '2024-01-15', total: 3299.90, itens: 2, status: 'pendente' },
        { id: 1003, cliente: 'Pedro Oliveira', data: '2024-01-14', total: 89.90, itens: 1, status: 'concluído' },
        { id: 1004, cliente: 'Ana Costa', data: '2024-01-14', total: 149.90, itens: 2, status: 'cancelado' },
        { id: 1005, cliente: 'Carlos Lima', data: '2024-01-13', total: 29.90, itens: 1, status: 'concluído' },
        { id: 1006, cliente: 'Fernanda Souza', data: '2024-01-13', total: 8.90, itens: 1, status: 'concluído' },
        { id: 1007, cliente: 'Ricardo Pereira', data: '2024-01-12', total: 7999.90, itens: 1, status: 'pendente' },
        { id: 1008, cliente: 'Juliana Alves', data: '2024-01-12', total: 9999.90, itens: 1, status: 'concluído' },
        { id: 1009, cliente: 'Lucas Mendes', data: '2024-01-11', total: 599.90, itens: 1, status: 'concluído' },
        { id: 1010, cliente: 'Beatriz Rocha', data: '2024-01-11', total: 7.90, itens: 1, status: 'concluído' },
        { id: 1011, cliente: 'Marcos Ferreira', data: '2024-01-10', total: 2499.90, itens: 1, status: 'pendente' },
        { id: 1012, cliente: 'Carla Nunes', data: '2024-01-10', total: 399.90, itens: 1, status: 'concluído' },
        { id: 1013, cliente: 'André Santos', data: '2024-01-09', total: 5.90, itens: 1, status: 'cancelado' },
        { id: 1014, cliente: 'Mariana Costa', data: '2024-01-09', total: 7.50, itens: 1, status: 'concluído' },
        { id: 1015, cliente: 'Felipe Gomes', data: '2024-01-08', total: 7.90, itens: 1, status: 'concluído' },
        { id: 1016, cliente: 'Patrícia Lima', data: '2024-01-08', total: 4999.90, itens: 1, status: 'pendente' },
        { id: 1017, cliente: 'Rafael Barros', data: '2024-01-07', total: 3299.90, itens: 1, status: 'concluído' },
        { id: 1018, cliente: 'Sofia Martins', data: '2024-01-07', total: 89.90, itens: 1, status: 'concluído' },
        { id: 1019, cliente: 'Bruno Silva', data: '2024-01-06', total: 149.90, itens: 1, status: 'concluído' },
        { id: 1020, cliente: 'Larissa Oliveira', data: '2024-01-06', total: 29.90, itens: 1, status: 'cancelado' }
    ],

    // Atividades recentes
    activities: [
        { id: 1, tipo: 'venda', descricao: 'Nova venda realizada - Pedido #1021', tempo: '2 min atrás' },
        { id: 2, tipo: 'estoque', descricao: 'Estoque atualizado - Smartphone Galaxy S24', tempo: '5 min atrás' },
        { id: 3, tipo: 'cliente', descricao: 'Novo cliente cadastrado - Roberto Almeida', tempo: '10 min atrás' },
        { id: 4, tipo: 'venda', descricao: 'Nova venda realizada - Pedido #1020', tempo: '15 min atrás' },
        { id: 5, tipo: 'pedido', descricao: 'Pedido #1019 enviado para entrega', tempo: '20 min atrás' }
    ]
};

// Funções auxiliares
function formatCurrency(value) {
    return new Intl.NumberFormat('pt-BR', {
        style: 'currency',
        currency: 'BRL'
    }).format(value);
}

function formatDate(dateString) {
    return new Date(dateString).toLocaleDateString('pt-BR');
}

function getStatusBadge(status) {
    const badges = {
        'ativo': '<span class="badge badge-success">Ativo</span>',
        'pendente': '<span class="badge badge-warning">Pendente</span>',
        'concluído': '<span class="badge badge-success">Concluído</span>',
        'cancelado': '<span class="badge badge-danger">Cancelado</span>'
    };
    return badges[status] || status;
}
