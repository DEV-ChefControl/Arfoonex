import { useState, useEffect } from 'react';
import { dbService } from '../db/indexedDB';
import { TrendingUp, Users, DollarSign, Clock, Award, Star, Target } from 'lucide-react';

function Garcon() {
  const [garcons, setGarcons] = useState([]);
  const [vendas, setVendas] = useState([]);
  const [periodo, setPeriodo] = useState('hoje');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadData();
  }, [periodo]);

  const loadData = async () => {
    setLoading(true);
    try {
      const [garconsData, vendasData] = await Promise.all([
        dbService.getAll('funcionarios'),
        dbService.getAll('vendas')
      ]);

      const garconsFiltrados = garconsData.filter(f => f.cargo === 'Garçom');
      setGarcons(garconsFiltrados);
      setVendas(vendasData);
    } catch (error) {
      console.error('Erro ao carregar dados:', error);
    } finally {
      setLoading(false);
    }
  };

  const calcularEstatisticasGarcom = (garcom) => {
    const vendasGarcom = vendas.filter(v => v.garcomId === garcom.id);

    const vendasHoje = vendasGarcom.filter(v => {
      const hoje = new Date().toISOString().split('T')[0];
      return v.createdAt?.startsWith(hoje);
    });

    const vendasMes = vendasGarcom.filter(v => {
      const dataVenda = new Date(v.createdAt);
      const hoje = new Date();
      return dataVenda.getMonth() === hoje.getMonth() && dataVenda.getFullYear() === hoje.getFullYear();
    });

    const totalVendasHoje = vendasHoje.reduce((sum, v) => sum + (v.total || 0), 0);
    const totalVendasMes = vendasMes.reduce((sum, v) => sum + (v.total || 0), 0);
    const comissaoHoje = totalVendasHoje * 0.1;
    const comissaoMes = totalVendasMes * 0.1;

    return {
      vendasHoje: vendasHoje.length,
      vendasMes: vendasMes.length,
      totalVendasHoje,
      totalVendasMes,
      comissaoHoje,
      comissaoMes,
      ticketMedio: vendasHoje.length > 0 ? totalVendasHoje / vendasHoje.length : 0
    };
  };

  const getRanking = () => {
    return garcons
      .map(garcom => ({
        ...garcom,
        stats: calcularEstatisticasGarcom(garcom)
      }))
      .sort((a, b) => b.stats.totalVendasMes - a.stats.totalVendasMes)
      .map((garcom, index) => ({
        ...garcom,
        posicao: index + 1
      }));
  };

  const getEstatisticasGerais = () => {
    const ranking = getRanking();
    const totalVendasHoje = ranking.reduce((sum, g) => sum + g.stats.totalVendasHoje, 0);
    const totalVendasMes = ranking.reduce((sum, g) => sum + g.stats.totalVendasMes, 0);
    const totalPedidosHoje = ranking.reduce((sum, g) => sum + g.stats.vendasHoje, 0);
    const totalPedidosMes = ranking.reduce((sum, g) => sum + g.stats.vendasMes, 0);

    return {
      totalVendasHoje,
      totalVendasMes,
      totalPedidosHoje,
      totalPedidosMes,
      ticketMedioHoje: totalPedidosHoje > 0 ? totalVendasHoje / totalPedidosHoje : 0,
      ticketMedioMes: totalPedidosMes > 0 ? totalVendasMes / totalPedidosMes : 0
    };
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-screen">
        <div className="text-gray-500">Carregando...</div>
      </div>
    );
  }

  const ranking = getRanking();
  const estatisticasGerais = getEstatisticasGerais();

  return (
    <div className="p-8">
      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-3xl font-bold text-gray-800">Performance dos Garçons</h1>
          <p className="text-gray-500 mt-1">Acompanhe o desempenho da equipe</p>
        </div>
        <div className="flex gap-2">
          <select
            value={periodo}
            onChange={(e) => setPeriodo(e.target.value)}
            className="px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
          >
            <option value="hoje">Hoje</option>
            <option value="semana">Esta Semana</option>
            <option value="mes">Este Mês</option>
          </select>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
        <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-100">
          <div className="flex items-center gap-3 mb-2">
            <DollarSign className="text-green-600" size={24} />
            <h3 className="text-gray-500 text-sm font-medium">Vendas Hoje</h3>
          </div>
          <p className="text-3xl font-bold text-gray-800">R$ {estatisticasGerais.totalVendasHoje.toFixed(2)}</p>
        </div>

        <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-100">
          <div className="flex items-center gap-3 mb-2">
            <Users className="text-blue-600" size={24} />
            <h3 className="text-gray-500 text-sm font-medium">Pedidos Hoje</h3>
          </div>
          <p className="text-3xl font-bold text-gray-800">{estatisticasGerais.totalPedidosHoje}</p>
        </div>

        <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-100">
          <div className="flex items-center gap-3 mb-2">
            <DollarSign className="text-purple-600" size={24} />
            <h3 className="text-gray-500 text-sm font-medium">Vendas Mês</h3>
          </div>
          <p className="text-3xl font-bold text-gray-800">R$ {estatisticasGerais.totalVendasMes.toFixed(2)}</p>
        </div>

        <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-100">
          <div className="flex items-center gap-3 mb-2">
            <TrendingUp className="text-orange-600" size={24} />
            <h3 className="text-gray-500 text-sm font-medium">Ticket Médio</h3>
          </div>
          <p className="text-3xl font-bold text-gray-800">R$ {estatisticasGerais.ticketMedioHoje.toFixed(2)}</p>
        </div>
      </div>

      <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-100 mb-8">
        <h2 className="text-xl font-semibold mb-6 flex items-center gap-2">
          <Award className="text-yellow-600" size={24} />
          Ranking de Performance
        </h2>

        <div className="space-y-4">
          {ranking.map((garcom) => (
            <div
              key={garcom.id}
              className={`flex items-center justify-between p-4 rounded-lg border-2 transition-all ${
                garcom.posicao === 1
                  ? 'border-yellow-400 bg-yellow-50'
                  : garcom.posicao === 2
                  ? 'border-gray-300 bg-gray-50'
                  : garcom.posicao === 3
                  ? 'border-orange-300 bg-orange-50'
                  : 'border-gray-200 bg-white'
              }`}
            >
              <div className="flex items-center gap-4">
                <div
                  className={`w-12 h-12 rounded-full flex items-center justify-center font-bold text-xl ${
                    garcom.posicao === 1
                      ? 'bg-yellow-400 text-white'
                      : garcom.posicao === 2
                      ? 'bg-gray-400 text-white'
                      : garcom.posicao === 3
                      ? 'bg-orange-400 text-white'
                      : 'bg-gray-200 text-gray-600'
                  }`}
                >
                  {garcom.posicao}
                </div>
                <div>
                  <h3 className="font-semibold text-gray-800">{garcom.nome}</h3>
                  <p className="text-sm text-gray-500">{garcom.telefone || 'Sem telefone'}</p>
                </div>
              </div>

              <div className="flex items-center gap-8">
                <div className="text-center">
                  <p className="text-sm text-gray-500 mb-1">Vendas Hoje</p>
                  <p className="font-bold text-gray-800">{garcom.stats.vendasHoje}</p>
                </div>
                <div className="text-center">
                  <p className="text-sm text-gray-500 mb-1">Total Hoje</p>
                  <p className="font-bold text-green-600">R$ {garcom.stats.totalVendasHoje.toFixed(2)}</p>
                </div>
                <div className="text-center">
                  <p className="text-sm text-gray-500 mb-1">Comissão</p>
                  <p className="font-bold text-purple-600">R$ {garcom.stats.comissaoHoje.toFixed(2)}</p>
                </div>
                <div className="text-center">
                  <p className="text-sm text-gray-500 mb-1">Ticket Médio</p>
                  <p className="font-bold text-blue-600">R$ {garcom.stats.ticketMedio.toFixed(2)}</p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-100">
        <h2 className="text-xl font-semibold mb-6 flex items-center gap-2">
          <Star className="text-purple-600" size={24} />
          Detalhes por Garçom
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {ranking.map((garcom) => (
            <div key={garcom.id} className="border rounded-lg p-4 hover:shadow-md transition-shadow">
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-primary-100 rounded-full flex items-center justify-center">
                    <Users className="text-primary-600" size={20} />
                  </div>
                  <div>
                    <h3 className="font-semibold">{garcom.nome}</h3>
                    <p className="text-sm text-gray-500">Posição #{garcom.posicao}</p>
                  </div>
                </div>
                {garcom.posicao === 1 && <Star className="text-yellow-500" size={20} />}
              </div>

              <div className="space-y-2">
                <div className="flex justify-between text-sm">
                  <span className="text-gray-600">Vendas Hoje:</span>
                  <span className="font-medium">{garcom.stats.vendasHoje}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-gray-600">Vendas Mês:</span>
                  <span className="font-medium">{garcom.stats.vendasMes}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-gray-600">Total Hoje:</span>
                  <span className="font-medium text-green-600">R$ {garcom.stats.totalVendasHoje.toFixed(2)}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-gray-600">Total Mês:</span>
                  <span className="font-medium text-green-600">R$ {garcom.stats.totalVendasMes.toFixed(2)}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-gray-600">Comissão Hoje:</span>
                  <span className="font-medium text-purple-600">R$ {garcom.stats.comissaoHoje.toFixed(2)}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-gray-600">Comissão Mês:</span>
                  <span className="font-medium text-purple-600">R$ {garcom.stats.comissaoMes.toFixed(2)}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-gray-600">Ticket Médio:</span>
                  <span className="font-medium text-blue-600">R$ {garcom.stats.ticketMedio.toFixed(2)}</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export default Garcon;
