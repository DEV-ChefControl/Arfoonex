import { useState, useEffect } from 'react';
import { dbService } from '../db/indexedDB';
import { Plus, Pencil, Trash2, Search, Package } from 'lucide-react';

function Estoque() {
  const [produtos, setProdutos] = useState([]);
  const [categorias, setCategorias] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [editingProduto, setEditingProduto] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [formData, setFormData] = useState({
    nome: '',
    categoria: '',
    quantidade: 0,
    preco: 0,
    custo: 0,
    margemCMV: 30,
    unidade: 'un'
  });

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    const [produtosData, categoriasData] = await Promise.all([
      dbService.getAll('produtos'),
      dbService.getAll('categorias')
    ]);
    setProdutos(produtosData);
    setCategorias(categoriasData);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (editingProduto) {
      await dbService.update('produtos', { ...formData, id: editingProduto.id });
    } else {
      await dbService.add('produtos', formData);
    }
    setShowModal(false);
    setEditingProduto(null);
    setFormData({ nome: '', categoria: '', quantidade: 0, preco: 0, custo: 0, margemCMV: 30, unidade: 'un' });
    loadData();
  };

  const handleEdit = (produto) => {
    setEditingProduto(produto);
    setFormData(produto);
    setShowModal(true);
  };

  const handleDelete = async (id) => {
    if (window.confirm('Tem certeza que deseja excluir este produto?')) {
      await dbService.delete('produtos', id);
      loadData();
    }
  };

  const filteredProdutos = produtos.filter(p =>
    p.nome.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="p-8">
      <div className="flex justify-between items-center mb-8">
        <h1 className="text-3xl font-bold text-gray-800">Estoque</h1>
        <button
          onClick={() => setShowModal(true)}
          className="flex items-center gap-2 bg-primary-600 text-white px-6 py-3 rounded-lg hover:bg-primary-700 transition-colors"
        >
          <Plus size={20} />
          Novo Produto
        </button>
      </div>

      <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-100 mb-6">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={20} />
          <input
            type="text"
            placeholder="Buscar produtos..."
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
              <th className="px-6 py-4 text-left text-sm font-semibold text-gray-600">Produto</th>
              <th className="px-6 py-4 text-left text-sm font-semibold text-gray-600">Categoria</th>
              <th className="px-6 py-4 text-left text-sm font-semibold text-gray-600">Quantidade</th>
              <th className="px-6 py-4 text-left text-sm font-semibold text-gray-600">Preço</th>
              <th className="px-6 py-4 text-left text-sm font-semibold text-gray-600">Custo (CMV)</th>
              <th className="px-6 py-4 text-left text-sm font-semibold text-gray-600">Margem CMV</th>
              <th className="px-6 py-4 text-left text-sm font-semibold text-gray-600">Ações</th>
            </tr>
          </thead>
          <tbody>
            {filteredProdutos.map((produto) => (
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
                <td className="px-6 py-4 text-gray-600">R$ {produto.preco.toFixed(2)}</td>
                <td className="px-6 py-4 text-gray-600">R$ {(produto.custo || 0).toFixed(2)}</td>
                <td className="px-6 py-4 text-gray-600">{produto.margemCMV || 30}%</td>
                <td className="px-6 py-4">
                  <div className="flex gap-2">
                    <button
                      onClick={() => handleEdit(produto)}
                      className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                    >
                      <Pencil size={18} />
                    </button>
                    <button
                      onClick={() => handleDelete(produto.id)}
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

      {showModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl p-8 w-full max-w-md max-h-[90vh] flex flex-col">
            <h2 className="text-2xl font-bold text-gray-800 mb-6">
              {editingProduto ? 'Editar Produto' : 'Novo Produto'}
            </h2>
            <form onSubmit={handleSubmit} className="flex flex-col flex-1 min-h-0">
              <div className="space-y-4 overflow-y-auto flex-1 pr-2">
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
                  <label className="block text-sm font-medium text-gray-700 mb-2">Categoria</label>
                  <select
                    required
                    value={formData.categoria}
                    onChange={(e) => setFormData({ ...formData, categoria: e.target.value })}
                    className="w-full px-4 py-3 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
                  >
                    <option value="">Selecione...</option>
                    {categorias.map(cat => (
                      <option key={cat.id} value={cat.nome}>{cat.nome}</option>
                    ))}
                  </select>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Quantidade</label>
                    <input
                      type="number"
                      required
                      min="0"
                      value={formData.quantidade}
                      onChange={(e) => setFormData({ ...formData, quantidade: parseInt(e.target.value) })}
                      className="w-full px-4 py-3 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Unidade</label>
                    <select
                      value={formData.unidade}
                      onChange={(e) => setFormData({ ...formData, unidade: e.target.value })}
                      className="w-full px-4 py-3 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
                    >
                      <option value="un">Un</option>
                      <option value="kg">Kg</option>
                      <option value="l">L</option>
                    </select>
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Preço</label>
                  <input
                    type="number"
                    required
                    min="0"
                    step="0.01"
                    value={formData.preco}
                    onChange={(e) => setFormData({ ...formData, preco: parseFloat(e.target.value) })}
                    className="w-full px-4 py-3 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Custo (CMV)</label>
                  <input
                    type="number"
                    required
                    min="0"
                    step="0.01"
                    value={formData.custo}
                    onChange={(e) => setFormData({ ...formData, custo: parseFloat(e.target.value) })}
                    className="w-full px-4 py-3 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
                    placeholder="Custo unitário do produto"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Margem CMV (%)</label>
                  <input
                    type="number"
                    required
                    min="0"
                    max="100"
                    step="0.1"
                    value={formData.margemCMV}
                    onChange={(e) => setFormData({ ...formData, margemCMV: parseFloat(e.target.value) })}
                    className="w-full px-4 py-3 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
                    placeholder="Porcentagem da margem sobre o custo"
                  />
                  <p className="text-xs text-gray-500 mt-1">Configurado pelo ADM, ajustável pelo funcionário</p>
                </div>
              </div>
              <div className="flex gap-4 mt-6">
                <button
                  type="button"
                  onClick={() => {
                    setShowModal(false);
                    setEditingProduto(null);
                    setFormData({ nome: '', categoria: '', quantidade: 0, preco: 0, custo: 0, margemCMV: 30, unidade: 'un' });
                  }}
                  className="flex-1 px-4 py-3 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="flex-1 px-4 py-3 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition-colors"
                >
                  {editingProduto ? 'Atualizar' : 'Salvar'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default Estoque;
