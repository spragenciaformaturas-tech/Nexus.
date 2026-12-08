import React, { useState, useMemo } from 'react';
import { LayoutDashboard, Sparkles, DollarSign } from 'lucide-react';
import { ViagemDeslocamento, VeiculoInfo, ReembolsoPolitica } from '../../types';
import { Comissao, Faculdade } from '../../../../types';
import { useAnaliseFinanceira } from '../hooks/useAnaliseFinanceira';
import { gerarRelatorioAgregado } from '../services/financialAnalyticsService';
import { FinancialKpiCards } from './FinancialKpiCards';
import { KmAnalysisPanel } from './KmAnalysisPanel';
import { MonthlyEvolutionChart } from './MonthlyEvolutionChart';
import { CostByCityChart } from './CostByCityChart';
import { CostByInstitutionChart } from './CostByInstitutionChart';
import { CostByComissaoChart } from './CostByComissaoChart';
import { FinancialFilters, FinancialFilterState } from './FinancialFilters';

interface FinancialDashboardProps {
  viagens: ViagemDeslocamento[];
  veiculo?: VeiculoInfo;
  politica?: ReembolsoPolitica;
  comissoes?: Comissao[];
  faculdades?: Faculdade[];
}

export const FinancialDashboard: React.FC<FinancialDashboardProps> = ({
  viagens = [],
  veiculo,
  politica,
  comissoes = [],
  faculdades = []
}) => {
  // Estado de Filtros Globais
  const [filters, setFilters] = useState<FinancialFilterState>({
    periodoMeses: 12,
    cidade: '',
    instituicao: '',
    comissaoId: '',
    responsavel: ''
  });

  // Consome a engine financeira do useAnaliseFinanceira sem recortar período no nível 1
  const { analises } = useAnaliseFinanceira(viagens, {
    veiculo,
    politica,
    periodoMeses: 0 // processa todas as viagens
  });

  // Mapeamento de Viagem original para buscar responsavel/consultor
  const viagemMap = useMemo(() => {
    const map = new Map<string, ViagemDeslocamento>();
    viagens.forEach((v) => map.set(v.id, v));
    return map;
  }, [viagens]);

  // Lista de Opções para Filtros
  const availableCidades = useMemo(() => {
    const set = new Set<string>();
    viagens.forEach((v) => {
      if (v.cidade) set.add(v.cidade);
    });
    return Array.from(set).sort();
  }, [viagens]);

  const availableInstituicoes = useMemo(() => {
    const set = new Set<string>();
    viagens.forEach((v) => {
      if (v.instituicao) set.add(v.instituicao);
    });
    return Array.from(set).sort();
  }, [viagens]);

  const availableResponsaveis = useMemo(() => {
    const set = new Set<string>();
    viagens.forEach((v) => {
      if (v.responsavel) set.add(v.responsavel);
    });
    return Array.from(set).sort();
  }, [viagens]);

  // Análises Filtradas em O(n) memoizadas
  const analisesFiltradas = useMemo(() => {
    return analises.filter((a) => {
      // Filtro Período
      if (filters.periodoMeses > 0 && a.data) {
        const dataCorte = new Date();
        dataCorte.setMonth(dataCorte.getMonth() - filters.periodoMeses);
        const d = new Date(a.data);
        if (d < dataCorte) return false;
      }

      // Filtro Cidade
      if (filters.cidade && a.cidade !== filters.cidade) {
        return false;
      }

      // Filtro Faculdade/Instituição
      if (filters.instituicao && a.instituicao !== filters.instituicao) {
        return false;
      }

      // Filtro Comissão
      if (filters.comissaoId && a.comissaoId !== filters.comissaoId) {
        return false;
      }

      // Filtro Responsável
      if (filters.responsavel) {
        const vOriginal = viagemMap.get(a.viagemId);
        if (vOriginal?.responsavel !== filters.responsavel) {
          return false;
        }
      }

      return true;
    });
  }, [analises, filters, viagemMap]);

  // Relatório Agregado derivado exclusivo das análises filtradas
  const relatorioFiltrado = useMemo(() => {
    return gerarRelatorioAgregado(analisesFiltradas, filters.periodoMeses);
  }, [analisesFiltradas, filters.periodoMeses]);

  const handleResetFilters = () => {
    setFilters({
      periodoMeses: 12,
      cidade: '',
      instituicao: '',
      comissaoId: '',
      responsavel: ''
    });
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-200">
      {/* Visual Header */}
      <div className="bg-[#121212] border border-[#222222] rounded-xl p-5 shadow-lg flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-base font-bold text-white flex items-center gap-2">
            <LayoutDashboard className="w-5 h-5 text-[#C9A227]" />
            <span>Dashboard Financeiro Gerencial de Deslocamentos</span>
            <span className="text-[10px] bg-[#C9A227]/10 text-[#C9A227] border border-[#C9A227]/30 px-2 py-0.5 rounded-full font-mono">
              NEXUS v2.2.3
            </span>
          </h2>
          <p className="text-xs text-[#A0A0A0] mt-0.5">
            Consolidação estratégica de custos, reembolsos, defasagens e análises por região/turma
          </p>
        </div>

        <div className="flex items-center space-x-3 text-xs font-mono text-[#A0A0A0]">
          <span className="bg-[#181818] border border-[#2A2A2A] px-3 py-1.5 rounded-lg text-white font-bold">
            {relatorioFiltrado.totalViagens} {relatorioFiltrado.totalViagens === 1 ? 'viagem analisada' : 'viagens analisadas'}
          </span>
        </div>
      </div>

      {/* Bar de Filtros */}
      <FinancialFilters
        filters={filters}
        availableCidades={availableCidades}
        availableInstituicoes={availableInstituicoes}
        availableResponsaveis={availableResponsaveis}
        comissoes={comissoes}
        faculdades={faculdades}
        onChangeFilters={setFilters}
        onResetFilters={handleResetFilters}
      />

      {/* KPI Cards */}
      <FinancialKpiCards relatorio={relatorioFiltrado} />

      {/* Painel de Análise de KM */}
      <KmAnalysisPanel relatorio={relatorioFiltrado} />

      {/* Gráfico de Evolução Mensal */}
      <MonthlyEvolutionChart relatorio={relatorioFiltrado} />

      {/* Grid com Rankings e Custos por Categoria */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <CostByCityChart relatorio={relatorioFiltrado} />
        <CostByInstitutionChart relatorio={relatorioFiltrado} />
      </div>

      {/* Ranking por Comissão / Turma */}
      <CostByComissaoChart relatorio={relatorioFiltrado} comissoes={comissoes} />
    </div>
  );
};
