import React from 'react';
import { Download, FileSpreadsheet } from 'lucide-react';
import { RelatorioFinanceiroAgregado, AnaliseFinanceiraDeslocamento } from '../types';
import { formatCurrency, formatKm, formatKmRate } from '../utils/financialFormatters';

interface CSVExportButtonProps {
  relatorio: RelatorioFinanceiroAgregado;
  analises: AnaliseFinanceiraDeslocamento[];
  filename?: string;
}

export const CSVExportButton: React.FC<CSVExportButtonProps> = ({
  relatorio,
  analises,
  filename = 'Dossie_Financeiro_Deslocamentos.csv'
}) => {
  const handleExportCSV = () => {
    const lines: string[] = [];

    // Header UTF-8 BOM
    lines.push('\uFEFF');

    // 1. Resumo Executivo
    lines.push('=== DOSSIÊ EXECUTIVO DE DESLOCAMENTOS - RELATÓRIO FINANCEIRO ===');
    lines.push(`Data da Emissão;${new Date().toLocaleDateString('pt-BR')} ${new Date().toLocaleTimeString('pt-BR')}`);
    lines.push(`Total de Viagens;${relatorio.totalViagens}`);
    lines.push(`Distância Total (KM);${relatorio.totalKmRodados.toFixed(1)}`);
    lines.push(`Total Gasto Real;R$ ${relatorio.totalCustoReal.toFixed(2)}`);
    lines.push(`Total Reembolsado Empresa;R$ ${relatorio.totalReembolsado.toFixed(2)}`);
    lines.push(`Saldo Acumulado;R$ ${relatorio.saldoAcumulado.toFixed(2)}`);
    lines.push(`Custo Médio por KM;R$ ${relatorio.custoMedioPorKm.toFixed(2)}`);
    lines.push(`Reembolso Efetivo por KM;R$ ${relatorio.reembolsoMedioPorKm.toFixed(2)}`);
    lines.push(`Valor Ideal por KM (ponto 0x0);R$ ${relatorio.valorIdealKmMedio.toFixed(2)}`);
    lines.push(`Defasagem %;${relatorio.argumentacaoGerencial.defasagemKmPercentual.toFixed(1)}%`);
    lines.push('');

    // 2. Tabela Detalhada de Viagens
    lines.push('=== TABELA DISCRIMINADA DE VIAGENS ===');
    lines.push([
      'ID Viagem',
      'Data',
      'Cidade',
      'Faculdade/Inst.',
      'Comissão ID',
      'Distância KM',
      'Litros Consumidos',
      'Gasto Combustível (R$)',
      'Gasto Pedágio (R$)',
      'Gasto Hotel (R$)',
      'Gasto Alimentação (R$)',
      'Gasto Extras (R$)',
      'CUSTO TOTAL REAL (R$)',
      'Reembolso KM (R$)',
      'Reembolso Pedágio (R$)',
      'Reembolso Hotel (R$)',
      'Reembolso Alimentação (R$)',
      'Reembolso Extras (R$)',
      'REEMBOLSO TOTAL (R$)',
      'SALDO FINANCEIRO (R$)',
      'RESULTADO'
    ].join(';'));

    analises.forEach((a) => {
      lines.push([
        `"${a.viagemId}"`,
        `"${a.data || ''}"`,
        `"${a.cidade || ''}"`,
        `"${a.instituicao || ''}"`,
        `"${a.comissaoId || ''}"`,
        a.custoReal.distanciaKmTotal.toFixed(1),
        a.custoReal.litrosGastos.toFixed(1),
        a.custoReal.custoCombustivelReal.toFixed(2),
        a.custoReal.custoPedagioReal.toFixed(2),
        a.custoReal.custoHotelReal.toFixed(2),
        a.custoReal.custoAlimentacaoReal.total.toFixed(2),
        a.custoReal.custoDespesasExtrasReal.toFixed(2),
        a.custoReal.custoTotalReal.toFixed(2),
        a.reembolsoEmpresa.reembolsoKm.toFixed(2),
        a.reembolsoEmpresa.reembolsoPedagio.toFixed(2),
        a.reembolsoEmpresa.reembolsoHotel.toFixed(2),
        a.reembolsoEmpresa.reembolsoAlimentacao.total.toFixed(2),
        a.reembolsoEmpresa.reembolsoDespesasExtras.toFixed(2),
        a.reembolsoEmpresa.reembolsoTotal.toFixed(2),
        a.saldoFinanceiro.toFixed(2),
        `"${a.resultado.toUpperCase()}"`
      ].join(';'));
    });

    const csvContent = lines.join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.setAttribute('href', url);
    link.setAttribute('download', filename);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  return (
    <button
      onClick={handleExportCSV}
      className="flex items-center space-x-1.5 px-3 py-2 rounded-lg bg-[#181818] hover:bg-[#222222] border border-[#2A2A2A] text-xs font-semibold text-emerald-400 hover:text-emerald-300 transition cursor-pointer shadow"
    >
      <FileSpreadsheet className="w-4 h-4" />
      <span>Exportar CSV</span>
    </button>
  );
};
