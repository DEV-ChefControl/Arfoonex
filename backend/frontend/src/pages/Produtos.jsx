import { useState, useEffect } from 'react';
import { dbService } from '../db/indexedDB';
import { ShoppingBag, TrendingUp, TrendingDown, AlertCircle, CheckCircle, Search, Package } from 'lucide-react';

function Produtos() {
  const [produtos, setProdutos] = useState([]);
  const [vendas, setVendas] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [filtroFluxo, setFiltroFluxo] = useState('todos');

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    const [produtosData, vendasData] = await Promise.all([
      dbService.getAll('produtos'),
      dbService.getAll('vendas')
    ]);
    setProdutos(produtosData);
    setVendas(vendasData);
  };

  const calcularFluxoSaida = (produto) => {
    const vendasProduto = vendas.filter(v => 
      v.itens && v.itens.some(item => item.id === produto.id || item.nome === produto.nome)
    );

    const vendasUltimos7Dias = vendasProduto.filter(v => {
      const dataVenda = new Date(v.createdAt);
      const hoje = new Date();
      const diffDias = Math.floor((hoje - dataVenda) / (1000 * 60 * 60 * 24));
      return diffDias <= 7;
    });

    const vendasUltimos30Dias = vendasProduto.filter(v => {
      const dataVenda = new Date(v.createdAt);
      const hoje = new Date();
      const diffDias = Math.floor((hoje - dataVenda) / (1000 * 60 * 60 * 24));
      return diffDias <= 30;
    });

    const quantidadeVendida7Dias = vendasUltimos7Dias.reduce((sum, v) => {
      const item = v.itens.find(i => i.id === produto.id || i.nome === produto.nome);
      return sum + (item?.quantidade || 1);
    }, 0);

    const quantidadeVendida30Dias = vendasUltimos30Dias.reduce((sum, v) => {
      const item = v.itens.find(i => i.id === produto.id || i.nome === produto.nome);
      return sum + (item?.quantidade || 1);
    }, 0);

    const mediaDiaria = quantidadeVendida30Dias / 30;
    const diasEstoque = produto.quantidade > 0 ? Math.floor(produto.quantidade / Math.max(mediaDiaria, 1)) : 0;

    let status = 'bom';
    let statusText = 'Fluxo Bom';
    let statusColor = 'text-green-600';
    let statusBg = 'bg-green-100';

    if (quantidadeVendida7Dias === 0 && produto.quantidade > 10) {
      status = 'ruim';
      statusText = 'Fluxo Ruim';
      statusColor = 'text-red-600';
      statusBg = 'bg-red-100';
    } else if (quantidadeVendida7Dias < 3 && produto.quantidade > 20) {
      status = 'atencao';
      statusText = 'Atenção';
      statusColor = 'text-yellow-600';
      statusBg = 'bg-yellow-100';
    } else if (diasEstoque < 7 && mediaDiaria > 0) {
      status = 'atencao';
      statusText = 'Estoque Baixo';
      statusColor = 'text-yellow-600';
      statusBg = 'bg-yellow-100';
    } else if (quantidadeVendida7Dias >= 10) {
      status = 'excelente';
      statusText = 'Fluxo Excelente';
      statusColor = 'text-green-700';
      statusBg = 'bg-green-200';
    }

    return {
      vendas7Dias: quantidadeVendida7Dias,
      vendas30Dias: quantidadeVendida30Dias,
      mediaDiaria,
      diasEstoque,
      status,
      statusText,
      statusColor,
      statusBg
    };
  };

  const produtosComFluxo = produtos.map(produto => ({
    ...produto,
    fluxo: calcularFluxoSaida(produto)
  }));

  const produtosFiltrados = produtosComFluxo.filter(p =>
    p.nome.toLowerCase().includes(searchTerm.toLowerCase()) &&
    (filtroFluxo === 'todos' || p.fluxo.status === filtroFluxo)
  );

  const getStatusIcon = (status) => {
    switch (status) {
      case 'excelente':
        return <TrendingUp size={20} className="text-green-600" />;
      case 'bom':
        return <CheckCircle size={20} className="text-green-600" />;
      case 'atencao':
        return <AlertCircle size={20} className="text-yellow-600" />;
      case 'ruim':
        return <TrendingDown size={20} className="text-red-600" />;
      default:
        return null;
    }
  };

  const estatisticas = {
    total: produtosComFluxo.length,
    excelente: produtosComFluxo.filter(p => p.fluxo.status === 'excelente').length,
    bom: produtosComFluxo.filter(p => p.fluxo.status === 'bom').length,
    atencao: produtosComFluxo.filter(p => p.fluxo.status === 'atencao').length,
    ruim: produtosComFluxo.filter(p => p.fluxo.status === 'ruim').length
  };

  return (
    <div className="p-8">
      <div className="flex justify-between items-center mb-8">
        <h1 className="text-3xl font-bold text-gray-800">Produtos - Análise de Fluxo</h1>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-5 gap-4 mb-8">
        <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-100">
          <div className="flex items-center gap-3 mb-2">
            <ShoppingBag className="text-primary-600" size={24} />
            <h3 className="text-gray-500 text-sm font-medium">Total</h3>
          </div>
          <p className="text-3xl font-bold text-gray-800">{estatisticas.total}</p>
        </div>
        <div className="bg-green-50 rounded-xl shadow-sm p-6 border border-green-200">
          <div className="flex items-center gap-3 mb-2">
            <TrendingUp className="text-green-600" size={24} />
            <h3 className="text-green-700 text-sm font-medium">Excelente</h3>
          </div>
          <p className="text-3xl font-bold text-green-700">{estatisticas.excelente}</p>
        </div>
        <div className="bg-blue-50 rounded-xl shadow-sm p-6 border border-blue-200">
          <div className="flex items-center gap-3 mb-2">
            <CheckCircle className="text-blue-600" size={24} />
            <h3 className="text-blue-700 text-sm font-medium">Bom</h3>
          </div>
          <p className="text-3xl font-bold text-blue-700">{estatisticas.bom}</p>
        </div>
        <div className="bg-yellow-50 rounded-xl shadow-sm p-6 border border-yellow-200">
          <div className="flex items-center gap-3 mb-2">
            <AlertCircle className="text-yellow-600" size={24} />
            <h3 className="text-yellow-700 text-sm font-medium">Atenção</h3>
          </div>
          <p className="text-3xl font-bold text-yellow-700">{estatisticas.atencao}</p>
        </div>
        <div className="bg-red-50 rounded-xl shadow-sm p-6 border border-red-200">
          <div className="flex items-center gap-3 mb-2">
            <TrendingDown className="text-red-600" size={24} />
            <h3 className="text-red-700 text-sm font-medium">Ruim</h3>
          </div>
          <p className="text-3xl font-bold text-red-700">{estatisticas.ruim}</p>
        </div>
      </div>

      <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-100 mb-6">
        <div className="flex gap-4">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={20} />
            <input
              type="text"
              placeholder="Buscar produtos..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-3 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
            />
          </div>
          <select
            value={filtroFluxo}
            onChange={(e) => setFiltroFluxo(e.target.value)}
            className="px-4 py-3 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
          >
            <option value="todos">Todos os Fluxos</option>
            <option value="excelente">Excelente</option>
            <option value="bom">Bom</option>
            <option value="atencao">Atenção</option>
            <option value="ruim">Ruim</option>
          </select>
        </div>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
        <table className="w-full">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-6 py-4 text-left text-sm font-semibold text-gray-600">Produto</th>
              <th className="px-6 py-4 text-left text-sm font-semibold text-gray-600">Categoria</th>
              <th className="px-6 py-4 text-left text-sm font-semibold text-gray-600">Estoque</th>
              <th className="px-6 py-4 text-left text-sm font-semibold text-gray-600">Vendas (7 dias)</th>
              <th className="px-6 py-4 text-left text-sm font-semibold text-gray-600">Vendas (30 dias)</th>
              <th className="px-6 py-4 text-left text-sm font-semibold text-gray-600">Média Diária</th>
              <th className="px-6 py-4 text-left text-sm font-semibold text-gray-600">Dias de Estoque</th>
              <th className="px-6 py-4 text-left text-sm font-semibold text-gray-600">Fluxo</th>
            </tr>
          </thead>
          <tbody>
            {produtosFiltrados.map((produto) => (
              <tr key={produto.id} className="border-t border-gray-100 hover:bg-gray-50">
                <td className="px-6 py-4">
                  <div className="flex items-center gap-3">
                    <div className="p-2 bg-primary-50 rounded-lg">
                      <Package size={20} className="text-primary-600" />
                    </div>
                    <span className="font-medium text-gray-800">{produto.nome}</span>
                  </div>
                </td>
                <td className="px-6 py-4 text-gray-600">{produto.categoria}</td>
                <td className="px-6 py-4 text-gray-600">{produto.quantidade} {produto.unidade}</td>
                <td className="px-6 py-4 text-gray-600">{produto.fluxo.vendas7Dias}</td>
                <td className="px-6 py-4 text-gray-600">{produto.fluxo.vendas30Dias}</td>
                <td className="px-6 py-4 text-gray-600">{produto.fluxo.mediaDiaria.toFixed(1)}</td>
                <td className="px-6 py-4 text-gray-600">{produto.fluxo.diasEstoque} dias</td>
                <td className="px-6 py-4">
                  <div className={`flex items-center gap-2 px-3 py-1 rounded-full ${produto.fluxo.statusBg}`}>
                    {getStatusIcon(produto.fluxo.status)}
                    <span className={`text-sm font-medium ${produto.fluxo.statusColor}`}>
                      {produto.fluxo.statusText}
                    </span>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default Produtos;
