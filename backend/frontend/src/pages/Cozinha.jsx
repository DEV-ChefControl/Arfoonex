import { useState, useEffect } from 'react';
import { dbService } from '../db/indexedDB';
import { Plus, Clock, CheckCircle2, XCircle, Utensils } from 'lucide-react';

function Cozinha() {
  const [pedidos, setPedidos] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [formData, setFormData] = useState({
    cliente: '',
    itens: '',
    observacoes: ''
  });

  useEffect(() => {
    loadPedidos();
  }, []);

  const loadPedidos = async () => {
    const pedidosData = await dbService.getAll('pedidos');
    setPedidos(pedidosData.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt)));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    await dbService.add('pedidos', {
      ...formData,
      status: 'pendente',
      itens: formData.itens.split(',').map(i => i.trim())
    });
    setShowModal(false);
    setFormData({ cliente: '', itens: '', observacoes: '' });
    loadPedidos();
  };

  const atualizarStatus = async (id, status) => {
    const pedido = pedidos.find(p => p.id === id);
    await dbService.update('pedidos', { ...pedido, status });
    loadPedidos();
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'pendente': return 'bg-yellow-100 text-yellow-800';
      case 'preparando': return 'bg-blue-100 text-blue-800';
      case 'pronto': return 'bg-green-100 text-green-800';
      case 'entregue': return 'bg-gray-100 text-gray-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case 'pendente': return <Clock size={16} />;
      case 'preparando': return <Utensils size={16} />;
      case 'pronto': return <CheckCircle2 size={16} />;
      case 'entregue': return <CheckCircle2 size={16} />;
      default: return null;
    }
  };

  return (
    <div className="p-8">
      <div className="flex justify-between items-center mb-8">
        <h1 className="text-3xl font-bold text-gray-800">Cozinha</h1>
        <button
          onClick={() => setShowModal(true)}
          className="flex items-center gap-2 bg-primary-600 text-white px-6 py-3 rounded-lg hover:bg-primary-700 transition-colors"
        >
          <Plus size={20} />
          Novo Pedido
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {pedidos.map((pedido) => (
          <div key={pedido.id} className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
            <div className={`p-4 border-b ${getStatusColor(pedido.status)}`}>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  {getStatusIcon(pedido.status)}
                  <span className="font-semibold capitalize">{pedido.status}</span>
                </div>
                <span className="text-sm text-gray-600">
                  {new Date(pedido.createdAt).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })}
                </span>
              </div>
            </div>

            <div className="p-6">
              <h3 className="font-semibold text-gray-800 text-lg mb-2">{pedido.cliente}</h3>
              <ul className="space-y-2 mb-4">
                {pedido.itens.map((item, index) => (
                  <li key={index} className="flex items-center gap-2 text-gray-600">
                    <span className="w-2 h-2 bg-primary-500 rounded-full"></span>
                    {item}
                  </li>
                ))}
              </ul>
              {pedido.observacoes && (
                <p className="text-sm text-gray-500 italic mb-4">Obs: {pedido.observacoes}</p>
              )}

              <div className="flex gap-2">
                {pedido.status === 'pendente' && (
                  <button
                    onClick={() => atualizarStatus(pedido.id, 'preparando')}
                    className="flex-1 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors text-sm font-medium"
                  >
                    Iniciar Preparo
                  </button>
                )}
                {pedido.status === 'preparando' && (
                  <button
                    onClick={() => atualizarStatus(pedido.id, 'pronto')}
                    className="flex-1 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors text-sm font-medium"
                  >
                    Marcar Pronto
                  </button>
                )}
                {pedido.status === 'pronto' && (
                  <button
                    onClick={() => atualizarStatus(pedido.id, 'entregue')}
                    className="flex-1 py-2 bg-gray-600 text-white rounded-lg hover:bg-gray-700 transition-colors text-sm font-medium"
                  >
                    Entregar
                  </button>
                )}
                {pedido.status === 'pendente' && (
                  <button
                    onClick={() => atualizarStatus(pedido.id, 'cancelado')}
                    className="py-2 px-4 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors text-sm font-medium"
                  >
                    <XCircle size={16} />
                  </button>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>

      {showModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-xl p-8 w-full max-w-md">
            <h2 className="text-2xl font-bold text-gray-800 mb-6">Novo Pedido</h2>
            <form onSubmit={handleSubmit}>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Cliente</label>
                  <input
                    type="text"
                    required
                    value={formData.cliente}
                    onChange={(e) => setFormData({ ...formData, cliente: e.target.value })}
                    className="w-full px-4 py-3 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Itens (separados por vírgula)</label>
                  <input
                    type="text"
                    required
                    value={formData.itens}
                    onChange={(e) => setFormData({ ...formData, itens: e.target.value })}
                    className="w-full px-4 py-3 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Observações</label>
                  <textarea
                    value={formData.observacoes}
                    onChange={(e) => setFormData({ ...formData, observacoes: e.target.value })}
                    className="w-full px-4 py-3 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
                    rows={3}
                  />
                </div>
              </div>
              <div className="flex gap-4 mt-6">
                <button
                  type="button"
                  onClick={() => {
                    setShowModal(false);
                    setFormData({ cliente: '', itens: '', observacoes: '' });
                  }}
                  className="flex-1 px-4 py-3 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="flex-1 px-4 py-3 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition-colors"
                >
                  Criar Pedido
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default Cozinha;
