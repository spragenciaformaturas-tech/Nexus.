import React from 'react';
import { RelatorioComercialItem, RelatorioComercialFiltros, RelatorioComercialIndicadores } from '../types/types';
import { formatBRDate, formatMoneyBR } from '../utils/relatorioComercialUtils';
import { Printer, X } from 'lucide-react';

interface RelatorioComercialPrintModalProps {
  isOpen: boolean;
  onClose: () => void;
  items: RelatorioComercialItem[];
  filtros: RelatorioComercialFiltros;
  indicadores: RelatorioComercialIndicadores;
  hideFinancialValues: boolean;
}

export const RelatorioComercialPrintModal: React.FC<RelatorioComercialPrintModalProps> = ({
  isOpen,
  onClose,
  items,
  filtros,
  indicadores,
  hideFinancialValues
}) => {
  if (!isOpen) return null;

  const dataGeracao = new Date().toLocaleDateString('pt-BR') + ' às ' + new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });

  const handlePrint = () => {
    window.print();
  };

  const filtrosTextoParts: string[] = [];
  if (filtros.buscaTexto) filtrosTextoParts.push(`Busca: "${filtros.buscaTexto}"`);
  if (filtros.dataCadastroDe || filtros.dataCadastroAte) {
    filtrosTextoParts.push(`Cadastro: ${formatBRDate(filtros.dataCadastroDe) || 'Início'} até ${formatBRDate(filtros.dataCadastroAte) || 'Hoje'}`);
  }
  if (filtros.dataInicioDe || filtros.dataInicioAte) {
    filtrosTextoParts.push(`Início Negoc.: ${formatBRDate(filtros.dataInicioDe) || 'Início'} até ${formatBRDate(filtros.dataInicioAte) || 'Hoje'}`);
  }
  if (filtros.dataFechamentoDe || filtros.dataFechamentoAte) {
    filtrosTextoParts.push(`Fechamento: ${formatBRDate(filtros.dataFechamentoDe) || 'Início'} até ${formatBRDate(filtros.dataFechamentoAte) || 'Hoje'}`);
  }
  if (filtros.cidade && filtros.cidade !== 'all') filtrosTextoParts.push(`Cidade: ${filtros.cidade}`);
  if (filtros.instituicao && filtros.instituicao !== 'all') filtrosTextoParts.push(`Instituição: ${filtros.instituicao}`);
  if (filtros.curso && filtros.curso !== 'all') filtrosTextoParts.push(`Curso: ${filtros.curso}`);
  if (filtros.anoFormatura && filtros.anoFormatura !== 'all') filtrosTextoParts.push(`Ano: ${filtros.anoFormatura}`);
  if (filtros.status && filtros.status !== 'all') filtrosTextoParts.push(`Status: ${filtros.status}`);
  if (filtros.responsavelComercial && filtros.responsavelComercial !== 'all') filtrosTextoParts.push(`Resp: ${filtros.responsavelComercial}`);

  const filtrosTexto = filtrosTextoParts.length > 0 ? filtrosTextoParts.join(' • ') : 'Nenhum filtro restritivo aplicado (base completa)';

  return (
    <div className="fixed inset-0 z-[100] bg-black/90 backdrop-blur-md flex flex-col items-center justify-start p-4 sm:p-6 overflow-y-auto">
      {/* Action Bar (Hides during print via @media print) */}
      <div className="w-full max-w-6xl flex justify-between items-center mb-4 print:hidden bg-[#171717] border border-[#2A2A2A] rounded-2xl px-5 py-3">
        <div className="flex items-center space-x-2">
          <Printer className="w-5 h-5 text-[#C9A227]" />
          <span className="text-sm font-bold text-white font-mono">
            Versão de Impressão — Relatório Comercial ({items.length} registros)
          </span>
        </div>
        <div className="flex items-center space-x-3">
          <button
            onClick={handlePrint}
            className="px-4 py-2 bg-[#C9A227] hover:bg-[#B8860B] text-black font-mono font-bold text-xs rounded-xl flex items-center cursor-pointer shadow-lg transition-colors"
          >
            <Printer className="w-4 h-4 mr-1.5" /> Confirmar Impressão
          </button>
          <button
            onClick={onClose}
            className="px-3.5 py-2 bg-[#2A2A2A] hover:bg-[#333] text-white font-mono text-xs rounded-xl flex items-center cursor-pointer transition-colors"
          >
            <X className="w-4 h-4 mr-1" /> Fechar
          </button>
        </div>
      </div>

      {/* Printable Sheet (A4 Styled Paper) */}
      <div 
        id="nexus-printable-report"
        className="w-full max-w-6xl bg-white text-slate-900 rounded-xl p-8 shadow-2xl print:p-0 print:m-0 print:shadow-none print:w-full print:max-w-none print:rounded-none"
      >
        {/* Print Stylesheet */}
        <style dangerouslySetInnerHTML={{ __html: `
          @media print {
            body * {
              visibility: hidden;
            }
            #nexus-printable-report, #nexus-printable-report * {
              visibility: visible;
            }
            #nexus-printable-report {
              position: absolute;
              left: 0;
              top: 0;
              width: 100%;
              margin: 0;
              padding: 10mm;
              background: white !important;
              color: black !important;
            }
            @page {
              size: A4 landscape;
              margin: 10mm;
            }
            table {
              page-break-inside: auto;
            }
            tr {
              page-break-inside: avoid;
              page-break-after: auto;
            }
            thead {
              display: table-header-group;
            }
            tfoot {
              display: table-footer-group;
            }
          }
        `}} />

        {/* Header do Relatório */}
        <div className="border-b-2 border-[#C9A227] pb-4 mb-4 flex justify-between items-start">
          <div>
            <div className="flex items-center space-x-2">
              <span className="bg-black text-white px-2 py-0.5 rounded text-xs font-mono font-black tracking-widest">
                NEXUS
              </span>
              <h1 className="text-xl font-black text-slate-900 tracking-tight">
                RELATÓRIO COMERCIAL DE NEGOCIAÇÕES
              </h1>
            </div>
            <p className="text-xs text-slate-600 mt-1">
              Histórico completo de negociações comerciais, valores trabalhados e prazos de fechamento
            </p>
          </div>
          <div className="text-right text-xs text-slate-500 font-mono">
            <p><strong>Emissão:</strong> {dataGeracao}</p>
            <p><strong>Total de Registros:</strong> {items.length}</p>
          </div>
        </div>

        {/* Filtros Aplicados */}
        <div className="bg-slate-50 border border-slate-200 rounded-lg p-2.5 mb-4 text-[11px] text-slate-700">
          <strong>Filtros Aplicados:</strong> {filtrosTexto}
        </div>

        {/* Indicadores Comerciais */}
        <div className="grid grid-cols-7 gap-2 mb-6">
          <div className="bg-slate-50 border border-slate-200 rounded p-2 text-center">
            <span className="text-[9px] font-mono text-slate-500 uppercase block">Total Negociações</span>
            <span className="text-sm font-black text-slate-900">{indicadores.totalNegociacoes}</span>
          </div>
          <div className="bg-emerald-50 border border-emerald-200 rounded p-2 text-center">
            <span className="text-[9px] font-mono text-emerald-800 uppercase block">Fechadas</span>
            <span className="text-sm font-black text-emerald-700">{indicadores.turmasFechadas}</span>
          </div>
          <div className="bg-amber-50 border border-amber-200 rounded p-2 text-center">
            <span className="text-[9px] font-mono text-amber-800 uppercase block">Em Andamento</span>
            <span className="text-sm font-black text-amber-700">{indicadores.negociacoesAbertas}</span>
          </div>
          <div className="bg-rose-50 border border-rose-200 rounded p-2 text-center">
            <span className="text-[9px] font-mono text-rose-800 uppercase block">Perdidas / Cancel.</span>
            <span className="text-sm font-black text-rose-700">{indicadores.negociacoesPerdidas}</span>
          </div>
          <div className="bg-slate-50 border border-slate-200 rounded p-2 text-center">
            <span className="text-[9px] font-mono text-slate-500 uppercase block">Total Fechado</span>
            <span className="text-xs font-black text-emerald-700 block truncate">
              {formatMoneyBR(indicadores.somaValoresFechados, hideFinancialValues)}
            </span>
          </div>
          <div className="bg-slate-50 border border-slate-200 rounded p-2 text-center">
            <span className="text-[9px] font-mono text-slate-500 uppercase block">Média Início-Fech.</span>
            <span className="text-xs font-black text-slate-900 block truncate">
              {indicadores.tempoMedioDias !== null ? `${indicadores.tempoMedioDias} dias` : 'Não inf.'}
            </span>
          </div>
          <div className="bg-slate-50 border border-slate-200 rounded p-2 text-center">
            <span className="text-[9px] font-mono text-slate-500 uppercase block">Média Cad.-Fech.</span>
            <span className="text-xs font-black text-slate-900 block truncate">
              {indicadores.tempoMedioCadastroFechamentoDias !== null ? `${indicadores.tempoMedioCadastroFechamentoDias} dias` : 'Não inf.'}
            </span>
          </div>
        </div>

        {/* Tabela Detalhada com Cabeçalhos Repetidos na Impressão */}
        <table className="w-full border-collapse text-[10px]">
          <thead>
            <tr className="bg-slate-800 text-white border-b-2 border-slate-900">
              <th className="py-2 px-1.5 text-left font-bold">Turma</th>
              <th className="py-2 px-1.5 text-left font-bold">Instituição / Cidade</th>
              <th className="py-2 px-1.5 text-left font-bold">Curso</th>
              <th className="py-2 px-1.5 text-center font-bold">Ano</th>
              <th className="py-2 px-1.5 text-center font-bold">Dt. Cadastro</th>
              <th className="py-2 px-1.5 text-center font-bold">Início</th>
              <th className="py-2 px-1.5 text-right font-bold">Vl. Inicial</th>
              <th className="py-2 px-1.5 text-right font-bold">Vl. Final</th>
              <th className="py-2 px-1.5 text-center font-bold">Fechamento</th>
              <th className="py-2 px-1.5 text-center font-bold">Assinatura</th>
              <th className="py-2 px-1.5 text-center font-bold">Status</th>
              <th className="py-2 px-1.5 text-left font-bold">Motivo Perda / Cancel.</th>
              <th className="py-2 px-1.5 text-left font-bold">Resp. Comercial</th>
            </tr>
          </thead>
          <tbody>
            {items.map((item, idx) => (
              <tr 
                key={item.id} 
                className={`border-b border-slate-200 ${idx % 2 === 1 ? 'bg-slate-50' : 'bg-white'}`}
              >
                <td className="py-1.5 px-1.5 font-bold text-slate-900">{item.turmaName}</td>
                <td className="py-1.5 px-1.5 text-slate-700">{item.instituicao} ({item.cidade})</td>
                <td className="py-1.5 px-1.5 text-slate-700">{item.curso}</td>
                <td className="py-1.5 px-1.5 text-center text-slate-700 font-mono">{item.anoFormatura}</td>
                <td className="py-1.5 px-1.5 text-center text-slate-600 font-mono">{formatBRDate(item.dataCadastro)}</td>
                <td className="py-1.5 px-1.5 text-center text-slate-600 font-mono">{formatBRDate(item.dataInicioNegociacao)}</td>
                <td className="py-1.5 px-1.5 text-right font-mono text-slate-700">
                  {formatMoneyBR(item.valorInicial, hideFinancialValues)}
                </td>
                <td className="py-1.5 px-1.5 text-right font-mono font-bold text-slate-900">
                  {formatMoneyBR(item.valorFinal, hideFinancialValues)}
                </td>
                <td className="py-1.5 px-1.5 text-center text-slate-600 font-mono">{formatBRDate(item.dataFechamentoComercial)}</td>
                <td className="py-1.5 px-1.5 text-center text-slate-600 font-mono">{formatBRDate(item.dataAssinaturaContrato)}</td>
                <td className="py-1.5 px-1.5 text-center font-bold">
                  <span className={`inline-block px-1.5 py-0.5 rounded text-[9px] ${
                    item.isFechada 
                      ? 'bg-emerald-100 text-emerald-800' 
                      : item.isAberta 
                      ? 'bg-amber-100 text-amber-800' 
                      : 'bg-rose-100 text-rose-800'
                  }`}>
                    {item.statusLabel}
                  </span>
                </td>
                <td className="py-1.5 px-1.5 text-slate-600 text-[9px]">{item.motivoPerda || '—'}</td>
                <td className="py-1.5 px-1.5 text-slate-700">{item.responsavelComercial || 'Não informado'}</td>
              </tr>
            ))}
          </tbody>
        </table>

        {/* Rodapé impresso */}
        <div className="mt-6 pt-3 border-t border-slate-300 flex justify-between items-center text-[9px] text-slate-500 font-mono">
          <span>Nexus Graduation Operations Suite • Documento Gerado Automaticamente</span>
          <span>Página 1 de 1 (ou conforme divisão de páginas da impressora)</span>
        </div>
      </div>
    </div>
  );
};
