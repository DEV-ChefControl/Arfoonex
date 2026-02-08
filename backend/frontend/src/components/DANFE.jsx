import { useState, useEffect } from 'react';
import { FileText, Download, Printer, Share2, X } from 'lucide-react';

function DANFE({ venda, empresa, onClose }) {
  const [showPrintPreview, setShowPrintPreview] = useState(false);

  const formatarMoeda = (valor) => {
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL'
    }).format(valor || 0);
  };

  const formatarData = (data) => {
    if (!data) return '';
    return new Date(data).toLocaleString('pt-BR');
  };

  const calcularTotal = () => {
    if (!venda?.itens) return 0;
    return venda.itens.reduce((total, item) => total + (item.preco * item.quantidade), 0);
  };

  const calcularImpostos = () => {
    const total = calcularTotal();
    return {
      icms: total * 0.12,
      ipi: total * 0.05,
      pis: total * 0.0165,
      cofins: total * 0.076
    };
  };

  const impostos = calcularImpostos();

  const handlePrint = () => {
    window.print();
  };

  const handleDownloadPDF = () => {
    const element = document.getElementById('danfe-content');
    const printWindow = window.open('', '_blank');
    printWindow.document.write(`
      <html>
        <head>
          <title>DANFE - ${venda?.id || '000000'}</title>
          <style>
            body { font-family: Arial, sans-serif; margin: 20px; }
            .danfe { max-width: 800px; margin: 0 auto; border: 2px solid #000; padding: 20px; }
            .header { border-bottom: 2px solid #000; padding-bottom: 10px; margin-bottom: 20px; }
            .section { margin-bottom: 20px; }
            .section-title { font-weight: bold; background: #f0f0f0; padding: 5px; margin-bottom: 10px; }
            .row { display: flex; justify-content: space-between; margin-bottom: 5px; }
            .col { flex: 1; }
            table { width: 100%; border-collapse: collapse; margin-top: 10px; }
            th, td { border: 1px solid #000; padding: 8px; text-align: left; }
            th { background: #f0f0f0; }
            .total { font-weight: bold; font-size: 14px; }
            .footer { margin-top: 30px; border-top: 2px solid #000; padding-top: 10px; font-size: 12px; }
          </style>
        </head>
        <body>
          ${element.innerHTML}
        </body>
      </html>
    `);
    printWindow.document.close();
    printWindow.print();
  };

  const handleShare = async () => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: `DANFE - ${venda?.id || '000000'}`,
          text: `DANFE da venda ${venda?.id || '000000'} - Total: ${formatarMoeda(calcularTotal())}`,
        });
      } catch (err) {
        console.error('Erro ao compartilhar:', err);
      }
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-xl max-w-4xl w-full max-h-[95vh] overflow-y-auto">
        <div className="sticky top-0 bg-white border-b border-gray-200 p-4 flex justify-between items-center z-10">
          <h2 className="text-xl font-bold text-gray-800">DANFE - Documento Auxiliar da Nota Fiscal</h2>
          <button
            onClick={onClose}
            className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
          >
            <X size={24} />
          </button>
        </div>

        <div className="p-6">
          <div id="danfe-content" className="danfe">
            {/* Header */}
            <div className="header border-b-2 border-black pb-4 mb-6">
              <div className="flex justify-between items-start">
                <div className="flex-1">
                  <h1 className="text-2xl font-bold text-gray-800 mb-2">DANFE</h1>
                  <p className="text-sm text-gray-600">Documento Auxiliar da Nota Fiscal Eletrônica</p>
                </div>
                <div className="text-right">
                  <p className="text-sm text-gray-600">Nº: <span className="font-bold">{venda?.id || '000000'}</span></p>
                  <p className="text-sm text-gray-600">Série: 001</p>
                  <p className="text-sm text-gray-600">Emissão: {formatarData(venda?.createdAt)}</p>
                </div>
              </div>
            </div>

            {/* Dados da Empresa */}
            <div className="section mb-6">
              <h3 className="section-title font-bold bg-gray-100 p-2 mb-2">DADOS DO EMITENTE</h3>
              <div className="row">
                <div className="col">
                  <p className="font-bold text-gray-800">{empresa?.nome || 'Empresa não configurada'}</p>
                  <p className="text-sm text-gray-600">CNPJ: {empresa?.cnpj || '00.000.000/0000-00'}</p>
                  <p className="text-sm text-gray-600">IE: {empresa?.inscricaoEstadual || '000000000'}</p>
                  <p className="text-sm text-gray-600">IM: {empresa?.inscricaoMunicipal || '00000'}</p>
                </div>
              </div>
              <div className="row mt-2">
                <div className="col">
                  <p className="text-sm text-gray-600">Endereço: {empresa?.endereco || 'Rua Exemplo, 123'}</p>
                  <p className="text-sm text-gray-600">
                    {empresa?.cidade || 'Cidade'} - {empresa?.uf || 'UF'} - CEP: {empresa?.cep || '00000-000'}
                  </p>
                  <p className="text-sm text-gray-600">Telefone: {empresa?.telefone || '(00) 0000-0000'}</p>
                </div>
              </div>
            </div>

            {/* Dados do Cliente */}
            <div className="section mb-6">
              <h3 className="section-title font-bold bg-gray-100 p-2 mb-2">DADOS DO DESTINATÁRIO</h3>
              <div className="row">
                <div className="col">
                  <p className="font-bold text-gray-800">{venda?.cliente || 'Consumidor Final'}</p>
                  <p className="text-sm text-gray-600">CPF/CNPJ: {venda?.cpfCnpj || '000.000.000-00'}</p>
                  {venda?.endereco && (
                    <p className="text-sm text-gray-600">Endereço: {venda.endereco}</p>
                  )}
                </div>
              </div>
            </div>

            {/* Itens da Nota */}
            <div className="section mb-6">
              <h3 className="section-title font-bold bg-gray-100 p-2 mb-2">DADOS DOS PRODUTOS/SERVIÇOS</h3>
              <table className="w-full border-collapse border border-black">
                <thead>
                  <tr className="bg-gray-100">
                    <th className="border border-black p-2 text-left">Cód</th>
                    <th className="border border-black p-2 text-left">Descrição</th>
                    <th className="border border-black p-2 text-right">NCM</th>
                    <th className="border border-black p-2 text-right">Qtd</th>
                    <th className="border border-black p-2 text-right">Un</th>
                    <th className="border border-black p-2 text-right">Vl. Unit</th>
                    <th className="border border-black p-2 text-right">Vl. Total</th>
                  </tr>
                </thead>
                <tbody>
                  {venda?.itens?.map((item, index) => (
                    <tr key={index}>
                      <td className="border border-black p-2">{index + 1}</td>
                      <td className="border border-black p-2">{item.nome || item.descricao || 'Produto'}</td>
                      <td className="border border-black p-2 text-right">00000000</td>
                      <td className="border border-black p-2 text-right">{item.quantidade || 1}</td>
                      <td className="border border-black p-2 text-right">UN</td>
                      <td className="border border-black p-2 text-right">{formatarMoeda(item.preco)}</td>
                      <td className="border border-black p-2 text-right">{formatarMoeda(item.preco * item.quantidade)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Cálculos */}
            <div className="section mb-6">
              <h3 className="section-title font-bold bg-gray-100 p-2 mb-2">CÁLCULO DO IMPOSTO</h3>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <div className="row">
                    <span className="text-sm text-gray-600">Base de Cálculo ICMS:</span>
                    <span className="text-sm font-bold text-gray-800">{formatarMoeda(calcularTotal())}</span>
                  </div>
                  <div className="row">
                    <span className="text-sm text-gray-600">Valor do ICMS:</span>
                    <span className="text-sm font-bold text-gray-800">{formatarMoeda(impostos.icms)}</span>
                  </div>
                  <div className="row">
                    <span className="text-sm text-gray-600">Base de Cálculo IPI:</span>
                    <span className="text-sm font-bold text-gray-800">{formatarMoeda(calcularTotal())}</span>
                  </div>
                  <div className="row">
                    <span className="text-sm text-gray-600">Valor do IPI:</span>
                    <span className="text-sm font-bold text-gray-800">{formatarMoeda(impostos.ipi)}</span>
                  </div>
                </div>
                <div>
                  <div className="row">
                    <span className="text-sm text-gray-600">Valor do PIS:</span>
                    <span className="text-sm font-bold text-gray-800">{formatarMoeda(impostos.pis)}</span>
                  </div>
                  <div className="row">
                    <span className="text-sm text-gray-600">Valor do COFINS:</span>
                    <span className="text-sm font-bold text-gray-800">{formatarMoeda(impostos.cofins)}</span>
                  </div>
                  <div className="row">
                    <span className="text-sm text-gray-600">Outros Custos:</span>
                    <span className="text-sm font-bold text-gray-800">R$ 0,00</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Totais */}
            <div className="section mb-6 border-t-2 border-black pt-4">
              <div className="row">
                <span className="text-lg font-bold text-gray-800">Total da Nota Fiscal:</span>
                <span className="text-lg font-bold text-gray-800">{formatarMoeda(calcularTotal())}</span>
              </div>
              <div className="row">
                <span className="text-sm text-gray-600">Forma de Pagamento:</span>
                <span className="text-sm font-bold text-gray-800">{venda?.formaPagamento || 'Dinheiro'}</span>
              </div>
            </div>

            {/* Informações Adicionais */}
            <div className="section mb-6">
              <h3 className="section-title font-bold bg-gray-100 p-2 mb-2">INFORMAÇÕES ADICIONAIS</h3>
              <div className="row">
                <div className="col">
                  <p className="text-sm text-gray-600">Data de Entrada/Saída: {formatarData(venda?.createdAt)}</p>
                  <p className="text-sm text-gray-600">Hora de Entrada/Saída: {new Date(venda?.createdAt).toLocaleTimeString('pt-BR')}</p>
                  <p className="text-sm text-gray-600">Chave de Acesso: {venda?.chaveAcesso || '00000000000000000000000000000000000000000000'}</p>
                </div>
              </div>
              <div className="row mt-2">
                <div className="col">
                  <p className="text-sm text-gray-600">Informações Complementares: {venda?.informacoesAdicionais || 'Documento emitido por ME ou EPP optante pelo Simples Nacional. Não gera direito a crédito fiscal de ICMS e IPI.'}</p>
                </div>
              </div>
            </div>

            {/* Footer */}
            <div className="footer border-t-2 border-black pt-4 mt-6">
              <div className="grid grid-cols-3 gap-4 text-center">
                <div>
                  <p className="text-sm text-gray-600 mb-8">Local e Data</p>
                  <p className="text-sm text-gray-600">{empresa?.cidade || 'Cidade'}, {new Date().toLocaleDateString('pt-BR')}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-600 mb-8">Assinatura do Emitente</p>
                  <p className="text-sm text-gray-600">_________________________</p>
                </div>
                <div>
                  <p className="text-sm text-gray-600 mb-8">Assinatura do Destinatário</p>
                  <p className="text-sm text-gray-600">_________________________</p>
                </div>
              </div>
              <p className="text-xs text-gray-500 mt-4 text-center">
                Consulte a autenticidade da nota fiscal eletrônica no portal nacional da SEFAZ
              </p>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex gap-4 mt-6 pt-4 border-t border-gray-200">
            <button
              onClick={handlePrint}
              className="flex-1 flex items-center justify-center gap-2 px-4 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
            >
              <Printer size={20} />
              Imprimir
            </button>
            <button
              onClick={handleDownloadPDF}
              className="flex-1 flex items-center justify-center gap-2 px-4 py-3 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors"
            >
              <Download size={20} />
              Baixar PDF
            </button>
            <button
              onClick={handleShare}
              className="flex-1 flex items-center justify-center gap-2 px-4 py-3 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors"
            >
              <Share2 size={20} />
              Compartilhar
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default DANFE;
