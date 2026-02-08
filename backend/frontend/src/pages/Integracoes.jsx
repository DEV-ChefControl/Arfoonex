import { useState, useEffect } from 'react';
import { dbService } from '../db/indexedDB';
import { 
  Smartphone, 
  Store, 
  Truck, 
  Plus, 
  Edit, 
  Trash2, 
  CheckCircle, 
  XCircle, 
  Clock,
  Search,
  Filter,
  MoreVertical
} from 'lucide-react';

function Integracoes() {
  const [plataformas, setPlataformas] = useState([]);
  const [pedidos, setPedidos] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [editingPlataforma, setEditingPlataforma] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [filtroStatus, setFiltroStatus] = useState('todos');
  const [formData, setFormData] = useState({
    nome: '',
    tipo: 'ifood',
    status: 'ativo',
    apiKey: '',
    taxas: 0
  });

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    const [plataformasData, pedidosData] = await Promise.all([
      dbService.getAll('plataformas'),
      dbService.getAll('pedidos_entrega')
    ]);
    setPlataformas(plataformasData);
    setPedidos(pedidosData);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (editingPlataforma) {
      await dbService.update('plataformas', { ...formData, id: editingPlataforma.id });
    } else {
      await dbService.add('plataformas', formData);
    }
    setShowModal(false);
    setEditingPlataforma(null);
    setFormData({ nome: '', tipo: 'ifood', status: 'ativo', apiKey: '', taxas: 0 });
    loadData();
  };

  const handleEdit = (plataforma) => {
    setEditingPlataforma(plataforma);
    setFormData(plataforma);
    setShowModal(true);
  };

  const handleDelete = async (id) => {
    if (window.confirm('Tem certeza que deseja excluir esta integração?')) {
      await dbService.delete('plataformas', id);
      loadData();
    }
  };

  const handleStatusChange = async (plataforma) => {
    const novoStatus = plataforma.status === 'ativo' ? 'inativo' : 'ativo';
    await dbService.update('plataformas', { ...plataforma, status: novoStatus });
    loadData();
  };

  const plataformasFiltradas = plataformas.filter(p =>
    p.nome.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const pedidosFiltrados = pedidos.filter(p =>
    filtroStatus === 'todos' || p.status === filtroStatus
  );

  const getStatusIcon = (status) => {
    switch (status) {
      case 'ativo':
      case 'concluido':
        return <CheckCircle size={20} className="text-green-600" />;
      case 'inativo':
      case 'cancelado':
        return <XCircle size={20} className="text-red-600" />;
      case 'pendente':
        return <Clock size={20} className="text-yellow-600" />;
      default:
        return <Clock size={20} className="text-gray-600" />;
    }
  };

  const getTipoIcon = (tipo) => {
    switch (tipo) {
      case 'ifood':
        return <Smartphone size={20} className="text-red-600" />;
      case 'propria':
        return <Store size={20} className="text-blue-600" />;
      case 'outros':
        return <Truck size={20} className="text-purple-600" />;
      default:
        return <Smartphone size={20} className="text-gray-600" />;
    }
  };

  const estatisticas = {
    total: plataformas.length,
    ativos: plataformas.filter(p => p.status === 'ativo').length,
    inativos: plataformas.filter(p => p.status === 'inativo').length,
    pedidosHoje: pedidos.filter(p => {
      const hoje = new Date().toDateString();
      return new Date(p.createdAt).toDateString() === hoje;
    }).length
  };

  return (
    <div className="p-8">
      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-3xl font-bold text-gray-800">Integrações de Entregas</h1>
          <p className="text-gray-600 mt-1">Gerencie plataformas de delivery e pedidos externos</p>
        </div>
        <button
          onClick={() => setShowModal(true)}
          className="flex items-center gap-2 bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700 transition-colors"
        >
          <Plus size={20} />
          Nova Integração
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
        <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-100">
          <div className="flex items-center gap-3 mb-2">
            <Smartphone className="text-blue-600" size={24} />
            <h3 className="text-gray-500 text-sm font-medium">Total</h3>
          </div>
          <p className="text-3xl font-bold text-gray-800">{estatisticas.total}</p>
        </div>
        <div className="bg-green-50 rounded-xl shadow-sm p-6 border border-green-200">
          <div className="flex items-center gap-3 mb-2">
            <CheckCircle className="text-green-600" size={24} />
            <h3 className="text-green-700 text-sm font-medium">Ativos</h3>
          </div>
          <p className="text-3xl font-bold text-green-700">{estatisticas.ativos}</p>
        </div>
        <div className="bg-red-50 rounded-xl shadow-sm p-6 border border-red-200">
          <div className="flex items-center gap-3 mb-2">
            <XCircle className="text-red-600" size={24} />
            <h3 className="text-red-700 text-sm font-medium">Inativos</h3>
          </div>
          <p className="text-3xl font-bold text-red-700">{estatisticas.inativos}</p>
        </div>
        <div className="bg-purple-50 rounded-xl shadow-sm p-6 border border-purple-200">
          <div className="flex items-center gap-3 mb-2">
            <Truck className="text-purple-600" size={24} />
            <h3 className="text-purple-700 text-sm font-medium">Pedidos Hoje</h3>
          </div>
          <p className="text-3xl font-bold text-purple-700">{estatisticas.pedidosHoje}</p>
        </div>
      </div>

      <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-100 mb-6">
        <h2 className="text-xl font-bold text-gray-800 mb-4">Plataformas Integradas</h2>
        <div className="relative mb-4">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={20} />
          <input
            type="text"
            placeholder="Buscar integrações..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-4 py-3 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {plataformasFiltradas.map((plataforma) => (
            <div
              key={plataforma.id}
              className="border border-gray-200 rounded-xl p-4 hover:shadow-md transition-shadow"
            >
              <div className="flex items-start justify-between mb-3">
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-blue-50 rounded-lg">
                    {getTipoIcon(plataforma.tipo)}
                  </div>
                  <div>
                    <h3 className="font-semibold text-gray-800">{plataforma.nome}</h3>
                    <p className="text-sm text-gray-500 capitalize">{plataforma.tipo}</p>
                  </div>
                </div>
                <button
                  onClick={() => handleStatusChange(plataforma)}
                  className={`p-2 rounded-lg transition-colors ${
                    plataforma.status === 'ativo' 
                      ? 'text-green-600 bg-green-50 hover:bg-green-100' 
                      : 'text-red-600 bg-red-50 hover:bg-red-100'
                  }`}
                >
                  {getStatusIcon(plataforma.status)}
                </button>
              </div>
              <div className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-gray-500">Status:</span>
                  <span className={`font-medium ${
                    plataforma.status === 'ativo' ? 'text-green-600' : 'text-red-600'
                  }`}>
                    {plataforma.status === 'ativo' ? 'Ativo' : 'Inativo'}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-500">Taxas:</span>
                  <span className="font-medium text-gray-700">{plataforma.taxas}%</span>
                </div>
              </div>
              <div className="flex gap-2 mt-4 pt-4 border-t border-gray-100">
                <button
                  onClick={() => handleEdit(plataforma)}
                  className="flex-1 flex items-center justify-center gap-2 px-3 py-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                >
                  <Edit size={16} />
                  Editar
                </button>
                <button
                  onClick={() => handleDelete(plataforma.id)}
                  className="flex-1 flex items-center justify-center gap-2 px-3 py-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                >
                  <Trash2 size={16} />
                  Excluir
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-100">
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-xl font-bold text-gray-800">Pedidos de Entrega</h2>
          <div className="flex gap-2">
            <select
              value={filtroStatus}
              onChange={(e) => setFiltroStatus(e.target.value)}
              className="px-4 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="todos">Todos os Status</option>
              <option value="pendente">Pendente</option>
              <option value="concluido">Concluído</option>
              <option value="cancelado">Cancelado</option>
            </select>
          </div>
        </div>
        <div className="space-y-3">
          {pedidosFiltrados.length === 0 ? (
            <div className="text-center py-8 text-gray-500">
              Nenhum pedido de entrega encontrado
            </div>
          ) : (
            pedidosFiltrados.map((pedido) => (
              <div
                key={pedido.id}
                className="flex items-center justify-between p-4 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors"
              >
                <div className="flex items-center gap-4">
                  <div className="p-2 bg-purple-50 rounded-lg">
                    {getStatusIcon(pedido.status)}
                  </div>
                  <div>
                    <h3 className="font-semibold text-gray-800">{pedido.cliente || 'Cliente não informado'}</h3>
                    <p className="text-sm text-gray-500">
                      {pedido.plataforma} • {new Date(pedido.createdAt).toLocaleString('pt-BR')}
                    </p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="font-bold text-gray-800">R$ {pedido.valor?.toFixed(2) || '0.00'}</p>
                  <p className="text-sm text-gray-500 capitalize">{pedido.status}</p>
                </div>
              </div>
            ))
          )}
        </div>
      </div>

      {showModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl p-8 w-full max-w-md max-h-[90vh] flex flex-col">
            <h2 className="text-2xl font-bold text-gray-800 mb-6">
              {editingPlataforma ? 'Editar Integração' : 'Nova Integração'}
            </h2>
            <form onSubmit={handleSubmit} className="flex flex-col flex-1 min-h-0">
              <div className="space-y-4 overflow-y-auto flex-1 pr-2">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Nome da Integração</label>
                  <input
                    type="text"
                    required
                    value={formData.nome}
                    onChange={(e) => setFormData({ ...formData, nome: e.target.value })}
                    className="w-full px-4 py-3 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    placeholder="Ex: iFood, Rappi, WhatsApp"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Tipo de Plataforma</label>
                  <select
                    required
                    value={formData.tipo}
                    onChange={(e) => setFormData({ ...formData, tipo: e.target.value })}
                    className="w-full px-4 py-3 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    <option value="ifood">iFood</option>
                    <option value="propria">Própria (WhatsApp/Telefone)</option>
                    <option value="outros">Outros Apps</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Status</label>
                  <select
                    required
                    value={formData.status}
                    onChange={(e) => setFormData({ ...formData, status: e.target.value })}
                    className="w-full px-4 py-3 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    <option value="ativo">Ativo</option>
                    <option value="inativo">Inativo</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Taxas (%)</label>
                  <input
                    type="number"
                    required
                    min="0"
                    max="100"
                    step="0.1"
                    value={formData.taxas}
                    onChange={(e) => setFormData({ ...formData, taxas: parseFloat(e.target.value) })}
                    className="w-full px-4 py-3 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    placeholder="Taxa da plataforma"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">API Key (Opcional)</label>
                  <input
                    type="text"
                    value={formData.apiKey}
                    onChange={(e) => setFormData({ ...formData, apiKey: e.target.value })}
                    className="w-full px-4 py-3 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    placeholder="Chave de integração"
                  />
                </div>
              </div>
              <div className="flex gap-4 mt-6">
                <button
                  type="button"
                  onClick={() => {
                    setShowModal(false);
                    setEditingPlataforma(null);
                    setFormData({ nome: '', tipo: 'ifood', status: 'ativo', apiKey: '', taxas: 0 });
                  }}
                  className="flex-1 px-4 py-3 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="flex-1 px-4 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                >
                  {editingPlataforma ? 'Atualizar' : 'Salvar'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default Integracoes;
