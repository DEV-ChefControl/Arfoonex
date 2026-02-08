import { useState, useEffect } from 'react';
import { dbService } from '../db/indexedDB';
import { Plus, Clock, Flame, CheckCircle2, PlayCircle, PauseCircle } from 'lucide-react';

function Fornada() {
  const [receitas, setReceitas] = useState([]);
  const [producoes, setProducoes] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [formData, setFormData] = useState({
    nome: '',
    ingredientes: '',
    tempoPreparo: 0,
    temperatura: 0,
    rendimento: 0
  });

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    const [receitasData, producoesData] = await Promise.all([
      dbService.getAll('receitas'),
      dbService.getAll('producoes')
    ]);
    setReceitas(receitasData);
    setProducoes(producoesData.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt)));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    await dbService.add('receitas', {
      ...formData,
      ingredientes: formData.ingredientes.split(',').map(i => i.trim())
    });
    setShowModal(false);
    setFormData({ nome: '', ingredientes: '', tempoPreparo: 0, temperatura: 0, rendimento: 0 });
    loadData();
  };

  const iniciarProducao = async (receita) => {
    await dbService.add('producoes', {
      receitaId: receita.id,
      receitaNome: receita.nome,
      status: 'em_andamento',
      inicio: new Date().toISOString(),
      fim: null
    });
    loadData();
  };

  const atualizarProducao = async (id, status) => {
    const producao = producoes.find(p => p.id === id);
    await dbService.update('producoes', {
      ...producao,
      status,
      fim: status === 'concluida' ? new Date().toISOString() : null
    });
    loadData();
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'em_andamento': return 'bg-blue-100 text-blue-800';
      case 'pausada': return 'bg-yellow-100 text-yellow-800';
      case 'concluida': return 'bg-green-100 text-green-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case 'em_andamento': return <PlayCircle size={16} />;
      case 'pausada': return <PauseCircle size={16} />;
      case 'concluida': return <CheckCircle2 size={16} />;
      default: return null;
    }
  };

  return (
    <div className="p-8">
      <div className="flex justify-between items-center mb-8">
        <h1 className="text-3xl font-bold text-gray-800">Fornada</h1>
        <button
          onClick={() => setShowModal(true)}
          className="flex items-center gap-2 bg-primary-600 text-white px-6 py-3 rounded-lg hover:bg-primary-700 transition-colors"
        >
          <Plus size={20} />
          Nova Receita
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <div>
          <h2 className="text-xl font-semibold text-gray-800 mb-4">Receitas</h2>
          <div className="space-y-4">
            {receitas.map((receita) => (
              <div key={receita.id} className="bg-white rounded-xl shadow-sm p-6 border border-gray-100">
                <div className="flex justify-between items-start mb-4">
                  <h3 className="font-semibold text-gray-800 text-lg">{receita.nome}</h3>
                  <button
                    onClick={() => iniciarProducao(receita)}
                    className="flex items-center gap-2 bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 transition-colors text-sm"
                  >
                    <Flame size={16} />
                    Iniciar Produção
                  </button>
                </div>
                <div className="grid grid-cols-3 gap-4 mb-4">
                  <div className="text-center p-3 bg-gray-50 rounded-lg">
                    <Clock className="mx-auto text-primary-600 mb-1" size={20} />
                    <p className="text-sm text-gray-600">{receita.tempoPreparo} min</p>
                  </div>
                  <div className="text-center p-3 bg-gray-50 rounded-lg">
                    <Flame className="mx-auto text-orange-600 mb-1" size={20} />
                    <p className="text-sm text-gray-600">{receita.temperatura}°C</p>
                  </div>
                  <div className="text-center p-3 bg-gray-50 rounded-lg">
                    <CheckCircle2 className="mx-auto text-green-600 mb-1" size={20} />
                    <p className="text-sm text-gray-600">{receita.rendimento} un</p>
                  </div>
                </div>
                <div>
                  <p className="text-sm text-gray-500 mb-2">Ingredientes:</p>
                  <div className="flex flex-wrap gap-2">
                    {receita.ingredientes.map((ing, index) => (
                      <span key={index} className="px-3 py-1 bg-primary-50 text-primary-700 rounded-full text-sm">
                        {ing}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div>
          <h2 className="text-xl font-semibold text-gray-800 mb-4">Produções em Andamento</h2>
          <div className="space-y-4">
            {producoes.map((producao) => (
              <div key={producao.id} className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
                <div className={`p-4 border-b ${getStatusColor(producao.status)}`}>
                  <div className="flex items-center gap-2">
                    {getStatusIcon(producao.status)}
                    <span className="font-semibold capitalize">{producao.status.replace('_', ' ')}</span>
                  </div>
                </div>
                <div className="p-6">
                  <h3 className="font-semibold text-gray-800 text-lg mb-2">{producao.receitaNome}</h3>
                  <div className="space-y-2 text-sm text-gray-600">
                    <p>Início: {new Date(producao.inicio).toLocaleString('pt-BR')}</p>
                    {producao.fim && (
                      <p>Fim: {new Date(producao.fim).toLocaleString('pt-BR')}</p>
                    )}
                  </div>
                  <div className="flex gap-2 mt-4">
                    {producao.status === 'em_andamento' && (
                      <button
                        onClick={() => atualizarProducao(producao.id, 'pausada')}
                        className="flex-1 py-2 bg-yellow-600 text-white rounded-lg hover:bg-yellow-700 transition-colors text-sm font-medium"
                      >
                        Pausar
                      </button>
                    )}
                    {producao.status === 'pausada' && (
                      <button
                        onClick={() => atualizarProducao(producao.id, 'em_andamento')}
                        className="flex-1 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors text-sm font-medium"
                      >
                        Retomar
                      </button>
                    )}
                    {(producao.status === 'em_andamento' || producao.status === 'pausada') && (
                      <button
                        onClick={() => atualizarProducao(producao.id, 'concluida')}
                        className="flex-1 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors text-sm font-medium"
                      >
                        Concluir
                      </button>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {showModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-xl p-8 w-full max-w-md">
            <h2 className="text-2xl font-bold text-gray-800 mb-6">Nova Receita</h2>
            <form onSubmit={handleSubmit}>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Nome da Receita</label>
                  <input
                    type="text"
                    required
                    value={formData.nome}
                    onChange={(e) => setFormData({ ...formData, nome: e.target.value })}
                    className="w-full px-4 py-3 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Ingredientes (separados por vírgula)</label>
                  <input
                    type="text"
                    required
                    value={formData.ingredientes}
                    onChange={(e) => setFormData({ ...formData, ingredientes: e.target.value })}
                    className="w-full px-4 py-3 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
                  />
                </div>
                <div className="grid grid-cols-3 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Tempo (min)</label>
                    <input
                      type="number"
                      required
                      min="0"
                      value={formData.tempoPreparo}
                      onChange={(e) => setFormData({ ...formData, tempoPreparo: parseInt(e.target.value) })}
                      className="w-full px-4 py-3 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Temp. (°C)</label>
                    <input
                      type="number"
                      required
                      min="0"
                      value={formData.temperatura}
                      onChange={(e) => setFormData({ ...formData, temperatura: parseInt(e.target.value) })}
                      className="w-full px-4 py-3 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Rendimento</label>
                    <input
                      type="number"
                      required
                      min="0"
                      value={formData.rendimento}
                      onChange={(e) => setFormData({ ...formData, rendimento: parseInt(e.target.value) })}
                      className="w-full px-4 py-3 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
                    />
                  </div>
                </div>
              </div>
              <div className="flex gap-4 mt-6">
                <button
                  type="button"
                  onClick={() => {
                    setShowModal(false);
                    setFormData({ nome: '', ingredientes: '', tempoPreparo: 0, temperatura: 0, rendimento: 0 });
                  }}
                  className="flex-1 px-4 py-3 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="flex-1 px-4 py-3 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition-colors"
                >
                  Salvar Receita
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default Fornada;
