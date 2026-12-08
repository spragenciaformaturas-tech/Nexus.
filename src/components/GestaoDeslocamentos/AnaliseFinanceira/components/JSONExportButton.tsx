import React from 'react';
import { Download, FileJson } from 'lucide-react';
import { RelatorioFinanceiroAgregado, AnaliseFinanceiraDeslocamento } from '../types';

interface JSONExportButtonProps {
  relatorio: RelatorioFinanceiroAgregado;
  analises: AnaliseFinanceiraDeslocamento[];
  filename?: string;
}

export const JSONExportButton: React.FC<JSONExportButtonProps> = ({
  relatorio,
  analises,
  filename = 'Dossie_Financeiro_Deslocamentos.json'
}) => {
  const handleExportJSON = () => {
    const exportPayload = {
      meta: {
        versao: 'NEXUS v2.2.4',
        modulo: 'GestaoDeslocamentos_AnaliseFinanceira',
        dataEmissao: new Date().toISOString()
      },
      relatorioAgregado: relatorio,
      analisesIndividuais: analises
    };

    const jsonString = JSON.stringify(exportPayload, null, 2);
    const blob = new Blob([jsonString], { type: 'application/json' });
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
      onClick={handleExportJSON}
      className="flex items-center space-x-1.5 px-3 py-2 rounded-lg bg-[#181818] hover:bg-[#222222] border border-[#2A2A2A] text-xs font-semibold text-sky-400 hover:text-sky-300 transition cursor-pointer shadow"
    >
      <FileJson className="w-4 h-4" />
      <span>Exportar JSON</span>
    </button>
  );
};
