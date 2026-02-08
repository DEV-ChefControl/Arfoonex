import { useState, useEffect } from 'react';
import { dbService } from '../db/indexedDB';
import { Plus, Pencil, Trash2, Users, BarChart3, TrendingUp, Calculator, X, FileText } from 'lucide-react';
import ConfiguracaoEmpresa from '../components/ConfiguracaoEmpresa';

function Administracao() {
  const [funcionarios, setFuncionarios] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [editingFuncionario, setEditingFuncionario] = useState(null);
  const [showCMVModal, setShowCMVModal] = useState(false);
  const [showDREModal, setShowDREModal] = useState(false);
  const [showEmpresaModal, setShowEmpresaModal] = useState(false);
  const [dreData, setDreData] = useState({
    deducoesPercentual: 5,
    pessoalPercentual: 15,
    aluguelPercentual: 8,
    energiaPercentual: 3,
    aguaPercentual: 1,
    outrosPercentual: 2,
    outrasReceitasDespesas: 0
  });
  const [formData, setFormData] = useState({
    nome: '',
    cargo: '',
    telefone: '',
    salario: 0
  });
  const [cmvData, setCmvData] = useState({
    estoqueInicial: 0,
    compras: 0,
    estoqueFinal: 0,
    cmv: 0,
    vendas: 0,
    lucroBruto: 0,
    margemLucro: 0
  });

  useEffect(() => {
    loadFuncionarios();
    loadCMVData();
  }, []);

  const loadFuncionarios = async () => {
    const funcionariosData = await dbService.getAll('funcionarios');
    setFuncionarios(funcionariosData);
  };

  const loadCMVData = async () => {
    const [produtos, vendas, movimentacoes] = await Promise.all([
      dbService.getAll('produtos'),
      dbService.getAll('vendas'),
      dbService.getAll('movimentacoes_estoque')
    ]);

    const hoje = new Date();
    const primeiroDiaMes = new Date(hoje.getFullYear(), hoje.getMonth(), 1);
    const ultimoDiaMes = new Date(hoje.getFullYear(), hoje.getMonth() + 1, 0);

    const vendasMes = vendas.filter(v => {
      const dataVenda = new Date(v.createdAt);
      return dataVenda >= primeiroDiaMes && dataVenda <= ultimoDiaMes;
    });

    const totalVendas = vendasMes.reduce((sum, v) => sum + (v.total || 0), 0);

    const comprasMes = movimentacoes.filter(m => {
      const dataMov = new Date(m.createdAt);
      return dataMov >= primeiroDiaMes && dataMov <= ultimoDiaMes && m.tipo === 'entrada';
    });

    const totalCompras = comprasMes.reduce((sum, m) => sum + (m.valor || 0), 0);

    const estoqueAtual = produtos.reduce((sum, p) => sum + ((p.custo || 0) * p.quantidade), 0);

    const cmv = (estoqueAtual * 0.3) + totalCompras;

    const lucroBruto = totalVendas - cmv;
    const margemLucro = totalVendas > 0 ? ((lucroBruto / totalVendas) * 100) : 0;

    setCmvData({
      estoqueInicial: estoqueAtual * 0.3,
      compras: totalCompras,
      estoqueFinal: estoqueAtual,
      cmv,
      vendas: totalVendas,
      lucroBruto,
      margemLucro
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (editingFuncionario) {
      await dbService.update('funcionarios', { ...formData, id: editingFuncionario.id });
    } else {
      await dbService.add('funcionarios', formData);
    }
    setShowModal(false);
    setEditingFuncionario(null);
    setFormData({ nome: '', cargo: '', telefone: '', salario: 0 });
    loadFuncionarios();
  };

  const handleEdit = (funcionario) => {
    setEditingFuncionario(funcionario);
    setFormData(funcionario);
    setShowModal(true);
  };

  const handleDelete = async (id) => {
    if (window.confirm('Tem certeza que deseja excluir este funcionário?')) {
      await dbService.delete('funcionarios', id);
      loadFuncionarios();
    }
  };

  const calcularDRE = () => {
    const receitaLiquida = cmvData.vendas * (1 - dreData.deducoesPercentual / 100);
    const lucroBruto = receitaLiquida - cmvData.cmv;
    const totalDespesas = cmvData.vendas * (dreData.pessoalPercentual + dreData.aluguelPercentual + dreData.energiaPercentual + dreData.aguaPercentual + dreData.outrosPercentual) / 100;
    const lucroOperacional = lucroBruto - totalDespesas;
    const lucroLiquido = lucroOperacional + dreData.outrasReceitasDespesas;
    const margemLiquida = (lucroLiquido / cmvData.vendas) * 100;

    return {
      receitaLiquida,
      lucroBruto,
      totalDespesas,
      lucroOperacional,
      lucroLiquido,
      margemLiquida
    };
  };

  const gerarRelatorio = async () => {
    const [produtos, vendas, pedidos] = await Promise.all([
      dbService.getAll('produtos'),
      dbService.getAll('vendas'),
      dbService.getAll('pedidos')
    ]);

    const totalVendas = vendas.reduce((sum, v) => sum + v.total, 0);
    const pedidosPendentes = pedidos.filter(p => p.status === 'pendente').length;
    const produtosBaixoEstoque = produtos.filter(p => p.quantidade < 10).length;

    alert(`
Relatório Gerencial
==================
Vendas Totais: R$ ${totalVendas.toFixed(2)}
Total de Vendas: ${vendas.length}
Pedidos Pendentes: ${pedidosPendentes}
Produtos com Baixo Estoque: ${produtosBaixoEstoque}
Funcionários Ativos: ${funcionarios.length}
CMV do Mês: R$ ${cmvData.cmv.toFixed(2)}
Lucro Bruto: R$ ${cmvData.lucroBruto.toFixed(2)}
Margem de Lucro: ${cmvData.margemLucro.toFixed(1)}%
    `);
  };

  return (
    <div className="p-8">
      <div className="flex justify-between items-center mb-8">
        <h1 className="text-3xl font-bold text-gray-800">Administração</h1>
        <div className="flex gap-3">
          <button
            onClick={() => setShowEmpresaModal(true)}
            className="flex items-center gap-2 bg-orange-600 text-white px-6 py-3 rounded-lg hover:bg-orange-700 transition-colors"
          >
            <FileText size={20} />
            Configurar DANFE
          </button>
          <button
            onClick={() => setShowCMVModal(true)}
            className="flex items-center gap-2 bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700 transition-colors"
          >
            <Calculator size={20} />
            CMV
          </button>
          <button
            onClick={() => setShowDREModal(true)}
            className="flex items-center gap-2 bg-purple-600 text-white px-6 py-3 rounded-lg hover:bg-purple-700 transition-colors"
          >
            <TrendingUp size={20} />
            DRE
          </button>
          <button
            onClick={gerarRelatorio}
            className="flex items-center gap-2 bg-green-600 text-white px-6 py-3 rounded-lg hover:bg-green-700 transition-colors"
          >
            <BarChart3 size={20} />
            Gerar Relatório
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-100">
          <div className="flex items-center gap-3 mb-2">
            <Users className="text-primary-600" size={24} />
            <h3 className="text-gray-500 text-sm font-medium">Funcionários</h3>
          </div>
          <p className="text-3xl font-bold text-gray-800">{funcionarios.length}</p>
        </div>
        <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-100">
          <div className="flex items-center gap-3 mb-2">
            <TrendingUp className="text-green-600" size={24} />
            <h3 className="text-gray-500 text-sm font-medium">Total em Salários</h3>
          </div>
          <p className="text-3xl font-bold text-gray-800">
            R$ {funcionarios.reduce((sum, f) => sum + (f.salario || 0), 0).toFixed(2)}
          </p>
        </div>
        <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-100">
          <div className="flex items-center gap-3 mb-2">
            <BarChart3 className="text-purple-600" size={24} />
            <h3 className="text-gray-500 text-sm font-medium">Média Salarial</h3>
          </div>
          <p className="text-3xl font-bold text-gray-800">
            R$ {funcionarios.length > 0 
              ? (funcionarios.reduce((sum, f) => sum + (f.salario || 0), 0) / funcionarios.length).toFixed(2)
              : '0.00'}
          </p>
        </div>
      </div>

      <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-100 mb-6">
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-xl font-semibold text-gray-800">Funcionários</h2>
          <button
            onClick={() => setShowModal(true)}
            className="flex items-center gap-2 bg-primary-600 text-white px-4 py-2 rounded-lg hover:bg-primary-700 transition-colors"
          >
            <Plus size={18} />
            Novo Funcionário
          </button>
        </div>

        <table className="w-full">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-6 py-4 text-left text-sm font-semibold text-gray-600">Nome</th>
              <th className="px-6 py-4 text-left text-sm font-semibold text-gray-600">Cargo</th>
              <th className="px-6 py-4 text-left text-sm font-semibold text-gray-600">Telefone</th>
              <th className="px-6 py-4 text-left text-sm font-semibold text-gray-600">Salário</th>
              <th className="px-6 py-4 text-left text-sm font-semibold text-gray-600">Ações</th>
            </tr>
          </thead>
          <tbody>
            {funcionarios.map((funcionario) => (
              <tr key={funcionario.id} className="border-t border-gray-100 hover:bg-gray-50">
                <td className="px-6 py-4 font-medium text-gray-800">{funcionario.nome}</td>
                <td className="px-6 py-4 text-gray-600">{funcionario.cargo}</td>
                <td className="px-6 py-4 text-gray-600">{funcionario.telefone}</td>
                <td className="px-6 py-4 text-gray-600">R$ {funcionario.salario.toFixed(2)}</td>
                <td className="px-6 py-4">
                  <div className="flex gap-2">
                    <button
                      onClick={() => handleEdit(funcionario)}
                      className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                    >
                      <Pencil size={18} />
                    </button>
                    <button
                      onClick={() => handleDelete(funcionario.id)}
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
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-xl p-8 w-full max-w-md">
            <h2 className="text-2xl font-bold text-gray-800 mb-6">
              {editingFuncionario ? 'Editar Funcionário' : 'Novo Funcionário'}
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
                  <label className="block text-sm font-medium text-gray-700 mb-2">Cargo</label>
                  <input
                    type="text"
                    required
                    value={formData.cargo}
                    onChange={(e) => setFormData({ ...formData, cargo: e.target.value })}
                    className="w-full px-4 py-3 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Telefone</label>
                  <input
                    type="text"
                    required
                    value={formData.telefone}
                    onChange={(e) => setFormData({ ...formData, telefone: e.target.value })}
                    className="w-full px-4 py-3 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Salário</label>
                  <input
                    type="number"
                    required
                    min="0"
                    step="0.01"
                    value={formData.salario}
                    onChange={(e) => setFormData({ ...formData, salario: parseFloat(e.target.value) })}
                    className="w-full px-4 py-3 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
                  />
                </div>
              </div>
              <div className="flex gap-4 mt-6">
                <button
                  type="button"
                  onClick={() => {
                    setShowModal(false);
                    setEditingFuncionario(null);
                    setFormData({ nome: '', cargo: '', telefone: '', salario: 0 });
                  }}
                  className="flex-1 px-4 py-3 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="flex-1 px-4 py-3 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition-colors"
                >
                  {editingFuncionario ? 'Atualizar' : 'Salvar'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    {showCMVModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-xl p-8 w-full max-w-4xl max-h-[90vh] overflow-auto">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-2xl font-bold text-gray-800 flex items-center gap-2">
                <Calculator size={28} />
                CMV - Custo da Mercadoria Vendida
              </h2>
              <button
                onClick={() => setShowCMVModal(false)}
                className="p-2 hover:bg-gray-100 rounded-lg"
              >
                ✕
              </button>
            </div>

            <div className="mb-6">
              <p className="text-sm text-gray-500 mb-4">
                Dados do mês: {new Date().toLocaleDateString('pt-BR', { month: 'long', year: 'numeric' })}
              </p>

              <div className="grid grid-cols-2 gap-4 mb-6">
                <div className="bg-blue-50 p-4 rounded-lg">
                  <p className="text-sm text-gray-600 mb-1">Estoque Inicial</p>
                  <p className="text-2xl font-bold text-blue-600">R$ {cmvData.estoqueInicial.toFixed(2)}</p>
                </div>
                <div className="bg-green-50 p-4 rounded-lg">
                  <p className="text-sm text-gray-600 mb-1">Compras do Mês</p>
                  <p className="text-2xl font-bold text-green-600">R$ {cmvData.compras.toFixed(2)}</p>
                </div>
                <div className="bg-purple-50 p-4 rounded-lg">
                  <p className="text-sm text-gray-600 mb-1">Estoque Final</p>
                  <p className="text-2xl font-bold text-purple-600">R$ {cmvData.estoqueFinal.toFixed(2)}</p>
                </div>
                <div className="bg-orange-50 p-4 rounded-lg">
                  <p className="text-sm text-gray-600 mb-1">CMV</p>
                  <p className="text-2xl font-bold text-orange-600">R$ {cmvData.cmv.toFixed(2)}</p>
                </div>
              </div>

              <div className="bg-gray-50 p-6 rounded-lg mb-6">
                <h3 className="text-lg font-semibold mb-4">Cálculo do CMV</h3>
                <div className="space-y-2 text-gray-700">
                  <p className="flex justify-between">
                    <span>Estoque Inicial:</span>
                    <span className="font-medium">R$ {cmvData.estoqueInicial.toFixed(2)}</span>
                  </p>
                  <p className="flex justify-between">
                    <span>(+) Compras:</span>
                    <span className="font-medium">R$ {cmvData.compras.toFixed(2)}</span>
                  </p>
                  <p className="flex justify-between">
                    <span>(-) Estoque Final:</span>
                    <span className="font-medium">R$ {cmvData.estoqueFinal.toFixed(2)}</span>
                  </p>
                  <p className="flex justify-between border-t pt-2 mt-2">
                    <span className="font-bold">(=) CMV:</span>
                    <span className="font-bold text-orange-600">R$ {cmvData.cmv.toFixed(2)}</span>
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="bg-green-100 p-4 rounded-lg">
                  <p className="text-sm text-gray-600 mb-1">Vendas Totais</p>
                  <p className="text-2xl font-bold text-green-700">R$ {cmvData.vendas.toFixed(2)}</p>
                </div>
                <div className="bg-blue-100 p-4 rounded-lg">
                  <p className="text-sm text-gray-600 mb-1">Lucro Bruto</p>
                  <p className="text-2xl font-bold text-blue-700">R$ {cmvData.lucroBruto.toFixed(2)}</p>
                </div>
              </div>

              <div className="mt-6 bg-gradient-to-r from-blue-500 to-purple-500 p-6 rounded-lg text-white">
                <h3 className="text-lg font-semibold mb-2">Margem de Lucro</h3>
                <p className="text-4xl font-bold">{cmvData.margemLucro.toFixed(1)}%</p>
              </div>
            </div>
          </div>
        </div>
      )}

      {showDREModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-xl p-8 w-full max-w-4xl max-h-[90vh] overflow-y-auto">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-2xl font-bold text-gray-800">DRE - Demonstrativo do Resultado do Exercício</h2>
              <button onClick={() => setShowDREModal(false)} className="text-gray-500 hover:text-gray-700">
                <X size={24} />
              </button>
            </div>

            <div className="space-y-4">
              <div className="bg-green-50 p-4 rounded-lg">
                <div className="flex justify-between items-center">
                  <div>
                    <h3 className="font-semibold text-gray-700">Receita Bruta</h3>
                    <p className="text-sm text-gray-500">Vendas totais do período (automático)</p>
                  </div>
                  <p className="text-2xl font-bold text-green-600">R$ {cmvData.vendas.toFixed(2)}</p>
                </div>
              </div>

              <div className="bg-red-50 p-4 rounded-lg">
                <div className="flex justify-between items-center mb-2">
                  <div>
                    <h3 className="font-semibold text-gray-700">(-) Deduções</h3>
                    <p className="text-sm text-gray-500">Devoluções e descontos</p>
                  </div>
                  <p className="text-2xl font-bold text-red-600">R$ {(cmvData.vendas * dreData.deducoesPercentual / 100).toFixed(2)}</p>
                </div>
                <div className="flex items-center gap-2">
                  <label className="text-sm text-gray-600">Percentual:</label>
                  <input
                    type="number"
                    value={dreData.deducoesPercentual}
                    onChange={(e) => setDreData({...dreData, deducoesPercentual: parseFloat(e.target.value) || 0})}
                    className="w-20 px-2 py-1 border rounded"
                    min="0"
                    max="100"
                    step="0.1"
                  />
                  <span className="text-sm text-gray-600">%</span>
                </div>
              </div>

              <div className="bg-blue-50 p-4 rounded-lg">
                <div className="flex justify-between items-center">
                  <div>
                    <h3 className="font-semibold text-gray-700">(=) Receita Líquida</h3>
                    <p className="text-sm text-gray-500">Vendas - Deduções</p>
                  </div>
                  <p className="text-2xl font-bold text-blue-600">R$ {(cmvData.vendas * (1 - dreData.deducoesPercentual / 100)).toFixed(2)}</p>
                </div>
              </div>

              <div className="bg-orange-50 p-4 rounded-lg">
                <div className="flex justify-between items-center">
                  <div>
                    <h3 className="font-semibold text-gray-700">(-) CMV</h3>
                    <p className="text-sm text-gray-500">Custo dos Produtos Vendidos (automático)</p>
                  </div>
                  <p className="text-2xl font-bold text-orange-600">R$ {cmvData.cmv.toFixed(2)}</p>
                </div>
              </div>

              <div className="bg-purple-50 p-4 rounded-lg">
                <div className="flex justify-between items-center">
                  <div>
                    <h3 className="font-semibold text-gray-700">(=) Lucro Bruto</h3>
                    <p className="text-sm text-gray-500">Receita Líquida - CMV</p>
                  </div>
                  <p className="text-2xl font-bold text-purple-600">R$ {(cmvData.vendas * (1 - dreData.deducoesPercentual / 100) - cmvData.cmv).toFixed(2)}</p>
                </div>
              </div>

              <div className="bg-gray-50 p-4 rounded-lg">
                <h3 className="font-semibold text-gray-700 mb-3">Despesas Operacionais (ajustável)</h3>
                <div className="space-y-2">
                  <div className="flex justify-between items-center">
                    <span>Pessoal (Salários + Encargos)</span>
                    <div className="flex items-center gap-2">
                      <input
                        type="number"
                        value={dreData.pessoalPercentual}
                        onChange={(e) => setDreData({...dreData, pessoalPercentual: parseFloat(e.target.value) || 0})}
                        className="w-20 px-2 py-1 border rounded"
                        min="0"
                        max="100"
                        step="0.1"
                      />
                      <span className="text-sm text-gray-600">%</span>
                      <span className="font-medium">R$ {(cmvData.vendas * dreData.pessoalPercentual / 100).toFixed(2)}</span>
                    </div>
                  </div>
                  <div className="flex justify-between items-center">
                    <span>Aluguel</span>
                    <div className="flex items-center gap-2">
                      <input
                        type="number"
                        value={dreData.aluguelPercentual}
                        onChange={(e) => setDreData({...dreData, aluguelPercentual: parseFloat(e.target.value) || 0})}
                        className="w-20 px-2 py-1 border rounded"
                        min="0"
                        max="100"
                        step="0.1"
                      />
                      <span className="text-sm text-gray-600">%</span>
                      <span className="font-medium">R$ {(cmvData.vendas * dreData.aluguelPercentual / 100).toFixed(2)}</span>
                    </div>
                  </div>
                  <div className="flex justify-between items-center">
                    <span>Energia Elétrica</span>
                    <div className="flex items-center gap-2">
                      <input
                        type="number"
                        value={dreData.energiaPercentual}
                        onChange={(e) => setDreData({...dreData, energiaPercentual: parseFloat(e.target.value) || 0})}
                        className="w-20 px-2 py-1 border rounded"
                        min="0"
                        max="100"
                        step="0.1"
                      />
                      <span className="text-sm text-gray-600">%</span>
                      <span className="font-medium">R$ {(cmvData.vendas * dreData.energiaPercentual / 100).toFixed(2)}</span>
                    </div>
                  </div>
                  <div className="flex justify-between items-center">
                    <span>Água e Esgoto</span>
                    <div className="flex items-center gap-2">
                      <input
                        type="number"
                        value={dreData.aguaPercentual}
                        onChange={(e) => setDreData({...dreData, aguaPercentual: parseFloat(e.target.value) || 0})}
                        className="w-20 px-2 py-1 border rounded"
                        min="0"
                        max="100"
                        step="0.1"
                      />
                      <span className="text-sm text-gray-600">%</span>
                      <span className="font-medium">R$ {(cmvData.vendas * dreData.aguaPercentual / 100).toFixed(2)}</span>
                    </div>
                  </div>
                  <div className="flex justify-between items-center">
                    <span>Outros</span>
                    <div className="flex items-center gap-2">
                      <input
                        type="number"
                        value={dreData.outrosPercentual}
                        onChange={(e) => setDreData({...dreData, outrosPercentual: parseFloat(e.target.value) || 0})}
                        className="w-20 px-2 py-1 border rounded"
                        min="0"
                        max="100"
                        step="0.1"
                      />
                      <span className="text-sm text-gray-600">%</span>
                      <span className="font-medium">R$ {(cmvData.vendas * dreData.outrosPercentual / 100).toFixed(2)}</span>
                    </div>
                  </div>
                  <div className="flex justify-between border-t pt-2 mt-2">
                    <span className="font-bold">Total Despesas</span>
                    <span className="font-bold text-red-600">R$ {(cmvData.vendas * (dreData.pessoalPercentual + dreData.aluguelPercentual + dreData.energiaPercentual + dreData.aguaPercentual + dreData.outrosPercentual) / 100).toFixed(2)}</span>
                  </div>
                </div>
              </div>

              <div className="bg-indigo-50 p-4 rounded-lg">
                <div className="flex justify-between items-center">
                  <div>
                    <h3 className="font-semibold text-gray-700">(=) Lucro Operacional</h3>
                    <p className="text-sm text-gray-500">Lucro Bruto - Despesas Operacionais</p>
                  </div>
                  <p className="text-2xl font-bold text-indigo-600">R$ {((cmvData.vendas * (1 - dreData.deducoesPercentual / 100) - cmvData.cmv) - cmvData.vendas * (dreData.pessoalPercentual + dreData.aluguelPercentual + dreData.energiaPercentual + dreData.aguaPercentual + dreData.outrosPercentual) / 100).toFixed(2)}</p>
                </div>
              </div>

              <div className="bg-teal-50 p-4 rounded-lg">
                <div className="flex justify-between items-center mb-2">
                  <div>
                    <h3 className="font-semibold text-gray-700">(+/-) Outras Receitas/Despesas</h3>
                    <p className="text-sm text-gray-500">Juros, multas, etc.</p>
                  </div>
                  <p className="text-2xl font-bold text-teal-600">R$ {dreData.outrasReceitasDespesas.toFixed(2)}</p>
                </div>
                <div className="flex items-center gap-2">
                  <label className="text-sm text-gray-600">Valor:</label>
                  <input
                    type="number"
                    value={dreData.outrasReceitasDespesas}
                    onChange={(e) => setDreData({...dreData, outrasReceitasDespesas: parseFloat(e.target.value) || 0})}
                    className="w-32 px-2 py-1 border rounded"
                    step="0.01"
                  />
                </div>
              </div>

              <div className="bg-gradient-to-r from-green-500 to-emerald-500 p-6 rounded-lg text-white">
                <div className="flex justify-between items-center">
                  <div>
                    <h3 className="text-xl font-bold mb-1">(=) Lucro Líquido</h3>
                    <p className="text-sm opacity-90">Resultado final do período</p>
                  </div>
                  <p className="text-4xl font-bold">R$ {((cmvData.vendas * (1 - dreData.deducoesPercentual / 100) - cmvData.cmv) - cmvData.vendas * (dreData.pessoalPercentual + dreData.aluguelPercentual + dreData.energiaPercentual + dreData.aguaPercentual + dreData.outrosPercentual) / 100 + dreData.outrasReceitasDespesas).toFixed(2)}</p>
                </div>
              </div>

              {(() => {
              const dre = calcularDRE();
              return (
                <>
                  <div className="bg-gray-100 p-4 rounded-lg">
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <p className="text-sm text-gray-600 mb-1">Margem Líquida</p>
                        <p className="text-2xl font-bold text-gray-800">
                          {dre.margemLiquida.toFixed(1)}%
                        </p>
                      </div>
                      <div>
                        <p className="text-sm text-gray-600 mb-1">Margem Operacional</p>
                        <p className="text-2xl font-bold text-gray-800">
                          {dre.margemLiquida.toFixed(1)}%
                        </p>
                      </div>
                    </div>
                  </div>
                </>
              );
            })()}
            </div>
          </div>
        </div>
      )}

      {showEmpresaModal && (
        <ConfiguracaoEmpresa onClose={() => setShowEmpresaModal(false)} />
      )}
    </div>
  );
}

export default Administracao;
