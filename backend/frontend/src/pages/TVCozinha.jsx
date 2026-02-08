import { useState, useEffect } from 'react';
import { dbService } from '../db/indexedDB';
import { Clock, CheckCircle2, ChefHat, Flame } from 'lucide-react';

function TVCozinha() {
  const [pedidos, setPedidos] = useState([]);
  const [producoes, setProducoes] = useState([]);

  useEffect(() => {
    loadData();
    const interval = setInterval(loadData, 5000);
    return () => clearInterval(interval);
  }, []);

  const loadData = async () => {
    const [pedidosData, producoesData] = await Promise.all([
      dbService.getAll('pedidos'),
      dbService.getAll('producoes')
    ]);
    setPedidos(pedidosData.filter(p => p.status !== 'entregue' && p.status !== 'cancelado').sort((a, b) => new Date(a.createdAt) - new Date(b.createdAt)));
    setProducoes(producoesData.filter(p => p.status !== 'concluida').sort((a, b) => new Date(a.createdAt) - new Date(b.createdAt)));
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'pendente': return 'bg-yellow-500';
      case 'preparando': return 'bg-blue-500';
      case 'pronto': return 'bg-green-500';
      case 'em_andamento': return 'bg-orange-500';
      case 'pausada': return 'bg-yellow-500';
      default: return 'bg-gray-500';
    }
  };

  return (
    <div className="min-h-screen bg-gray-900 text-white p-8">
      <div className="max-w-7xl mx-auto">
        <div className="flex items-center justify-between mb-8">
          <h1 className="text-4xl font-bold flex items-center gap-3">
            <ChefHat size={48} />
            TV COZINHA
          </h1>
          <div className="text-2xl">
            {new Date().toLocaleString('pt-BR')}
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          <div>
            <h2 className="text-2xl font-bold mb-6 flex items-center gap-2">
              <Clock size={32} />
              PEDIDOS EM ANDAMENTO
            </h2>
            <div className="space-y-4">
              {pedidos.length === 0 ? (
                <div className="bg-gray-800 rounded-xl p-8 text-center text-gray-400">
                  <p className="text-xl">Nenhum pedido pendente</p>
                </div>
              ) : (
                pedidos.map((pedido) => (
                  <div key={pedido.id} className="bg-gray-800 rounded-xl p-6 border-l-4 border-yellow-500">
                    <div className="flex justify-between items-start mb-4">
                      <div>
                        <h3 className="text-2xl font-bold mb-2">{pedido.cliente}</h3>
                        <p className="text-gray-400">
                          {new Date(pedido.createdAt).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })}
                        </p>
                      </div>
                      <div className={`${getStatusColor(pedido.status)} px-4 py-2 rounded-full text-sm font-bold uppercase`}>
                        {pedido.status}
                      </div>
                    </div>
                    <div className="space-y-2 mb-4">
                      {pedido.itens.map((item, index) => (
                        <div key={index} className="flex items-center gap-2 text-lg">
                          <span className="w-2 h-2 bg-primary-500 rounded-full"></span>
                          {item}
                        </div>
                      ))}
                    </div>
                    {pedido.observacoes && (
                      <div className="bg-gray-700 p-3 rounded-lg">
                        <p className="text-yellow-400 font-medium">Obs: {pedido.observacoes}</p>
                      </div>
                    )}
                  </div>
                ))
              )}
            </div>
          </div>

          <div>
            <h2 className="text-2xl font-bold mb-6 flex items-center gap-2">
              <Flame size={32} />
              PRODUÇÕES EM ANDAMENTO
            </h2>
            <div className="space-y-4">
              {producoes.length === 0 ? (
                <div className="bg-gray-800 rounded-xl p-8 text-center text-gray-400">
                  <p className="text-xl">Nenhuma produção em andamento</p>
                </div>
              ) : (
                producoes.map((producao) => (
                  <div key={producao.id} className="bg-gray-800 rounded-xl p-6 border-l-4 border-orange-500">
                    <div className="flex justify-between items-start mb-4">
                      <div>
                        <h3 className="text-2xl font-bold mb-2">{producao.receitaNome}</h3>
                        <p className="text-gray-400">
                          Início: {new Date(producao.inicio).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })}
                        </p>
                      </div>
                      <div className={`${getStatusColor(producao.status)} px-4 py-2 rounded-full text-sm font-bold uppercase`}>
                        {producao.status.replace('_', ' ')}
                      </div>
                    </div>
                    {producao.status === 'em_andamento' && (
                      <div className="bg-orange-500/20 p-4 rounded-lg">
                        <p className="text-orange-400 font-medium">🔥 Em produção</p>
                      </div>
                    )}
                  </div>
                ))
              )}
            </div>
          </div>
        </div>

        <div className="mt-8 bg-gray-800 rounded-xl p-6">
          <div className="grid grid-cols-3 gap-6 text-center">
            <div>
              <p className="text-gray-400 mb-2">Pedidos Pendentes</p>
              <p className="text-5xl font-bold text-yellow-500">
                {pedidos.filter(p => p.status === 'pendente').length}
              </p>
            </div>
            <div>
              <p className="text-gray-400 mb-2">Em Preparo</p>
              <p className="text-5xl font-bold text-blue-500">
                {pedidos.filter(p => p.status === 'preparando').length}
              </p>
            </div>
            <div>
              <p className="text-gray-400 mb-2">Prontos</p>
              <p className="text-5xl font-bold text-green-500">
                {pedidos.filter(p => p.status === 'pronto').length}
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default TVCozinha;
