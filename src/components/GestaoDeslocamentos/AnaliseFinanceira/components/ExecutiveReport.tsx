import React, { useState, useMemo } from 'react';
import { FileCheck, Sparkles, Filter, Calendar, Award, Building2 } from 'lucide-react';
import { ViagemDeslocamento, VeiculoInfo, ReembolsoPolitica } from '../../types';
import { Comissao, Faculdade } from '../../../../types';
import { useAnaliseFinanceira } from '../hooks/useAnaliseFinanceira';
import { gerarRelatorioAgregado } from '../services/financialAnalyticsService';
import { ExecutiveSummary } from './ExecutiveSummary';
import { NegotiationMetrics } from './NegotiationMetrics';
import { FuelAnalysis } from './FuelAnalysis';
import { MealsAnalysis } from './MealsAnalysis';
import { MonthlyEvolutionChart } from './MonthlyEvolutionChart';
import { CostByCityChart } from './CostByCityChart';
import { CostByInstitutionChart } from './CostByInstitutionChart';
import { CostByComissaoChart } from './CostByComissaoChart';
import { ManagementRecommendation } from './ManagementRecommendation';
import { PDFExportButton } from './PDFExportButton';
import { CSVExportButton } from './CSVExportButton';
import { JSONExportButton } from './JSONExportButton';

interface ExecutiveReportProps {
  viagens: ViagemDeslocamento[];
  veiculo?: VeiculoInfo;
  politica?: ReembolsoPolitica;
  comissoes?: Comissao[];
  faculdades?: Faculdade[];
  usuarioNome?: string;
  usuarioCargo?: string;
}

export const ExecutiveReport: React.FC<ExecutiveReportProps> = ({
  viagens = [],
  veiculo,
  politica,
  comissoes = [],
  faculdades = [],
  usuarioNome = 'Consultor / Colaborador',
  usuarioCargo = 'Gestor de Contas'
}) => {
  const [periodoMeses, setPeriodoMeses] = useState<number>(12);

  // Engine Financeira Centralizada sem recortes no nível 1
  const { analises } = useAnaliseFinanceira(viagens, {
    veiculo,
    politica,
    periodoMeses: 0
  });

  // Filtragem reativa por período
  const analisesFiltradas = useMemo(() => {
    if (periodoMeses === 0) return analises;
    const dataCorte = new Date();
    dataCorte.setMonth(dataCorte.getMonth() - periodoMeses);
    return analises.filter((a) => {
      if (!a.data) return true;
      const d = new Date(a.data);
      return d >= dataCorte;
    });
  }, [analises, periodoMeses]);

  // Relatório Agregado derivado exclusivo das análises filtradas
  const relatorioFiltrado = useMemo(() => {
    return gerarRelatorioAgregado(analisesFiltradas, periodoMeses);
  }, [analisesFiltradas, periodoMeses]);

  return (
    <div className="space-y-6 animate-in fade-in duration-200">
      {/* Visual Header */}
      <div className="bg-[#121212] border border-[#222222] rounded-xl p-5 shadow-lg flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-base font-bold text-white flex items-center gap-2">
            <FileCheck className="w-5 h-5 text-[#C9A227]" />
            <span>Relatório Gerencial e Dossiê Executivo de Deslocamentos</span>
            <span className="text-[10px] bg-[#C9A227]/10 text-[#C9A227] border border-[#C9A227]/30 px-2 py-0.5 rounded-full font-mono">
              NEXUS v2.2.4
            </span>
          </h2>
          <p className="text-xs text-[#A0A0A0] mt-0.5">
            Dossiê auditado para fundamentação de reajustes de ressarcimento e comprovação de custos operacionais
          </p>
        </div>

        {/* Action Controls & Export Buttons */}
        <div className="flex flex-wrap items-center gap-2">
          {/* Período Select */}
          <div className="flex items-center space-x-1.5 bg-[#181818] border border-[#2A2A2A] rounded-lg px-2.5 py-1.5 text-xs text-white">
            <Calendar className="w-3.5 h-3.5 text-[#C9A227]" />
            <select
              value={periodoMeses}
              onChange={(e) => setPeriodoMeses(Number(e.target.value))}
              className="bg-transparent text-white text-xs outline-none cursor-pointer"
            >
              <option value={1} className="bg-[#181818]">Último Mês (30 dias)</option>
              <option value={3} className="bg-[#181818]">Últimos 3 Meses</option>
              <option value={6} className="bg-[#181818]">Últimos 6 Meses</option>
              <option value={12} className="bg-[#181818]">Últimos 12 Meses</option>
              <option value={0} className="bg-[#181818]">Histórico Acumulado</option>
            </select>
          </div>

          <CSVExportButton relatorio={relatorioFiltrado} analises={analisesFiltradas} />
          <JSONExportButton relatorio={relatorioFiltrado} analises={analisesFiltradas} />
          <PDFExportButton
            relatorio={relatorioFiltrado}
            analises={analisesFiltradas}
            usuarioNome={usuarioNome}
            usuarioCargo={usuarioCargo}
          />
        </div>
      </div>

      {/* 1. Resumo Executivo */}
      <ExecutiveSummary relatorio={relatorioFiltrado} />

      {/* 2. KPIs e Indicadores de Negociação */}
      <NegotiationMetrics relatorio={relatorioFiltrado} analises={analisesFiltradas} />

      {/* 3. Análise de Quilometragem e Combustível */}
      <FuelAnalysis relatorio={relatorioFiltrado} analises={analisesFiltradas} />

      {/* 4. Análise Discriminada de Alimentação */}
      <MealsAnalysis relatorio={relatorioFiltrado} analises={analisesFiltradas} />

      {/* 5. Evolução Mensal */}
      <MonthlyEvolutionChart relatorio={relatorioFiltrado} />

      {/* 6. Grid com Custos por Cidade e Faculdade */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <CostByCityChart relatorio={relatorioFiltrado} />
        <CostByInstitutionChart relatorio={relatorioFiltrado} />
      </div>

      {/* 7. Custos por Comissão / Turma */}
      <CostByComissaoChart relatorio={relatorioFiltrado} comissoes={comissoes} />

      {/* 8. Parecer Técnico & Recomendações Gerenciais */}
      <ManagementRecommendation relatorio={relatorioFiltrado} usuarioNome={usuarioNome} />
    </div>
  );
};
