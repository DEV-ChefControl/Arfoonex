import { useState, useEffect } from 'react';
import { dbService } from '../db/indexedDB';
import { Package, DollarSign, ShoppingCart, TrendingUp, Users, Activity, Calculator, Target, MessageSquare, Edit, Check, X, Bell } from 'lucide-react';

function Dashboard({ setCurrentPage }) {
  const [stats, setStats] = useState({
    produtos: 0,
    vendasHoje: 0,
    pedidosPendentes: 0,
    faturamentoMes: 0,
    cmv: 0,
    lucroBruto: 0,
    lucroLiquido: 0,
    margemLucro: 0
  });

  const [metaDia, setMetaDia] = useState({
    valor: 0,
    autorizacaoADM: false,
    data: new Date().toISOString().split('T')[0]
  });

  const [showMetaModal, setShowMetaModal] = useState(false);
  const [showAutorizacaoModal, setShowAutorizacaoModal] = useState(false);
  const [novoValorMeta, setNovoValorMeta] = useState('');
  const [showMensagensModal, setShowMensagensModal] = useState(false);
  const [mensagens, setMensagens] = useState([]);
  const [novaMensagem, setNovaMensagem] = useState('');

  useEffect(() => {
    loadStats();
    loadMetaDia();
    loadMensagens();
  }, []);

  const loadMetaDia = async () => {
    try {
      const metas = await dbService.getAll('metas_diarias');
      if (metas.length > 0) {
        const metaHoje = metas.find(m => m.data === new Date().toISOString().split('T')[0]);
        if (metaHoje) {
          setMetaDia(metaHoje);
        }
      }
    } catch (error) {
      console.error('Erro ao carregar meta do dia:', error);
    }
  };

  const loadMensagens = async () => {
    try {
      const msgs = await dbService.getAll('mensagens');
      setMensagens(msgs.filter(m => m.ativa === true));
    } catch (error) {
      console.error('Erro ao carregar mensagens:', error);
    }
  };

  const handleSalvarMeta = async () => {
    const valor = parseFloat(novoValorMeta);
    if (isNaN(valor) || valor <= 0) {
      alert('Por favor, insira um valor válido para a meta.');
      return;
    }

    const hoje = new Date().toISOString().split('T')[0];
    const novaMeta = {
      valor,
      autorizacaoADM: false,
      data: hoje
    };

    try {
      await dbService.add('metas_diarias', novaMeta);
      setMetaDia(novaMeta);
      setNovoValorMeta('');
      setShowMetaModal(false);
      alert('Meta do dia salva com sucesso!');
    } catch (error) {
      console.error('Erro ao salvar meta:', error);
      alert('Erro ao salvar meta do dia.');
    }
  };

  const handleSolicitarAutorizacaoADM = async () => {
    const valor = parseFloat(novoValorMeta);
    if (isNaN(valor) || valor <= 0) {
      alert('Por favor, insira um valor válido para a meta.');
      return;
    }

    const hoje = new Date().toISOString().split('T')[0];
    const novaMeta = {
      valor,
      autorizacaoADM: false,
      data: hoje,
      pendenteAutorizacao: true
    };

    try {
      await dbService.add('metas_diarias', novaMeta);
      setMetaDia(novaMeta);
      setNovoValorMeta('');
      setShowMetaModal(false);
      alert('Solicitação de autorização enviada ao administrador.');
    } catch (error) {
      console.error('Erro ao solicitar autorização:', error);
      alert('Erro ao solicitar autorização.');
    }
  };

  const handleAprovarAutorizacao = async () => {
    try {
      const metaAtualizada = {
        ...metaDia,
        autorizacaoADM: true,
        pendenteAutorizacao: false
      };
      await dbService.update('metas_diarias', metaAtualizada);
      setMetaDia(metaAtualizada);
      setShowAutorizacaoModal(false);
      alert('Autorização aprovada com sucesso!');
    } catch (error) {
      console.error('Erro ao aprovar autorização:', error);
      alert('Erro ao aprovar autorização.');
    }
  };

  const handleRejeitarAutorizacao = async () => {
    try {
      await dbService.delete('metas_diarias', metaDia.id);
      const metaPadrao = {
        valor: 0,
        autorizacaoADM: false,
        data: new Date().toISOString().split('T')[0]
      };
      setMetaDia(metaPadrao);
      setShowAutorizacaoModal(false);
      alert('Autorização rejeitada.');
    } catch (error) {
      console.error('Erro ao rejeitar autorização:', error);
      alert('Erro ao rejeitar autorização.');
    }
  };

  const handleAdicionarMensagem = async () => {
    if (!novaMensagem.trim()) {
      alert('Por favor, insira uma mensagem.');
      return;
    }

    const mensagem = {
      texto: novaMensagem,
      ativa: true,
      data: new Date().toISOString()
    };

    try {
      await dbService.add('mensagens', mensagem);
      setMensagens([...mensagens, mensagem]);
      setNovaMensagem('');
      alert('Mensagem adicionada com sucesso!');
    } catch (error) {
      console.error('Erro ao adicionar mensagem:', error);
      alert('Erro ao adicionar mensagem.');
    }
  };

  const handleRemoverMensagem = async (id) => {
    if (window.confirm('Tem certeza que deseja remover esta mensagem?')) {
      try {
        await dbService.delete('mensagens', id);
        setMensagens(mensagens.filter(m => m.id !== id));
      } catch (error) {
        console.error('Erro ao remover mensagem:', error);
        alert('Erro ao remover mensagem.');
      }
    }
  };

  useEffect(() => {
    loadStats();
  }, []);

  const loadStats = async () => {
    const [produtos, vendas, pedidos, funcionarios, movimentacoes] = await Promise.all([
      dbService.getAll('produtos'),
      dbService.getAll('vendas'),
      dbService.getAll('pedidos'),
      dbService.getAll('funcionarios'),
      dbService.getAll('movimentacoes_estoque')
    ]);

    const hoje = new Date().toISOString().split('T')[0];
    const vendasHoje = vendas.filter(v => v.createdAt.startsWith(hoje));
    const pedidosPendentes = pedidos.filter(p => p.status === 'pendente');

    const hojeMes = new Date();
    const primeiroDiaMes = new Date(hojeMes.getFullYear(), hojeMes.getMonth(), 1);
    const ultimoDiaMes = new Date(hojeMes.getFullYear(), hojeMes.getMonth() + 1, 0);

    const vendasMes = vendas.filter(v => {
      const dataVenda = new Date(v.createdAt);
      return dataVenda >= primeiroDiaMes && dataVenda <= ultimoDiaMes;
    });

    const faturamentoMes = vendasMes.reduce((total, v) => total + (v.total || 0), 0);

    const comprasMes = movimentacoes.filter(m => {
      const dataMov = new Date(m.createdAt);
      return dataMov >= primeiroDiaMes && dataMov <= ultimoDiaMes && m.tipo === 'entrada';
    });

    const totalCompras = comprasMes.reduce((sum, m) => sum + (m.valor || 0), 0);
    const estoqueAtual = produtos.reduce((sum, p) => sum + ((p.custo || 0) * p.quantidade), 0);
    const cmv = (estoqueAtual * 0.3) + totalCompras;
    const lucroBruto = faturamentoMes - cmv;
    const margemLucro = faturamentoMes > 0 ? ((lucroBruto / faturamentoMes) * 100) : 0;
    const despesasOperacionais = faturamentoMes * 0.29;
    const lucroLiquido = lucroBruto - despesasOperacionais;

    setStats({
      produtos: produtos.length,
      vendasHoje: vendasHoje.length,
      pedidosPendentes: pedidosPendentes.length,
      funcionarios: funcionarios.length,
      faturamentoMes,
      cmv,
      lucroBruto,
      lucroLiquido,
      margemLucro
    });
  };

  const statCards = [
    { title: 'Produtos', value: stats.produtos, icon: Package, color: 'bg-blue-500' },
    { title: 'Vendas Hoje', value: stats.vendasHoje, icon: ShoppingCart, color: 'bg-green-500' },
    { title: 'Pedidos Pendentes', value: stats.pedidosPendentes, icon: Activity, color: 'bg-yellow-500' },
    { title: 'Funcionários', value: stats.funcionarios, icon: Users, color: 'bg-purple-500' },
  ];

  return (
    <div className="p-8">
      <div className="flex justify-between items-center mb-8">
        <h1 className="text-3xl font-bold text-gray-800">Dashboard</h1>
        <button
          onClick={() => setShowMensagensModal(true)}
          className="flex items-center gap-2 bg-indigo-600 text-white px-4 py-2 rounded-lg hover:bg-indigo-700 transition-colors"
        >
          <Bell size={20} />
          Mensagens Importantes
          {mensagens.length > 0 && (
            <span className="bg-red-500 text-white text-xs px-2 py-1 rounded-full">
              {mensagens.length}
            </span>
          )}
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        {statCards.map((card, index) => {
          const Icon = card.icon;
          return (
            <div key={index} className="bg-white rounded-xl shadow-sm p-6 border border-gray-100">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-gray-500 text-sm font-medium">{card.title}</p>
                  <p className="text-3xl font-bold text-gray-800 mt-2">{card.value}</p>
                </div>
                <div className={`${card.color} p-3 rounded-lg`}>
                  <Icon size={24} className="text-white" />
                </div>
              </div>
            </div>
          );
        })}

        <div className="bg-gradient-to-br from-indigo-500 to-purple-600 rounded-xl shadow-sm p-6 text-white">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-3">
              <Target size={24} />
              <h2 className="text-xl font-semibold">Meta do Dia</h2>
            </div>
            <button
              onClick={() => setShowMetaModal(true)}
              className="p-2 bg-white/20 rounded-lg hover:bg-white/30 transition-colors"
            >
              <Edit size={18} />
            </button>
          </div>
          <p className="text-4xl font-bold">
            R$ {metaDia.valor.toFixed(2)}
          </p>
          <p className="text-sm mt-2 opacity-90">
            {metaDia.autorizacaoADM ? '✓ Autorizada pelo ADM' : 'Definida pelo Líder'}
            {metaDia.pendenteAutorizacao && ' ⏳ Aguardando autorização'}
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
        <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-100">
          <div className="flex items-center gap-3 mb-4">
            <DollarSign className="text-primary-600" size={24} />
            <h2 className="text-xl font-semibold text-gray-800">Faturamento do Mês</h2>
          </div>
          <p className="text-4xl font-bold text-gray-800">
            R$ {stats.faturamentoMes.toFixed(2)}
          </p>
        </div>
        <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-100">
          <div className="flex items-center gap-3 mb-4">
            <Calculator className="text-orange-600" size={24} />
            <h2 className="text-xl font-semibold text-gray-800">CMV do Mês</h2>
          </div>
          <p className="text-4xl font-bold text-orange-600">
            R$ {stats.cmv.toFixed(2)}
          </p>
        </div>
        <div className="bg-gradient-to-br from-green-500 to-emerald-500 rounded-xl shadow-sm p-6 text-white">
          <div className="flex items-center gap-3 mb-4">
            <TrendingUp size={24} />
            <h2 className="text-xl font-semibold">Lucro Líquido</h2>
          </div>
          <p className="text-4xl font-bold">
            R$ {stats.lucroLiquido.toFixed(2)}
          </p>
          <p className="text-sm mt-2 opacity-90">
            Lucro Bruto: R$ {stats.lucroBruto.toFixed(2)}
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-100">
          <h3 className="text-lg font-semibold text-gray-800 mb-4">Acesso Rápido</h3>
          <div className="grid grid-cols-2 gap-4">
            <button onClick={() => setCurrentPage('estoque')} className="p-4 bg-primary-50 hover:bg-primary-100 rounded-lg text-left transition-colors cursor-pointer">
              <Package className="text-primary-600 mb-2" size={24} />
              <p className="font-medium text-gray-700">Novo Produto</p>
            </button>
            <button onClick={() => setCurrentPage('caixa')} className="p-4 bg-green-50 hover:bg-green-100 rounded-lg text-left transition-colors cursor-pointer">
              <ShoppingCart className="text-green-600 mb-2" size={24} />
              <p className="font-medium text-gray-700">Nova Venda</p>
            </button>
            <button onClick={() => setCurrentPage('cozinha')} className="p-4 bg-yellow-50 hover:bg-yellow-100 rounded-lg text-left transition-colors cursor-pointer">
              <Activity className="text-yellow-600 mb-2" size={24} />
              <p className="font-medium text-gray-700">Novo Pedido</p>
            </button>
            <button onClick={() => setCurrentPage('administracao')} className="p-4 bg-purple-50 hover:bg-purple-100 rounded-lg text-left transition-colors cursor-pointer">
              <Users className="text-purple-600 mb-2" size={24} />
              <p className="font-medium text-gray-700">Novo Funcionário</p>
            </button>
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-100">
          <h3 className="text-lg font-semibold text-gray-800 mb-4">Status do Sistema</h3>
          <div className="space-y-3">
            <div className="flex items-center gap-3">
              <div className="w-3 h-3 bg-green-500 rounded-full"></div>
              <span className="text-gray-700">Banco de dados: Online</span>
            </div>
            <div className="flex items-center gap-3">
              <div className="w-3 h-3 bg-green-500 rounded-full"></div>
              <span className="text-gray-700">Modo: Offline</span>
            </div>
            <div className="flex items-center gap-3">
              <div className="w-3 h-3 bg-green-500 rounded-full"></div>
              <span className="text-gray-700">Sincronização: Não necessária</span>
            </div>
          </div>
        </div>
      </div>

      {showMetaModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-xl p-8 w-full max-w-md">
            <h2 className="text-2xl font-bold text-gray-800 mb-6">Meta do Dia</h2>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Valor da Meta (R$)</label>
                <input
                  type="number"
                  value={novoValorMeta}
                  onChange={(e) => setNovoValorMeta(e.target.value)}
                  className="w-full px-4 py-3 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  placeholder="0.00"
                  step="0.01"
                />
              </div>
              <div className="flex gap-4">
                <button
                  onClick={handleSalvarMeta}
                  className="flex-1 px-4 py-3 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors"
                >
                  Salvar Meta
                </button>
                <button
                  onClick={handleSolicitarAutorizacaoADM}
                  className="flex-1 px-4 py-3 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors"
                >
                  Solicitar Autorização ADM
                </button>
              </div>
              <button
                onClick={() => {
                  setShowMetaModal(false);
                  setNovoValorMeta('');
                }}
                className="w-full px-4 py-3 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors"
              >
                Cancelar
              </button>
            </div>
          </div>
        </div>
      )}

      {showAutorizacaoModal && metaDia.pendenteAutorizacao && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-xl p-8 w-full max-w-md">
            <h2 className="text-2xl font-bold text-gray-800 mb-6">Solicitação de Autorização</h2>
            <div className="space-y-4">
              <p className="text-gray-600">
                O líder solicitou alteração da meta do dia para: <strong>R$ {metaDia.valor.toFixed(2)}</strong>
              </p>
              <div className="flex gap-4">
                <button
                  onClick={handleAprovarAutorizacao}
                  className="flex-1 px-4 py-3 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors flex items-center justify-center gap-2"
                >
                  <Check size={18} />
                  Aprovar
                </button>
                <button
                  onClick={handleRejeitarAutorizacao}
                  className="flex-1 px-4 py-3 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors flex items-center justify-center gap-2"
                >
                  <X size={18} />
                  Rejeitar
                </button>
              </div>
              <button
                onClick={() => setShowAutorizacaoModal(false)}
                className="w-full px-4 py-3 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors"
              >
                Fechar
              </button>
            </div>
          </div>
        </div>
      )}

      {showMensagensModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-xl p-8 w-full max-w-2xl max-h-[90vh] overflow-y-auto">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-2xl font-bold text-gray-800">Mensagens Importantes</h2>
              <button
                onClick={() => setShowMensagensModal(false)}
                className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
              >
                <X size={24} />
              </button>
            </div>

            <div className="space-y-4 mb-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Nova Mensagem</label>
                <textarea
                  value={novaMensagem}
                  onChange={(e) => setNovaMensagem(e.target.value)}
                  className="w-full px-4 py-3 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  rows="3"
                  placeholder="Digite a mensagem importante..."
                />
              </div>
              <button
                onClick={handleAdicionarMensagem}
                className="w-full px-4 py-3 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors"
              >
                Adicionar Mensagem
              </button>
            </div>

            <div className="border-t pt-4">
              <h3 className="text-lg font-semibold text-gray-800 mb-4">Mensagens Ativas</h3>
              {mensagens.length === 0 ? (
                <p className="text-gray-500 text-center py-8">Nenhuma mensagem importante</p>
              ) : (
                <div className="space-y-3">
                  {mensagens.map((mensagem) => (
                    <div key={mensagem.id} className="bg-indigo-50 rounded-lg p-4 border border-indigo-100">
                      <div className="flex justify-between items-start">
                        <div className="flex-1">
                          <p className="text-gray-800">{mensagem.texto}</p>
                          <p className="text-xs text-gray-500 mt-2">
                            {new Date(mensagem.data).toLocaleDateString('pt-BR')} às {new Date(mensagem.data).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })}
                          </p>
                        </div>
                        <button
                          onClick={() => handleRemoverMensagem(mensagem.id)}
                          className="ml-4 p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                        >
                          <X size={18} />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default Dashboard;
