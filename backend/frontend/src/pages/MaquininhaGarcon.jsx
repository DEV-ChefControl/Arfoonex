import { useState, useEffect } from 'react';
import { dbService } from '../db/indexedDB';
import { Plus, Search, X, Check, CreditCard, DollarSign, Clock, Users, Table, ArrowLeft, Printer } from 'lucide-react';

function MaquininhaGarcon() {
  const [mesas, setMesas] = useState([]);
  const [produtos, setProdutos] = useState([]);
  const [mesaSelecionada, setMesaSelecionada] = useState(null);
  const [contaAberta, setContaAberta] = useState(null);
  const [buscaProduto, setBuscaProduto] = useState('');
  const [mostrarPagamento, setMostrarPagamento] = useState(false);
  const [formaPagamento, setFormaPagamento] = useState('');

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    const [mesasData, produtosData] = await Promise.all([
      dbService.getAll('mesas') || [],
      dbService.getAll('produtos') || []
    ]);

    if (mesasData.length === 0) {
      const mesasPadrao = Array.from({ length: 20 }, (_, i) => ({
        id: i + 1,
        numero: i + 1,
        status: 'livre',
        conta: null
      }));
      await Promise.all(mesasPadrao.map(mesa => dbService.add('mesas', mesa)));
      setMesas(mesasPadrao);
    } else {
      setMesas(mesasData);
    }

    setProdutos(produtosData);
  };

  const abrirConta = async (mesa) => {
    const novaConta = {
      id: Date.now(),
      mesaId: mesa.id,
      mesaNumero: mesa.numero,
      garcom: 'Garçom 1',
      abertura: new Date().toISOString(),
      itens: [],
      total: 0,
      status: 'aberta'
    };

    await dbService.add('contas', novaConta);
    await dbService.update('mesas', mesa.id, { ...mesa, status: 'ocupada', conta: novaConta.id });

    const mesasAtualizadas = await dbService.getAll('mesas');
    setMesas(mesasAtualizadas);
    setContaAberta(novaConta);
    setMesaSelecionada(mesa);
  };

  const adicionarItem = async (produto) => {
    if (!contaAberta) return;

    const novoItem = {
      produtoId: produto.id,
      nome: produto.nome,
      preco: produto.preco,
      quantidade: 1,
      total: produto.preco
    };

    const itensAtualizados = [...contaAberta.itens, novoItem];
    const totalAtualizado = itensAtualizados.reduce((sum, item) => sum + item.total, 0);

    const contaAtualizada = {
      ...contaAberta,
      itens: itensAtualizados,
      total: totalAtualizado
    };

    await dbService.update('contas', contaAberta.id, contaAtualizada);
    setContaAberta(contaAtualizada);
  };

  const removerItem = async (index) => {
    if (!contaAberta) return;

    const itensAtualizados = contaAberta.itens.filter((_, i) => i !== index);
    const totalAtualizado = itensAtualizados.reduce((sum, item) => sum + item.total, 0);

    const contaAtualizada = {
      ...contaAberta,
      itens: itensAtualizados,
      total: totalAtualizado
    };

    await dbService.update('contas', contaAberta.id, contaAtualizada);
    setContaAberta(contaAtualizada);
  };

  const fecharConta = async () => {
    if (!contaAberta || !mesaSelecionada) return;

    const contaFechada = {
      ...contaAberta,
      status: 'fechada',
      fechamento: new Date().toISOString(),
      formaPagamento
    };

    await dbService.update('contas', contaAberta.id, contaFechada);
    await dbService.update('mesas', mesaSelecionada.id, { ...mesaSelecionada, status: 'livre', conta: null });

    const mesasAtualizadas = await dbService.getAll('mesas');
    setMesas(mesasAtualizadas);
    setContaAberta(null);
    setMesaSelecionada(null);
    setMostrarPagamento(false);
    setFormaPagamento('');
  };

  const voltarParaMesas = () => {
    setMesaSelecionada(null);
    setContaAberta(null);
    setMostrarPagamento(false);
  };

  const produtosFiltrados = produtos.filter(p =>
    p.nome.toLowerCase().includes(buscaProduto.toLowerCase())
  );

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

  if (mesaSelecionada && contaAberta) {
    return (
      <div className="h-screen bg-gray-100">
        <div className="bg-white shadow-sm border-b px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <button onClick={voltarParaMesas} className="flex items-center gap-2 text-gray-600 hover:text-gray-800">
                <ArrowLeft size={20} />
                Voltar
              </button>
              <div className="h-6 w-px bg-gray-300"></div>
              <div>
                <h1 className="text-xl font-bold text-gray-800">Mesa {mesaSelecionada.numero}</h1>
                <p className="text-sm text-gray-500">Garçom: {contaAberta.garcom}</p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <Clock size={20} className="text-gray-500" />
              <span className="text-sm text-gray-500">
                {new Date(contaAberta.abertura).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })}
              </span>
            </div>
          </div>
        </div>

        <div className="flex h-[calc(100vh-73px)]">
          <div className="flex-1 p-6 overflow-auto">
            <div className="mb-4">
              <input
                type="text"
                placeholder="Buscar produto..."
                value={buscaProduto}
                onChange={(e) => setBuscaProduto(e.target.value)}
                className="w-full px-4 py-3 border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
              />
            </div>

            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
              {produtosFiltrados.map((produto) => (
                <button
                  key={produto.id}
                  onClick={() => adicionarItem(produto)}
                  className="bg-white p-4 rounded-lg shadow-sm hover:shadow-md transition-shadow border border-gray-200"
                >
                  <div className="text-center">
                    <p className="font-semibold text-gray-800 mb-2">{produto.nome}</p>
                    <p className="text-primary-600 font-bold text-lg">R$ {produto.preco.toFixed(2)}</p>
                  </div>
                </button>
              ))}
            </div>
          </div>

          <div className="w-96 bg-white border-l p-6 flex flex-col">
            <h2 className="text-lg font-semibold mb-4">Itens da Conta</h2>

            <div className="flex-1 overflow-auto space-y-2 mb-4">
              {contaAberta.itens.map((item, index) => (
                <div key={index} className="flex justify-between items-center p-3 bg-gray-50 rounded-lg">
                  <div>
                    <p className="font-medium">{item.nome}</p>
                    <p className="text-sm text-gray-500">R$ {item.preco.toFixed(2)} x {item.quantidade}</p>
                  </div>
                  <div className="flex items-center gap-2">
                    <p className="font-semibold">R$ {item.total.toFixed(2)}</p>
                    <button onClick={() => removerItem(index)} className="text-red-500 hover:text-red-700">
                      <X size={18} />
                    </button>
                  </div>
                </div>
              ))}
            </div>

            <div className="border-t pt-4 space-y-2">
              <div className="flex justify-between">
                <span className="text-gray-600">Subtotal:</span>
                <span className="font-medium">R$ {contaAberta.total.toFixed(2)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Serviço (10%):</span>
                <span className="font-medium">R$ {(contaAberta.total * 0.1).toFixed(2)}</span>
              </div>
              <div className="flex justify-between border-t pt-2">
                <span className="font-semibold">Total:</span>
                <span className="font-bold text-xl text-primary-600">R$ {(contaAberta.total * 1.1).toFixed(2)}</span>
              </div>
            </div>

            <div className="mt-4 space-y-2">
              <button
                onClick={() => setMostrarPagamento(true)}
                className="w-full bg-green-600 text-white py-3 rounded-lg hover:bg-green-700 transition-colors font-semibold"
              >
                Fechar Conta
              </button>
              <button
                onClick={voltarParaMesas}
                className="w-full bg-gray-200 text-gray-700 py-2 rounded-lg hover:bg-gray-300 transition-colors"
              >
                Cancelar
              </button>
            </div>
          </div>
        </div>

        {mostrarPagamento && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
            <div className="bg-white rounded-xl p-8 w-full max-w-md">
              <h2 className="text-2xl font-bold mb-6">Fechar Conta</h2>
              <div className="mb-6">
                <p className="text-gray-600 mb-2">Total a Pagar:</p>
                <p className="text-4xl font-bold text-primary-600">R$ {(contaAberta.total * 1.1).toFixed(2)}</p>
              </div>

              <div className="space-y-2 mb-6">
                <button
                  onClick={() => setFormaPagamento('dinheiro')}
                  className={`w-full p-4 rounded-lg border-2 flex items-center gap-3 ${formaPagamento === 'dinheiro' ? 'border-primary-500 bg-primary-50' : 'border-gray-200'}`}
                >
                  <DollarSign size={24} />
                  <span className="font-medium">Dinheiro</span>
                </button>
                <button
                  onClick={() => setFormaPagamento('credito')}
                  className={`w-full p-4 rounded-lg border-2 flex items-center gap-3 ${formaPagamento === 'credito' ? 'border-primary-500 bg-primary-50' : 'border-gray-200'}`}
                >
                  <CreditCard size={24} />
                  <span className="font-medium">Cartão de Crédito</span>
                </button>
                <button
                  onClick={() => setFormaPagamento('debito')}
                  className={`w-full p-4 rounded-lg border-2 flex items-center gap-3 ${formaPagamento === 'debito' ? 'border-primary-500 bg-primary-50' : 'border-gray-200'}`}
                >
                  <CreditCard size={24} />
                  <span className="font-medium">Cartão de Débito</span>
                </button>
                <button
                  onClick={() => setFormaPagamento('pix')}
                  className={`w-full p-4 rounded-lg border-2 flex items-center gap-3 ${formaPagamento === 'pix' ? 'border-primary-500 bg-primary-50' : 'border-gray-200'}`}
                >
                  <CreditCard size={24} />
                  <span className="font-medium">PIX</span>
                </button>
              </div>

              <div className="flex gap-2">
                <button
                  onClick={() => setMostrarPagamento(false)}
                  className="flex-1 bg-gray-200 text-gray-700 py-3 rounded-lg hover:bg-gray-300 transition-colors"
                >
                  Cancelar
                </button>
                <button
                  onClick={fecharConta}
                  disabled={!formaPagamento}
                  className="flex-1 bg-green-600 text-white py-3 rounded-lg hover:bg-green-700 transition-colors font-semibold disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  Confirmar
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="h-screen bg-gray-100">
      <div className="bg-white shadow-sm border-b px-6 py-4">
        <div className="flex items-center justify-between">
          <h1 className="text-2xl font-bold text-gray-800">Maquininha Garçon</h1>
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2">
              <div className="w-4 h-4 bg-green-500 rounded"></div>
              <span className="text-sm text-gray-600">Livre</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-4 h-4 bg-red-500 rounded"></div>
              <span className="text-sm text-gray-600">Ocupada</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-4 h-4 bg-yellow-500 rounded"></div>
              <span className="text-sm text-gray-600">Fechando</span>
            </div>
          </div>
        </div>
      </div>

      <div className="p-6">
        <div className="grid grid-cols-4 md:grid-cols-5 lg:grid-cols-6 xl:grid-cols-8 gap-4">
          {mesas.map((mesa) => (
            <button
              key={mesa.id}
              onClick={() => {
                if (mesa.status === 'livre') {
                  abrirConta(mesa);
                } else if (mesa.status === 'ocupada') {
                  setMesaSelecionada(mesa);
                  dbService.get('contas', mesa.conta).then(conta => setContaAberta(conta));
                }
              }}
              className={`${getStatusColor(mesa.status)} border-2 rounded-lg p-6 hover:shadow-lg transition-all`}
            >
              <div className="text-center">
                <Table size={32} className="mx-auto mb-2" />
                <p className="text-2xl font-bold mb-1">Mesa {mesa.numero}</p>
                <p className="text-sm capitalize">{mesa.status}</p>
                {mesa.status === 'ocupada' && (
                  <p className="text-xs mt-2">
                    {new Date(mesa.contaAbertura).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })}
                  </p>
                )}
              </div>
            </button>
          ))}
        </div>

        <div className="mt-8 grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="bg-white rounded-lg p-4 shadow-sm">
            <div className="flex items-center gap-3 mb-2">
              <Users className="text-green-600" size={24} />
              <h3 className="text-gray-600 text-sm font-medium">Mesas Livres</h3>
            </div>
            <p className="text-3xl font-bold text-gray-800">{mesas.filter(m => m.status === 'livre').length}</p>
          </div>

          <div className="bg-white rounded-lg p-4 shadow-sm">
            <div className="flex items-center gap-3 mb-2">
              <Users className="text-red-600" size={24} />
              <h3 className="text-gray-600 text-sm font-medium">Mesas Ocupadas</h3>
            </div>
            <p className="text-3xl font-bold text-gray-800">{mesas.filter(m => m.status === 'ocupada').length}</p>
          </div>

          <div className="bg-white rounded-lg p-4 shadow-sm">
            <div className="flex items-center gap-3 mb-2">
              <DollarSign className="text-purple-600" size={24} />
              <h3 className="text-gray-600 text-sm font-medium">Total em Contas</h3>
            </div>
            <p className="text-3xl font-bold text-gray-800">
              R$ {mesas.reduce((sum, m) => {
                if (m.status === 'ocupada' && m.conta) {
                  return sum + (m.contaTotal || 0);
                }
                return sum;
              }, 0).toFixed(2)}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

export default MaquininhaGarcon;
