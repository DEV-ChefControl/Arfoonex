import { useState, useEffect } from 'react';
import { dbService } from '../db/indexedDB';
import { Plus, Monitor, Trash2, Wifi, WifiOff, Edit2, Search, FileText, Play, DollarSign, Package, Users, Tablet, Download, Settings } from 'lucide-react';
import RelatoriosComputador from './RelatoriosComputador';
import SimulacaoLayout from './SimulacaoLayout';

function ComputadoresOnline({ setCurrentPage }) {
  const [computadores, setComputadores] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [editingComputador, setEditingComputador] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedComputador, setSelectedComputador] = useState(null);
  const [simulacaoComputador, setSimulacaoComputador] = useState(null);
  const [formData, setFormData] = useState({
    nome: '',
    ip: '',
    mac: '',
    setor: '',
    tipo: 'caixa',
    status: 'online'
  });

  useEffect(() => {
    loadComputadores();
  }, []);

  const loadComputadores = async () => {
    const computadoresData = await dbService.getAll('computadores');
    setComputadores(computadoresData);
  };

  const handleDownload = (tipo) => {
    const appConfigs = {
      caixa: {
        nome: 'i-organize Caixa',
        descricao: 'Aplicativo de Caixa para vendas e pagamentos',
        arquivo: 'i-organize-caixa.exe',
        versao: '1.0.0',
        tamanho: '45 MB',
        sistema: 'Windows 10+'
      },
      estoque: {
        nome: 'i-organize Estoque',
        descricao: 'Aplicativo de Estoque para produtos e movimentação',
        arquivo: 'i-organize-estoque.exe',
        versao: '1.0.0',
        tamanho: '42 MB',
        sistema: 'Windows 10+'
      },
      adm: {
        nome: 'i-organize ADM',
        descricao: 'Aplicativo de Administração',
        arquivo: 'i-organize-adm.exe',
        versao: '1.0.0',
        tamanho: '48 MB',
        sistema: 'Windows 10+'
      },
      tv_cozinha: {
        nome: 'i-organize TV Cozinha',
        descricao: 'Aplicativo de TV Cozinha para pedidos',
        arquivo: 'i-organize-tv-cozinha.exe',
        versao: '1.0.0',
        tamanho: '38 MB',
        sistema: 'Windows 10+'
      },
      maquininha: {
        nome: 'i-organize Maquininha',
        descricao: 'Aplicativo para Android com suporte a impressão',
        arquivo: 'i-organize-maquininha.apk',
        versao: '1.0.0',
        tamanho: '35 MB',
        sistema: 'Android 8+'
      }
    };

    const config = appConfigs[tipo];
    if (!config) return;

    const mensagem = `
========================================
${config.nome} - ${config.versao}
========================================

${config.descricao}

Arquivo: ${config.arquivo}
Tamanho: ${config.tamanho}
Sistema: ${config.sistema}

INSTRUÇÕES DE INSTALAÇÃO:
1. Baixe o arquivo ${config.arquivo}
2. Execute o instalador
3. Siga as instruções na tela
4. Conecte ao servidor principal

NOTA: Os aplicativos funcionam offline e sincronizam quando conectados.

Para suporte, entre em contato com a liderança.
========================================
`;

    alert(mensagem);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (editingComputador) {
      await dbService.update('computadores', { ...formData, id: editingComputador.id });
    } else {
      await dbService.add('computadores', formData);
    }
    setShowModal(false);
    setEditingComputador(null);
    setFormData({ nome: '', ip: '', mac: '', setor: '', tipo: 'caixa', status: 'online' });
    loadComputadores();
  };

  const handleEdit = (computador) => {
    setEditingComputador(computador);
    setFormData(computador);
    setShowModal(true);
  };

  const handleDelete = async (id) => {
    if (window.confirm('Tem certeza que deseja excluir este computador?')) {
      await dbService.delete('computadores', id);
      loadComputadores();
    }
  };

  const toggleStatus = async (computador) => {
    const novoStatus = computador.status === 'online' ? 'offline' : 'online';
    await dbService.update('computadores', { ...computador, status: novoStatus });
    loadComputadores();
  };

  const handleVerRelatorio = (computador) => {
    setSelectedComputador(computador);
  };

  const filteredComputadores = computadores.filter(c =>
    c.nome.toLowerCase().includes(searchTerm.toLowerCase()) ||
    c.ip.toLowerCase().includes(searchTerm.toLowerCase()) ||
    c.setor.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const onlineCount = computadores.filter(c => c.status === 'online').length;
  const offlineCount = computadores.filter(c => c.status === 'offline').length;

  if (selectedComputador) {
    return <RelatoriosComputador computadorId={selectedComputador.id} onBack={() => setSelectedComputador(null)} />;
  }

  if (simulacaoComputador) {
    return <SimulacaoLayout computador={simulacaoComputador} onBack={() => setSimulacaoComputador(null)} />;
  }

  return (
    <div className="p-8">
      <div className="flex justify-between items-center mb-8">
        <h1 className="text-3xl font-bold text-gray-800">Computadores Online</h1>
        <button
          onClick={() => setShowModal(true)}
          className="flex items-center gap-2 bg-primary-600 text-white px-6 py-3 rounded-lg hover:bg-primary-700 transition-colors"
        >
          <Plus size={20} />
          Novo Computador
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-100">
          <div className="flex items-center gap-3 mb-2">
            <Monitor className="text-primary-600" size={24} />
            <h3 className="text-gray-500 text-sm font-medium">Total</h3>
          </div>
          <p className="text-3xl font-bold text-gray-800">{computadores.length}</p>
        </div>
        <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-100">
          <div className="flex items-center gap-3 mb-2">
            <Wifi className="text-green-600" size={24} />
            <h3 className="text-gray-500 text-sm font-medium">Online</h3>
          </div>
          <p className="text-3xl font-bold text-green-600">{onlineCount}</p>
        </div>
        <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-100">
          <div className="flex items-center gap-3 mb-2">
            <WifiOff className="text-red-600" size={24} />
            <h3 className="text-gray-500 text-sm font-medium">Offline</h3>
          </div>
          <p className="text-3xl font-bold text-red-600">{offlineCount}</p>
        </div>
      </div>

      <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-100 mb-6">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={20} />
          <input
            type="text"
            placeholder="Buscar computadores..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-4 py-3 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
          />
        </div>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
        <table className="w-full">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-6 py-4 text-left text-sm font-semibold text-gray-600">Nome</th>
              <th className="px-6 py-4 text-left text-sm font-semibold text-gray-600">IP</th>
              <th className="px-6 py-4 text-left text-sm font-semibold text-gray-600">MAC Address</th>
              <th className="px-6 py-4 text-left text-sm font-semibold text-gray-600">Tipo</th>
              <th className="px-6 py-4 text-left text-sm font-semibold text-gray-600">Status</th>
              <th className="px-6 py-4 text-left text-sm font-semibold text-gray-600">Ações</th>
            </tr>
          </thead>
          <tbody>
            {filteredComputadores.map((computador) => (
              <tr key={computador.id} className="border-t border-gray-100 hover:bg-gray-50">
                <td className="px-6 py-4">
                  <div className="flex items-center gap-3">
                    <div className="p-2 bg-primary-50 rounded-lg">
                      <Monitor size={20} className="text-primary-600" />
                    </div>
                    <span className="font-medium text-gray-800">{computador.nome}</span>
                  </div>
                </td>
                <td className="px-6 py-4 text-gray-600 font-mono">{computador.ip}</td>
                <td className="px-6 py-4 text-gray-600 font-mono">{computador.mac}</td>
                <td className="px-6 py-4">
                  <span className={`px-3 py-1 rounded-full text-xs font-medium ${
                    computador.tipo === 'caixa' ? 'bg-blue-100 text-blue-800' :
                    computador.tipo === 'estoque' ? 'bg-purple-100 text-purple-800' :
                    computador.tipo === 'adm' ? 'bg-green-100 text-green-800' :
                    'bg-orange-100 text-orange-800'
                  }`}>
                    {computador.tipo === 'caixa' ? 'Caixa' :
                     computador.tipo === 'estoque' ? 'Estoque' :
                     computador.tipo === 'adm' ? 'ADM' :
                     computador.tipo === 'tv_cozinha' ? 'TV Cozinha' :
                     computador.tipo}
                  </span>
                </td>
                <td className="px-6 py-4">
                  <button
                    onClick={() => toggleStatus(computador)}
                    className={`flex items-center gap-2 px-3 py-1 rounded-full text-sm font-medium ${
                      computador.status === 'online'
                        ? 'bg-green-100 text-green-800'
                        : 'bg-red-100 text-red-800'
                    }`}
                  >
                    {computador.status === 'online' ? (
                      <>
                        <Wifi size={14} />
                        Online
                      </>
                    ) : (
                      <>
                        <WifiOff size={14} />
                        Offline
                      </>
                    )}
                  </button>
                </td>
                <td className="px-6 py-4">
                  <div className="flex gap-2">
                    <button
                      onClick={() => setSimulacaoComputador(computador)}
                      className="flex items-center gap-1 px-3 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors text-sm font-medium"
                      title="Simular Layout"
                    >
                      <Play size={16} />
                      Simular
                    </button>
                    <button
                      onClick={() => handleEdit(computador)}
                      className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                    >
                      <Edit2 size={18} />
                    </button>
                    <button
                      onClick={() => handleVerRelatorio(computador)}
                      className="p-2 text-green-600 hover:bg-green-50 rounded-lg transition-colors"
                    >
                      <FileText size={18} />
                    </button>
                    <button
                      onClick={() => handleDelete(computador.id)}
                      className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                    >
                      <Trash2 size={18} />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-100">
        <h2 className="text-xl font-semibold text-gray-800 mb-6">Layouts Disponíveis</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="bg-gradient-to-br from-blue-500 to-blue-600 rounded-xl p-6 text-white cursor-pointer hover:shadow-lg transition-shadow" onClick={() => setSimulacaoComputador({ nome: 'Caixa', tipo: 'caixa', ip: '192.168.1.10' })}>
            <div className="flex items-center gap-3 mb-4">
              <Monitor size={32} />
              <div>
                <h3 className="text-lg font-bold">Caixa</h3>
                <p className="text-sm opacity-90">Vendas e Pagamentos</p>
              </div>
            </div>
            <button
              onClick={(e) => { e.stopPropagation(); setSimulacaoComputador({ nome: 'Caixa', tipo: 'caixa', ip: '192.168.1.10' }); }}
              className="w-full bg-white text-blue-600 py-2 rounded-lg font-medium hover:bg-blue-50 transition-colors"
            >
              Ver Layout
            </button>
            <button
              onClick={(e) => { e.stopPropagation(); handleDownload('caixa'); }}
              className="w-full mt-2 bg-blue-700 text-white py-2 rounded-lg font-medium hover:bg-blue-800 transition-colors flex items-center justify-center gap-2"
            >
              <Download size={16} />
              Baixar App
            </button>
          </div>

          <div className="bg-gradient-to-br from-green-500 to-green-600 rounded-xl p-6 text-white cursor-pointer hover:shadow-lg transition-shadow" onClick={() => setSimulacaoComputador({ nome: 'Estoque', tipo: 'estoque', ip: '192.168.1.20' })}>
            <div className="flex items-center gap-3 mb-4">
              <Package size={32} />
              <div>
                <h3 className="text-lg font-bold">Estoque</h3>
                <p className="text-sm opacity-90">Produtos e Movimentação</p>
              </div>
            </div>
            <button
              onClick={(e) => { e.stopPropagation(); setSimulacaoComputador({ nome: 'Estoque', tipo: 'estoque', ip: '192.168.1.20' }); }}
              className="w-full bg-white text-green-600 py-2 rounded-lg font-medium hover:bg-green-50 transition-colors"
            >
              Ver Layout
            </button>
            <button
              onClick={(e) => { e.stopPropagation(); handleDownload('estoque'); }}
              className="w-full mt-2 bg-green-700 text-white py-2 rounded-lg font-medium hover:bg-green-800 transition-colors flex items-center justify-center gap-2"
            >
              <Download size={16} />
              Baixar App
            </button>
          </div>

          <div className="bg-gradient-to-br from-purple-500 to-purple-600 rounded-xl p-6 text-white cursor-pointer hover:shadow-lg transition-shadow" onClick={() => setSimulacaoComputador({ nome: 'ADM', tipo: 'adm', ip: '192.168.1.30' })}>
            <div className="flex items-center gap-3 mb-4">
              <Settings size={32} />
              <div>
                <h3 className="text-lg font-bold">ADM</h3>
                <p className="text-sm opacity-90">Administração</p>
              </div>
            </div>
            <button
              onClick={(e) => { e.stopPropagation(); setSimulacaoComputador({ nome: 'ADM', tipo: 'adm', ip: '192.168.1.30' }); }}
              className="w-full bg-white text-purple-600 py-2 rounded-lg font-medium hover:bg-purple-50 transition-colors"
            >
              Ver Layout
            </button>
            <button
              onClick={(e) => { e.stopPropagation(); handleDownload('adm'); }}
              className="w-full mt-2 bg-purple-700 text-white py-2 rounded-lg font-medium hover:bg-purple-800 transition-colors flex items-center justify-center gap-2"
            >
              <Download size={16} />
              Baixar App
            </button>
          </div>

          <div className="bg-gradient-to-br from-orange-500 to-orange-600 rounded-xl p-6 text-white cursor-pointer hover:shadow-lg transition-shadow" onClick={() => setSimulacaoComputador({ nome: 'TV Cozinha', tipo: 'tv_cozinha', ip: '192.168.1.40' })}>
            <div className="flex items-center gap-3 mb-4">
              <Monitor size={32} />
              <div>
                <h3 className="text-lg font-bold">TV Cozinha</h3>
                <p className="text-sm opacity-90">Pedidos e Produção</p>
              </div>
            </div>
            <button className="w-full bg-white text-orange-600 py-2 rounded-lg font-medium hover:bg-orange-50 transition-colors">
              Ver Layout
            </button>
            <button
              onClick={(e) => { e.stopPropagation(); handleDownload('tv_cozinha'); }}
              className="w-full mt-2 bg-orange-700 text-white py-2 rounded-lg font-medium hover:bg-orange-800 transition-colors flex items-center justify-center gap-2"
            >
              <Download size={16} />
              Baixar App
            </button>
          </div>

          <div className="bg-gradient-to-br from-teal-500 to-teal-600 rounded-xl p-6 text-white cursor-pointer hover:shadow-lg transition-shadow" onClick={() => setSimulacaoComputador({ nome: 'Maquininha Garçon', tipo: 'maquininha', ip: '192.168.1.50' })}>
            <div className="flex items-center gap-3 mb-4">
              <Tablet size={32} />
              <div>
                <h3 className="text-lg font-bold">Maquininha</h3>
                <p className="text-sm opacity-90">Android com Impressão</p>
              </div>
            </div>
            <button className="w-full bg-white text-teal-600 py-2 rounded-lg font-medium hover:bg-teal-50 transition-colors">
              Ver Layout
            </button>
            <button
              onClick={(e) => { e.stopPropagation(); handleDownload('maquininha'); }}
              className="w-full mt-2 bg-teal-700 text-white py-2 rounded-lg font-medium hover:bg-teal-800 transition-colors flex items-center justify-center gap-2"
            >
              <Download size={16} />
              Baixar App
            </button>
          </div>
        </div>
      </div>

      {showModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-xl p-8 w-full max-w-md">
            <h2 className="text-2xl font-bold text-gray-800 mb-6">
              {editingComputador ? 'Editar Computador' : 'Novo Computador'}
            </h2>
            <form onSubmit={handleSubmit}>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Nome</label>
                  <input
                    type="text"
                    required
                    value={formData.nome}
                    onChange={(e) => setFormData({ ...formData, nome: e.target.value })}
                    className="w-full px-4 py-3 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Endereço IP</label>
                  <input
                    type="text"
                    required
                    placeholder="192.168.1.1"
                    value={formData.ip}
                    onChange={(e) => setFormData({ ...formData, ip: e.target.value })}
                    className="w-full px-4 py-3 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">MAC Address</label>
                  <input
                    type="text"
                    required
                    placeholder="00:1A:2B:3C:4D:5E"
                    value={formData.mac}
                    onChange={(e) => setFormData({ ...formData, mac: e.target.value })}
                    className="w-full px-4 py-3 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Tipo de Computador</label>
                  <select
                    required
                    value={formData.tipo}
                    onChange={(e) => setFormData({ ...formData, tipo: e.target.value })}
                    className="w-full px-4 py-3 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
                  >
                    <option value="caixa">Caixa</option>
                    <option value="estoque">Estoque</option>
                    <option value="adm">ADM</option>
                    <option value="tv_cozinha">TV Cozinha</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Status</label>
                  <select
                    value={formData.status}
                    onChange={(e) => setFormData({ ...formData, status: e.target.value })}
                    className="w-full px-4 py-3 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
                  >
                    <option value="online">Online</option>
                    <option value="offline">Offline</option>
                  </select>
                </div>
              </div>
              <div className="flex gap-4 mt-6">
                <button
                  type="button"
                  onClick={() => {
                    setShowModal(false);
                    setEditingComputador(null);
                    setFormData({ nome: '', ip: '', mac: '', tipo: 'caixa', status: 'online' });
                  }}
                  className="flex-1 px-4 py-3 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="flex-1 px-4 py-3 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition-colors"
                >
                  {editingComputador ? 'Atualizar' : 'Salvar'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default ComputadoresOnline;
