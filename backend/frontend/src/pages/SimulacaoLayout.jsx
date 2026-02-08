import { useState, useEffect } from 'react';
import { dbService } from '../db/indexedDB';
import { X, Monitor, DollarSign, Package, Users, Activity, ShoppingCart, TrendingUp, ArrowLeft, Search, Tablet, Smartphone, Printer, Check, Table } from 'lucide-react';

function SimulacaoLayout({ computador, onBack }) {
  const [stats, setStats] = useState({
    produtos: 0,
    vendasHoje: 0,
    pedidosPendentes: 0,
    faturamentoMes: 0
  });

  useEffect(() => {
    loadStats();
  }, []);

  const loadStats = async () => {
    const [produtos, vendas, pedidos] = await Promise.all([
      dbService.getAll('produtos'),
      dbService.getAll('vendas'),
      dbService.getAll('pedidos')
    ]);

    const hoje = new Date().toISOString().split('T')[0];
    const vendasHoje = vendas.filter(v => v.createdAt.startsWith(hoje));
    const pedidosPendentes = pedidos.filter(p => p.status === 'pendente');

    const faturamentoMes = vendas.reduce((total, v) => {
      const dataVenda = new Date(v.createdAt);
      const hojeMes = new Date();
      if (dataVenda.getMonth() === hojeMes.getMonth() && 
          dataVenda.getFullYear() === hojeMes.getFullYear()) {
        return total + (v.total || 0);
      }
      return total;
    }, 0);

    setStats({
      produtos: produtos.length,
      vendasHoje: vendasHoje.length,
      pedidosPendentes: pedidosPendentes.length,
      faturamentoMes
    });
  };

  const getTipoLabel = (tipo) => {
    const labels = {
      'caixa': 'Caixa',
      'estoque': 'Estoque',
      'adm': 'Administração',
      'tv_cozinha': 'TV Cozinha'
    };
    return labels[tipo] || tipo;
  };

  const renderLayoutCaixa = () => {
    const produtosMaisUsados = [
      { id: 1, nome: 'Pão Francês', preco: 0.50, codigo: '001', vendas: 150 },
      { id: 2, nome: 'Pão de Queijo', preco: 1.50, codigo: '002', vendas: 89 },
      { id: 3, nome: 'Café', preco: 2.00, codigo: '003', vendas: 120 },
      { id: 4, nome: 'Bolo de Chocolate', preco: 25.00, codigo: '004', vendas: 45 },
      { id: 5, nome: 'Sonho', preco: 3.00, codigo: '005', vendas: 67 },
      { id: 6, nome: 'Croissant', preco: 4.50, codigo: '006', vendas: 78 },
      { id: 7, nome: 'Pão de Leite', preco: 0.80, codigo: '007', vendas: 95 },
      { id: 8, nome: 'Misto Quente', preco: 5.00, codigo: '008', vendas: 56 },
    ];

    return (
      <div className="space-y-4">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
          <div className="lg:col-span-2 bg-white rounded-lg p-4 shadow-sm border">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-lg font-semibold flex items-center gap-2">
                <ShoppingCart size={20} />
                Nova Venda
              </h3>
              <div className="flex gap-2">
                <input
                  type="text"
                  placeholder="Buscar produto..."
                  className="px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
                />
                <button className="px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700">
                  Buscar
                </button>
              </div>
            </div>

            <div className="grid grid-cols-4 gap-3 mb-4">
              <div className="border-2 border-dashed border-gray-300 rounded-lg p-4 text-center hover:border-primary-500 hover:bg-primary-50 cursor-pointer transition-colors">
                <ShoppingCart size={32} className="mx-auto mb-2 text-gray-400" />
                <p className="text-sm text-gray-600">Adicionar Produto</p>
                <p className="text-xs text-gray-400 mt-1">Código ou Nome</p>
              </div>
              <div className="border-2 border-dashed border-gray-300 rounded-lg p-4 text-center hover:border-primary-500 hover:bg-primary-50 cursor-pointer transition-colors">
                <Search size={32} className="mx-auto mb-2 text-gray-400" />
                <p className="text-sm text-gray-600">Consultar Preço</p>
                <p className="text-xs text-gray-400 mt-1">Código</p>
              </div>
              <div className="border-2 border-dashed border-gray-300 rounded-lg p-4 text-center hover:border-primary-500 hover:bg-primary-50 cursor-pointer transition-colors">
                <Activity size={32} className="mx-auto mb-2 text-gray-400" />
                <p className="text-sm text-gray-600">Nova Ordem</p>
                <p className="text-xs text-gray-400 mt-1">Mesa/Cliente</p>
              </div>
              <div className="border-2 border-dashed border-gray-300 rounded-lg p-4 text-center hover:border-primary-500 hover:bg-primary-50 cursor-pointer transition-colors">
                <DollarSign size={32} className="mx-auto mb-2 text-gray-400" />
                <p className="text-sm text-gray-600">Pagamento</p>
                <p className="text-xs text-gray-400 mt-1">Finalizar</p>
              </div>
            </div>

            <div className="border rounded-lg p-4 bg-gray-50">
              <h4 className="font-semibold mb-3 text-gray-700">Carrinho</h4>
              <div className="space-y-2">
                <div className="flex justify-between items-center bg-white p-3 rounded-lg">
                  <div className="flex items-center gap-3">
                    <span className="text-sm font-mono bg-gray-200 px-2 py-1 rounded">001</span>
                    <div>
                      <p className="font-medium">Pão Francês</p>
                      <p className="text-sm text-gray-500">R$ 0,50 x 10</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="font-semibold">R$ 5,00</p>
                    <button className="text-red-500 text-sm hover:text-red-700">Remover</button>
                  </div>
                </div>
                <div className="flex justify-between items-center bg-white p-3 rounded-lg">
                  <div className="flex items-center gap-3">
                    <span className="text-sm font-mono bg-gray-200 px-2 py-1 rounded">003</span>
                    <div>
                      <p className="font-medium">Café</p>
                      <p className="text-sm text-gray-500">R$ 2,00 x 2</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="font-semibold">R$ 4,00</p>
                    <button className="text-red-500 text-sm hover:text-red-700">Remover</button>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-lg p-4 shadow-sm border">
            <h3 className="text-lg font-semibold mb-4">Resumo</h3>
            <div className="space-y-3">
              <div className="flex justify-between">
                <span className="text-gray-600">Subtotal:</span>
                <span className="font-medium">R$ 9,00</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Desconto:</span>
                <span className="font-medium text-green-600">- R$ 0,00</span>
              </div>
              <div className="flex justify-between border-t pt-3">
                <span className="font-semibold">Total:</span>
                <span className="font-bold text-xl text-primary-600">R$ 9,00</span>
              </div>
            </div>

            <div className="mt-6 space-y-2">
              <button className="w-full bg-green-600 text-white py-3 rounded-lg hover:bg-green-700 transition-colors font-semibold">
                Finalizar Venda
              </button>
              <button className="w-full bg-gray-200 text-gray-700 py-2 rounded-lg hover:bg-gray-300 transition-colors">
                Cancelar
              </button>
            </div>

            <div className="mt-6">
              <h4 className="font-semibold mb-3 text-sm text-gray-700">Formas de Pagamento</h4>
              <div className="grid grid-cols-2 gap-2">
                <button className="p-2 border rounded-lg hover:bg-gray-50 text-sm">Dinheiro</button>
                <button className="p-2 border rounded-lg hover:bg-gray-50 text-sm">Cartão Crédito</button>
                <button className="p-2 border rounded-lg hover:bg-gray-50 text-sm">Cartão Débito</button>
                <button className="p-2 border rounded-lg hover:bg-gray-50 text-sm">PIX</button>
              </div>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg p-4 shadow-sm border">
          <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
            <TrendingUp size={20} />
            Produtos Mais Usados
          </h3>
          <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-8 gap-3">
            {produtosMaisUsados.map((produto) => (
              <div
                key={produto.id}
                className="bg-gradient-to-br from-blue-50 to-purple-50 p-3 rounded-lg cursor-pointer hover:shadow-md transition-shadow border"
              >
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs font-mono bg-white px-2 py-1 rounded">{produto.codigo}</span>
                  <span className="text-xs text-gray-500">{produto.vendas} vendas</span>
                </div>
                <p className="font-medium text-sm mb-1">{produto.nome}</p>
                <p className="text-primary-600 font-bold">R$ {produto.preco.toFixed(2)}</p>
              </div>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="bg-white rounded-lg p-4 shadow-sm border">
            <div className="flex items-center gap-2 mb-2">
              <DollarSign className="text-green-600" size={20} />
              <h4 className="font-semibold text-sm">Vendas Hoje</h4>
            </div>
            <p className="text-2xl font-bold text-gray-800">{stats.vendasHoje}</p>
          </div>
          <div className="bg-white rounded-lg p-4 shadow-sm border">
            <div className="flex items-center gap-2 mb-2">
              <DollarSign className="text-blue-600" size={20} />
              <h4 className="font-semibold text-sm">Faturamento Hoje</h4>
            </div>
            <p className="text-2xl font-bold text-gray-800">R$ {(stats.faturamentoMes / 30).toFixed(2)}</p>
          </div>
          <div className="bg-white rounded-lg p-4 shadow-sm border">
            <div className="flex items-center gap-2 mb-2">
              <TrendingUp className="text-purple-600" size={20} />
              <h4 className="font-semibold text-sm">Faturamento Mês</h4>
            </div>
            <p className="text-2xl font-bold text-gray-800">R$ {stats.faturamentoMes.toFixed(2)}</p>
          </div>
        </div>
      </div>
    );
  };

  const renderLayoutEstoque = () => (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-white rounded-lg p-4 shadow-sm border">
          <div className="flex items-center gap-2 mb-2">
            <Package className="text-blue-600" size={20} />
            <span className="text-sm text-gray-600">Total de Produtos</span>
          </div>
          <p className="text-3xl font-bold text-gray-800">{stats.produtos}</p>
        </div>
        <div className="bg-white rounded-lg p-4 shadow-sm border">
          <div className="flex items-center gap-2 mb-2">
            <Activity className="text-yellow-600" size={20} />
            <span className="text-sm text-gray-600">Baixo Estoque</span>
          </div>
          <p className="text-3xl font-bold text-yellow-600">3</p>
        </div>
        <div className="bg-white rounded-lg p-4 shadow-sm border">
          <div className="flex items-center gap-2 mb-2">
            <Monitor className="text-purple-600" size={20} />
            <span className="text-sm text-gray-600">Categorias</span>
          </div>
          <p className="text-3xl font-bold text-gray-800">5</p>
        </div>
      </div>

      <div className="bg-white rounded-lg p-6 shadow-sm border">
        <div className="flex justify-between items-center mb-4">
          <h3 className="text-lg font-semibold flex items-center gap-2">
            <Package size={20} />
            Gerenciar Produtos
          </h3>
          <button className="bg-primary-600 text-white px-4 py-2 rounded-lg hover:bg-primary-700 transition-colors">
            + Novo Produto
          </button>
        </div>
        
        <div className="space-y-3">
          <div className="border rounded-lg p-4 hover:bg-gray-50 cursor-pointer">
            <div className="flex justify-between items-center">
              <div>
                <p className="font-medium text-gray-800">Pão Francês</p>
                <p className="text-sm text-gray-500">Padaria</p>
              </div>
              <div className="text-right">
                <p className="font-semibold text-gray-800">R$ 0,50</p>
                <p className="text-sm text-gray-500">Estoque: 150</p>
              </div>
            </div>
          </div>
          <div className="border rounded-lg p-4 hover:bg-gray-50 cursor-pointer">
            <div className="flex justify-between items-center">
              <div>
                <p className="font-medium text-gray-800">Pão de Queijo</p>
                <p className="text-sm text-gray-500">Salgados</p>
              </div>
              <div className="text-right">
                <p className="font-semibold text-gray-800">R$ 1,50</p>
                <p className="text-sm text-red-500">Estoque: 5</p>
              </div>
            </div>
          </div>
          <div className="border rounded-lg p-4 hover:bg-gray-50 cursor-pointer">
            <div className="flex justify-between items-center">
              <div>
                <p className="font-medium text-gray-800">Bolo de Chocolate</p>
                <p className="text-sm text-gray-500">Bolos</p>
              </div>
              <div className="text-right">
                <p className="font-semibold text-gray-800">R$ 25,00</p>
                <p className="text-sm text-gray-500">Estoque: 8</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );

  const renderLayoutADM = () => (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-white rounded-lg p-4 shadow-sm border">
          <div className="flex items-center gap-2 mb-2">
            <Users className="text-purple-600" size={20} />
            <span className="text-sm text-gray-600">Funcionários</span>
          </div>
          <p className="text-3xl font-bold text-gray-800">5</p>
        </div>
        <div className="bg-white rounded-lg p-4 shadow-sm border">
          <div className="flex items-center gap-2 mb-2">
            <DollarSign className="text-green-600" size={20} />
            <span className="text-sm text-gray-600">Faturamento Mês</span>
          </div>
          <p className="text-3xl font-bold text-gray-800">R$ {stats.faturamentoMes.toFixed(2)}</p>
        </div>
        <div className="bg-white rounded-lg p-4 shadow-sm border">
          <div className="flex items-center gap-2 mb-2">
            <Activity className="text-blue-600" size={20} />
            <span className="text-sm text-gray-600">CMV</span>
          </div>
          <p className="text-3xl font-bold text-orange-600">R$ {(stats.faturamentoMes * 0.4).toFixed(2)}</p>
        </div>
        <div className="bg-white rounded-lg p-4 shadow-sm border">
          <div className="flex items-center gap-2 mb-2">
            <TrendingUp className="text-green-600" size={20} />
            <span className="text-sm text-gray-600">Margem Lucro</span>
          </div>
          <p className="text-3xl font-bold text-green-600">60%</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-white rounded-lg p-6 shadow-sm border">
          <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
            <Users size={20} />
            Funcionários
          </h3>
          <div className="space-y-3">
            <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
              <div>
                <p className="font-medium text-gray-800">João Silva</p>
                <p className="text-sm text-gray-500">Padeiro</p>
              </div>
              <span className="px-3 py-1 bg-green-100 text-green-700 rounded-full text-sm">Online</span>
            </div>
            <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
              <div>
                <p className="font-medium text-gray-800">Maria Santos</p>
                <p className="text-sm text-gray-500">Caixa</p>
              </div>
              <span className="px-3 py-1 bg-green-100 text-green-700 rounded-full text-sm">Online</span>
            </div>
            <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
              <div>
                <p className="font-medium text-gray-800">Pedro Costa</p>
                <p className="text-sm text-gray-500">Cozinheiro</p>
              </div>
              <span className="px-3 py-1 bg-gray-100 text-gray-700 rounded-full text-sm">Offline</span>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg p-6 shadow-sm border">
          <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
            <TrendingUp size={20} />
            Relatórios
          </h3>
          <div className="space-y-3">
            <button className="w-full text-left p-3 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors">
              <p className="font-medium text-gray-800">Relatório de Vendas</p>
              <p className="text-sm text-gray-500">Último mês</p>
            </button>
            <button className="w-full text-left p-3 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors">
              <p className="font-medium text-gray-800">Relatório de Estoque</p>
              <p className="text-sm text-gray-500">Produtos e movimentações</p>
            </button>
            <button className="w-full text-left p-3 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors">
              <p className="font-medium text-gray-800">Relatório CMV</p>
              <p className="text-sm text-gray-500">Custo da mercadoria vendida</p>
            </button>
          </div>
        </div>
      </div>
    </div>
  );

  const renderLayoutTVCozinha = () => (
    <div className="space-y-6 bg-gray-900 min-h-screen p-6 text-white">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-bold">TV Cozinha</h2>
        <div className="flex gap-4">
          <div className="bg-green-600 px-4 py-2 rounded-lg">
            <p className="text-sm">Pedidos Pendentes</p>
            <p className="text-2xl font-bold">{stats.pedidosPendentes}</p>
          </div>
          <div className="bg-blue-600 px-4 py-2 rounded-lg">
            <p className="text-sm">Vendas Hoje</p>
            <p className="text-2xl font-bold">{stats.vendasHoje}</p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-gray-800 rounded-lg p-6">
          <h3 className="text-xl font-semibold mb-4 text-yellow-400">Pedidos em Preparo</h3>
          <div className="space-y-4">
            <div className="bg-gray-700 p-4 rounded-lg border-l-4 border-yellow-400">
              <div className="flex justify-between items-start mb-2">
                <p className="font-semibold">#1234</p>
                <span className="text-yellow-400 text-sm">Há 5 min</span>
              </div>
              <p className="text-gray-300">2x Pão Francês, 1x Pão de Queijo</p>
            </div>
            <div className="bg-gray-700 p-4 rounded-lg border-l-4 border-green-400">
              <div className="flex justify-between items-start mb-2">
                <p className="font-semibold">#1235</p>
                <span className="text-green-400 text-sm">Há 2 min</span>
              </div>
              <p className="text-gray-300">1x Bolo de Chocolate, 2x Café</p>
            </div>
          </div>
        </div>

        <div className="bg-gray-800 rounded-lg p-6">
          <h3 className="text-xl font-semibold mb-4 text-green-400">Produção em Andamento</h3>
          <div className="space-y-4">
            <div className="bg-gray-700 p-4 rounded-lg">
              <div className="flex justify-between items-center mb-2">
                <p className="font-semibold">Pão Francês</p>
                <span className="text-green-400">85%</span>
              </div>
              <div className="w-full bg-gray-600 rounded-full h-2">
                <div className="bg-green-500 h-2 rounded-full" style={{ width: '85%' }}></div>
              </div>
            </div>
            <div className="bg-gray-700 p-4 rounded-lg">
              <div className="flex justify-between items-center mb-2">
                <p className="font-semibold">Pão de Queijo</p>
                <span className="text-yellow-400">60%</span>
              </div>
              <div className="w-full bg-gray-600 rounded-full h-2">
                <div className="bg-yellow-500 h-2 rounded-full" style={{ width: '60%' }}></div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );

  const renderLayoutMaquininha = () => {
    const mesas = Array.from({ length: 20 }, (_, i) => ({
      id: i + 1,
      numero: i + 1,
      status: i < 8 ? 'livre' : i < 16 ? 'ocupada' : 'fechando'
    }));

    const getStatusColor = (status) => {
      switch (status) {
        case 'livre':
          return 'bg-green-100 border-green-300 text-green-700';
        case 'ocupada':
          return 'bg-red-100 border-red-300 text-red-700';
        case 'fechando':
          return 'bg-yellow-100 border-yellow-300 text-yellow-700';
        default:
          return 'bg-gray-100 border-gray-300 text-gray-700';
      }
    };

    return (
      <div className="space-y-4">
        <div className="bg-white rounded-xl p-6 shadow-sm border">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold flex items-center gap-2">
              <Tablet size={20} />
              Maquininha Garçon - Android
            </h3>
            <div className="flex items-center gap-2 text-sm text-gray-500">
              <Smartphone size={16} />
              Dispositivo Móvel
            </div>
          </div>

          <div className="grid grid-cols-4 md:grid-cols-5 lg:grid-cols-6 xl:grid-cols-8 gap-3">
            {mesas.map((mesa) => (
              <div
                key={mesa.id}
                className={`${getStatusColor(mesa.status)} border-2 rounded-lg p-4 text-center cursor-pointer hover:shadow-lg transition-all`}
              >
                <Table size={24} className="mx-auto mb-1" />
                <p className="text-lg font-bold mb-1">Mesa {mesa.numero}</p>
                <p className="text-xs capitalize">{mesa.status}</p>
              </div>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="bg-white rounded-lg p-4 shadow-sm border">
            <div className="flex items-center gap-3 mb-2">
              <Users className="text-green-600" size={20} />
              <h3 className="text-gray-600 text-sm font-medium">Mesas Livres</h3>
            </div>
            <p className="text-3xl font-bold text-gray-800">{mesas.filter(m => m.status === 'livre').length}</p>
          </div>

          <div className="bg-white rounded-lg p-4 shadow-sm border">
            <div className="flex items-center gap-3 mb-2">
              <Users className="text-red-600" size={20} />
              <h3 className="text-gray-600 text-sm font-medium">Mesas Ocupadas</h3>
            </div>
            <p className="text-3xl font-bold text-gray-800">{mesas.filter(m => m.status === 'ocupada').length}</p>
          </div>

          <div className="bg-white rounded-lg p-4 shadow-sm border">
            <div className="flex items-center gap-3 mb-2">
              <Printer className="text-purple-600" size={20} />
              <h3 className="text-gray-600 text-sm font-medium">Suporte Impressão</h3>
            </div>
            <p className="text-3xl font-bold text-green-600">✓</p>
          </div>
        </div>

        <div className="bg-white rounded-xl p-6 shadow-sm border">
          <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
            <Smartphone size={20} />
            Características do Dispositivo
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <div className="flex items-center gap-2 text-sm">
                <Check className="text-green-600" size={16} />
                <span>Sistema Android</span>
              </div>
              <div className="flex items-center gap-2 text-sm">
                <Check className="text-green-600" size={16} />
                <span>Tela Touch</span>
              </div>
              <div className="flex items-center gap-2 text-sm">
                <Check className="text-green-600" size={16} />
                <span>Impressão de Nota Fiscal</span>
              </div>
            </div>
            <div className="space-y-2">
              <div className="flex items-center gap-2 text-sm">
                <Check className="text-green-600" size={16} />
                <span>Conectividade Wi-Fi/4G</span>
              </div>
              <div className="flex items-center gap-2 text-sm">
                <Check className="text-green-600" size={16} />
                <span>Bateria de Longa Duração</span>
              </div>
              <div className="flex items-center gap-2 text-sm">
                <Check className="text-green-600" size={16} />
                <span>Leitor de Código de Barras</span>
              </div>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl p-6 shadow-sm border">
          <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
            <ShoppingCart size={20} />
            Exemplo de Conta Aberta
          </h3>
          <div className="bg-gray-50 rounded-lg p-4">
            <div className="flex justify-between items-center mb-4">
              <div>
                <h4 className="font-semibold">Mesa 5</h4>
                <p className="text-sm text-gray-500">Garçom: João Silva</p>
              </div>
              <div className="text-right">
                <p className="text-sm text-gray-500">Abertura: 14:30</p>
                <p className="font-bold text-primary-600">R$ 45,50</p>
              </div>
            </div>
            <div className="space-y-2">
              <div className="flex justify-between text-sm">
                <span>Pão Francês x10</span>
                <span>R$ 5,00</span>
              </div>
              <div className="flex justify-between text-sm">
                <span>Café x2</span>
                <span>R$ 4,00</span>
              </div>
              <div className="flex justify-between text-sm">
                <span>Bolo de Chocolate x1</span>
                <span>R$ 25,00</span>
              </div>
              <div className="flex justify-between text-sm">
                <span>Sonho x3</span>
                <span>R$ 9,00</span>
              </div>
              <div className="flex justify-between text-sm">
                <span>Croissant x1</span>
                <span>R$ 4,50</span>
              </div>
            </div>
            <div className="border-t mt-4 pt-4">
              <div className="flex justify-between">
                <span className="text-gray-600">Subtotal:</span>
                <span className="font-medium">R$ 45,50</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Serviço (10%):</span>
                <span className="font-medium">R$ 4,55</span>
              </div>
              <div className="flex justify-between font-bold text-lg">
                <span>Total:</span>
                <span className="text-primary-600">R$ 50,05</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  };

  const renderLayout = () => {
    switch (computador.tipo) {
      case 'caixa':
        return renderLayoutCaixa();
      case 'estoque':
        return renderLayoutEstoque();
      case 'adm':
        return renderLayoutADM();
      case 'tv_cozinha':
        return renderLayoutTVCozinha();
      case 'maquininha':
        return renderLayoutMaquininha();
      default:
        return <p className="text-gray-500">Tipo de computador não suportado</p>;
    }
  };

  return (
    <div className="min-h-screen bg-gray-100">
      <div className="bg-white shadow-sm border-b px-6 py-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <button
              onClick={onBack}
              className="flex items-center gap-2 text-gray-600 hover:text-gray-800 transition-colors"
            >
              <ArrowLeft size={20} />
              Voltar
            </button>
            <div className="h-6 w-px bg-gray-300"></div>
            <div>
              <h1 className="text-xl font-bold text-gray-800">Simulação: {computador.nome}</h1>
              <p className="text-sm text-gray-500">Tipo: {getTipoLabel(computador.tipo)} | IP: {computador.ip}</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Monitor size={20} className="text-gray-500" />
            <span className="text-sm text-gray-500">Modo Simulação</span>
          </div>
        </div>
      </div>

      <div className="p-6">
        {renderLayout()}
      </div>
    </div>
  );
}

export default SimulacaoLayout;
