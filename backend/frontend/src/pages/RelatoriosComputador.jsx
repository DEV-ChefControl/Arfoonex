import { useState, useEffect } from 'react';
import { dbService } from '../db/indexedDB';
import { FileText, Download, Calendar, Package, DollarSign, Activity } from 'lucide-react';

function RelatoriosComputador({ computadorId, onBack }) {
  const [computador, setComputador] = useState(null);
  const [relatorio, setRelatorio] = useState({
    vendas: [],
    pedidos: [],
    movimentacoes: [],
    totalVendas: 0,
    totalPedidos: 0,
    faturamento: 0
  });

  useEffect(() => {
    loadDados();
  }, [computadorId]);

  const loadDados = async () => {
    const computadorData = await dbService.get('computadores', computadorId);
    setComputador(computadorData);

    const [vendas, pedidos, movimentacoes] = await Promise.all([
      dbService.getAll('vendas'),
      dbService.getAll('pedidos'),
      dbService.getAll('movimentacoes_estoque')
    ]);

    const hoje = new Date().toISOString().split('T')[0];
    const vendasHoje = vendas.filter(v => v.createdAt.startsWith(hoje));
    const pedidosHoje = pedidos.filter(p => p.createdAt.startsWith(hoje));

    setRelatorio({
      vendas: vendasHoje,
      pedidos: pedidosHoje,
      movimentacoes: movimentacoes.slice(-10),
      totalVendas: vendasHoje.length,
      totalPedidos: pedidosHoje.length,
      faturamento: vendasHoje.reduce((sum, v) => sum + (v.total || 0), 0)
    });
  };

  const exportarRelatorio = () => {
    const texto = `
RELATÓRIO DO COMPUTADOR
========================
Computador: ${computador?.nome}
Tipo: ${computador?.tipo}
IP: ${computador?.ip}
Data: ${new Date().toLocaleString('pt-BR')}

ESTATÍSTICAS DO DIA
===================
Vendas Realizadas: ${relatorio.totalVendas}
Pedidos Realizados: ${relatorio.totalPedidos}
Faturamento: R$ ${relatorio.faturamento.toFixed(2)}

ÚLTIMAS VENDAS
==============
${relatorio.vendas.map(v => 
  `- ${new Date(v.createdAt).toLocaleTimeString('pt-BR')}: R$ ${v.total.toFixed(2)} (${v.tipoPagamento})`
).join('\n')}

ÚLTIMOS PEDIDOS
===============
${relatorio.pedidos.map(p => 
  `- ${new Date(p.createdAt).toLocaleTimeString('pt-BR')}: ${p.cliente} - ${p.itens.join(', ')}`
).join('\n')}
    `;

    const blob = new Blob([texto], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `relatorio_${computador?.nome}_${new Date().toISOString().split('T')[0]}.txt`;
    a.click();
  };

  if (!computador) {
    return <div className="p-8">Carregando...</div>;
  }

  return (
    <div className="p-8">
      <div className="flex items-center justify-between mb-8">
        <div>
          <button onClick={onBack} className="text-primary-600 hover:text-primary-700 mb-4">
            ← Voltar
          </button>
          <h1 className="text-3xl font-bold text-gray-800">
            Relatório: {computador.nome}
          </h1>
          <p className="text-gray-500 mt-2">
            Tipo: {computador.tipo === 'caixa' ? 'Caixa' :
                   computador.tipo === 'estoque' ? 'Estoque' :
                   computador.tipo === 'adm' ? 'ADM' :
                   computador.tipo === 'tv_cozinha' ? 'TV Cozinha' :
                   computador.tipo}
          </p>
        </div>
        <button
          onClick={exportarRelatorio}
          className="flex items-center gap-2 bg-green-600 text-white px-6 py-3 rounded-lg hover:bg-green-700 transition-colors"
        >
          <Download size={20} />
          Exportar Relatório
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
        <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-100">
          <div className="flex items-center gap-3 mb-2">
            <DollarSign className="text-green-600" size={24} />
            <h3 className="text-gray-500 text-sm font-medium">Faturamento Hoje</h3>
          </div>
          <p className="text-3xl font-bold text-gray-800">
            R$ {relatorio.faturamento.toFixed(2)}
          </p>
        </div>
        <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-100">
          <div className="flex items-center gap-3 mb-2">
            <FileText className="text-blue-600" size={24} />
            <h3 className="text-gray-500 text-sm font-medium">Vendas Hoje</h3>
          </div>
          <p className="text-3xl font-bold text-gray-800">{relatorio.totalVendas}</p>
        </div>
        <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-100">
          <div className="flex items-center gap-3 mb-2">
            <Activity className="text-yellow-600" size={24} />
            <h3 className="text-gray-500 text-sm font-medium">Pedidos Hoje</h3>
          </div>
          <p className="text-3xl font-bold text-gray-800">{relatorio.totalPedidos}</p>
        </div>
        <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-100">
          <div className="flex items-center gap-3 mb-2">
            <Calendar className="text-purple-600" size={24} />
            <h3 className="text-gray-500 text-sm font-medium">Data</h3>
          </div>
          <p className="text-3xl font-bold text-gray-800">
            {new Date().toLocaleDateString('pt-BR')}
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-100">
          <h3 className="text-xl font-semibold text-gray-800 mb-4 flex items-center gap-2">
            <FileText className="text-blue-600" />
            Últimas Vendas
          </h3>
          <div className="space-y-3">
            {relatorio.vendas.length === 0 ? (
              <p className="text-gray-500 text-center py-8">Nenhuma venda hoje</p>
            ) : (
              relatorio.vendas.map((venda) => (
                <div key={venda.id} className="flex justify-between items-center p-3 bg-gray-50 rounded-lg">
                  <div>
                    <p className="font-medium text-gray-800">
                      {new Date(venda.createdAt).toLocaleTimeString('pt-BR')}
                    </p>
                    <p className="text-sm text-gray-500 capitalize">{venda.tipoPagamento}</p>
                  </div>
                  <p className="font-bold text-green-600">R$ {venda.total.toFixed(2)}</p>
                </div>
              ))
            )}
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-100">
          <h3 className="text-xl font-semibold text-gray-800 mb-4 flex items-center gap-2">
            <Activity className="text-yellow-600" />
            Últimos Pedidos
          </h3>
          <div className="space-y-3">
            {relatorio.pedidos.length === 0 ? (
              <p className="text-gray-500 text-center py-8">Nenhum pedido hoje</p>
            ) : (
              relatorio.pedidos.map((pedido) => (
                <div key={pedido.id} className="p-3 bg-gray-50 rounded-lg">
                  <p className="font-medium text-gray-800 mb-1">{pedido.cliente}</p>
                  <p className="text-sm text-gray-500">
                    {new Date(pedido.createdAt).toLocaleTimeString('pt-BR')} - {pedido.itens.join(', ')}
                  </p>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export default RelatoriosComputador;
