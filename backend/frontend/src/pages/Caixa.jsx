import { useState, useEffect } from 'react';
import { dbService } from '../db/indexedDB';
import { Plus, DollarSign, CreditCard, Trash2, X, FileText } from 'lucide-react';
import DANFE from '../components/DANFE';

function Caixa() {
  const [vendas, setVendas] = useState([]);
  const [produtos, setProdutos] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [showDANFE, setShowDANFE] = useState(false);
  const [selectedVenda, setSelectedVenda] = useState(null);
  const [empresa, setEmpresa] = useState(null);
  const [carrinho, setCarrinho] = useState([]);
  const [pagamento, setPagamento] = useState({ tipo: 'dinheiro', valor: 0 });

  useEffect(() => {
    loadData();
    loadEmpresa();
  }, []);

  const loadData = async () => {
    const [vendasData, produtosData] = await Promise.all([
      dbService.getAll('vendas'),
      dbService.getAll('produtos')
    ]);
    setVendas(vendasData);
    setProdutos(produtosData);
  };

  const loadEmpresa = async () => {
    const empresas = await dbService.getAll('empresa');
    if (empresas.length > 0) {
      setEmpresa(empresas[0]);
    }
  };

  const adicionarAoCarrinho = (produto) => {
    if (produto.quantidade <= 0) return;
    setCarrinho([...carrinho, { ...produto, quantidade: 1 }]);
  };

  const removerDoCarrinho = (index) => {
    setCarrinho(carrinho.filter((_, i) => i !== index));
  };

  const total = carrinho.reduce((sum, item) => sum + (item.preco * item.quantidade), 0);

  const finalizarVenda = async () => {
    if (carrinho.length === 0) return;

    const venda = {
      itens: carrinho,
      total,
      tipoPagamento: pagamento.tipo,
      valorPago: pagamento.valor,
      troco: pagamento.valor - total
    };

    await dbService.add('vendas', venda);

    for (const item of carrinho) {
      const produto = produtos.find(p => p.id === item.id);
      if (produto) {
        await dbService.update('produtos', {
          ...produto,
          quantidade: produto.quantidade - item.quantidade
        });
      }
    }

    setCarrinho([]);
    setPagamento({ tipo: 'dinheiro', valor: 0 });
    setShowModal(false);
    loadData();
  };

  return (
    <div className="p-8">
      <div className="flex justify-between items-center mb-8">
        <h1 className="text-3xl font-bold text-gray-800">Caixa</h1>
        <button
          onClick={() => setShowModal(true)}
          className="flex items-center gap-2 bg-primary-600 text-white px-6 py-3 rounded-lg hover:bg-primary-700 transition-colors"
        >
          <Plus size={20} />
          Nova Venda
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
        <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-100">
          <div className="flex items-center gap-3 mb-2">
            <DollarSign className="text-green-600" size={24} />
            <h3 className="text-gray-500 text-sm font-medium">Vendas Hoje</h3>
          </div>
          <p className="text-3xl font-bold text-gray-800">
            {vendas.filter(v => v.createdAt.startsWith(new Date().toISOString().split('T')[0])).length}
          </p>
        </div>
        <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-100">
          <div className="flex items-center gap-3 mb-2">
            <CreditCard className="text-blue-600" size={24} />
            <h3 className="text-gray-500 text-sm font-medium">Faturamento Hoje</h3>
          </div>
          <p className="text-3xl font-bold text-gray-800">
            R$ {vendas
              .filter(v => v.createdAt.startsWith(new Date().toISOString().split('T')[0]))
              .reduce((sum, v) => sum + v.total, 0)
              .toFixed(2)}
          </p>
        </div>
        <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-100">
          <div className="flex items-center gap-3 mb-2">
            <DollarSign className="text-purple-600" size={24} />
            <h3 className="text-gray-500 text-sm font-medium">Ticket Médio</h3>
          </div>
          <p className="text-3xl font-bold text-gray-800">
            R$ {vendas.length > 0 
              ? (vendas.reduce((sum, v) => sum + v.total, 0) / vendas.length).toFixed(2)
              : '0.00'}
          </p>
        </div>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
        <div className="p-6 border-b border-gray-100">
          <h2 className="text-xl font-semibold text-gray-800">Histórico de Vendas</h2>
        </div>
        <table className="w-full">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-6 py-4 text-left text-sm font-semibold text-gray-600">Data/Hora</th>
              <th className="px-6 py-4 text-left text-sm font-semibold text-gray-600">Itens</th>
              <th className="px-6 py-4 text-left text-sm font-semibold text-gray-600">Pagamento</th>
              <th className="px-6 py-4 text-left text-sm font-semibold text-gray-600">Total</th>
              <th className="px-6 py-4 text-left text-sm font-semibold text-gray-600">Ações</th>
            </tr>
          </thead>
          <tbody>
            {vendas.map((venda) => (
              <tr key={venda.id} className="border-t border-gray-100 hover:bg-gray-50">
                <td className="px-6 py-4 text-gray-600">
                  {new Date(venda.createdAt).toLocaleString('pt-BR')}
                </td>
                <td className="px-6 py-4 text-gray-600">{venda.itens.length} itens</td>
                <td className="px-6 py-4 text-gray-600 capitalize">{venda.tipoPagamento}</td>
                <td className="px-6 py-4 font-semibold text-gray-800">R$ {venda.total.toFixed(2)}</td>
                <td className="px-6 py-4">
                  <button
                    onClick={() => {
                      setSelectedVenda(venda);
                      setShowDANFE(true);
                    }}
                    className="flex items-center gap-2 px-3 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors text-sm"
                  >
                    <FileText size={16} />
                    DANFE
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {showModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-xl p-8 w-full max-w-4xl max-h-[90vh] overflow-auto">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-2xl font-bold text-gray-800">Nova Venda</h2>
              <button onClick={() => setShowModal(false)} className="p-2 hover:bg-gray-100 rounded-lg">
                <X size={24} />
              </button>
            </div>

            <div className="grid grid-cols-2 gap-6">
              <div>
                <h3 className="font-semibold text-gray-700 mb-4">Produtos</h3>
                <div className="space-y-2 max-h-96 overflow-auto">
                  {produtos.filter(p => p.quantidade > 0).map((produto) => (
                    <button
                      key={produto.id}
                      onClick={() => adicionarAoCarrinho(produto)}
                      className="w-full p-4 bg-gray-50 hover:bg-primary-50 rounded-lg text-left transition-colors"
                    >
                      <div className="flex justify-between items-center">
                        <span className="font-medium text-gray-800">{produto.nome}</span>
                        <span className="text-primary-600 font-semibold">R$ {produto.preco.toFixed(2)}</span>
                      </div>
                      <p className="text-sm text-gray-500 mt-1">Estoque: {produto.quantidade} {produto.unidade}</p>
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <h3 className="font-semibold text-gray-700 mb-4">Carrinho</h3>
                {carrinho.length === 0 ? (
                  <p className="text-gray-500 text-center py-8">Carrinho vazio</p>
                ) : (
                  <>
                    <div className="space-y-2 mb-4 max-h-64 overflow-auto">
                      {carrinho.map((item, index) => (
                        <div key={index} className="flex justify-between items-center p-3 bg-gray-50 rounded-lg">
                          <span className="text-gray-700">{item.nome}</span>
                          <div className="flex items-center gap-2">
                            <span className="font-semibold">R$ {item.preco.toFixed(2)}</span>
                            <button
                              onClick={() => removerDoCarrinho(index)}
                              className="p-1 text-red-600 hover:bg-red-50 rounded"
                            >
                              <Trash2 size={16} />
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>

                    <div className="border-t pt-4 space-y-4">
                      <div className="flex justify-between items-center">
                        <span className="text-gray-600">Total:</span>
                        <span className="text-2xl font-bold text-gray-800">R$ {total.toFixed(2)}</span>
                      </div>

                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">Tipo de Pagamento</label>
                        <select
                          value={pagamento.tipo}
                          onChange={(e) => setPagamento({ ...pagamento, tipo: e.target.value })}
                          className="w-full px-4 py-3 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
                        >
                          <option value="dinheiro">Dinheiro</option>
                          <option value="cartao">Cartão</option>
                          <option value="pix">PIX</option>
                        </select>
                      </div>

                      {pagamento.tipo === 'dinheiro' && (
                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-2">Valor Pago</label>
                          <input
                            type="number"
                            step="0.01"
                            value={pagamento.valor}
                            onChange={(e) => setPagamento({ ...pagamento, valor: parseFloat(e.target.value) })}
                            className="w-full px-4 py-3 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
                          />
                          {pagamento.valor >= total && (
                            <p className="text-green-600 mt-2">Troco: R$ {(pagamento.valor - total).toFixed(2)}</p>
                          )}
                        </div>
                      )}

                      <button
                        onClick={finalizarVenda}
                        disabled={carrinho.length === 0 || (pagamento.tipo === 'dinheiro' && pagamento.valor < total)}
                        className="w-full py-3 bg-green-600 text-white rounded-lg hover:bg-green-700 disabled:bg-gray-300 disabled:cursor-not-allowed transition-colors font-semibold"
                      >
                        Finalizar Venda
                      </button>
                    </div>
                  </>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {showDANFE && selectedVenda && (
        <DANFE 
          venda={selectedVenda} 
          empresa={empresa}
          onClose={() => {
            setShowDANFE(false);
            setSelectedVenda(null);
          }}
        />
      )}
    </div>
  );
}

export default Caixa;
