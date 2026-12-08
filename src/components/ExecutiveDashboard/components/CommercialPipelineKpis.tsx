import React from 'react';
import { DollarSign, TrendingUp, PieChart, AlertCircle, ArrowUpRight } from 'lucide-react';
import { CommercialSummary } from '../types/executiveDashboardTypes';
import { useFinancialPrivacy } from '../../../core/privacy/useFinancialPrivacy';

interface CommercialPipelineKpisProps {
  commercial: CommercialSummary;
  onNavigateToTab?: (tab: string, arg?: any) => void;
}

export const CommercialPipelineKpis: React.FC<CommercialPipelineKpisProps> = ({
  commercial,
  onNavigateToTab
}) => {
  const { hideFinancialValues, formatValue } = useFinancialPrivacy();

  return (
    <div className="bg-[#171717] border border-[#222222] rounded-2xl p-5 md:p-6 shadow-xl mb-6">
      <div className="flex items-center justify-between pb-4 border-b border-[#222222] mb-5">
        <div className="flex items-center space-x-2.5">
          <div className="w-8 h-8 rounded-lg bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-center text-emerald-400">
            <TrendingUp className="w-4 h-4" />
          </div>
          <div>
            <h2 className="text-lg font-bold text-white tracking-tight">Pipeline Comercial & Indicadores de Comissões</h2>
            <p className="text-xs text-[#7A7A7A] font-mono">Volume financeiro negociado, confirmação de receita e projeção de comissões</p>
          </div>
        </div>

        <button
          onClick={() => onNavigateToTab?.('comercial')}
          className="text-xs font-mono font-bold text-emerald-400 bg-emerald-500/10 hover:bg-emerald-500/20 px-3 py-1.5 rounded-md border border-emerald-500/30 transition-all flex items-center space-x-1 cursor-pointer"
        >
          <span>Inteligência Comercial</span>
          <ArrowUpRight className="w-3.5 h-3.5" />
        </button>
      </div>

      {/* KPI Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-5">
        
        <div className="bg-[#0B0B0B] border border-[#222222] p-4 rounded-xl">
          <span className="text-[10px] font-mono text-[#7A7A7A] uppercase font-bold block">Receita Prevista Total</span>
          <span className="text-xl font-black font-mono text-white mt-1 block">
            {hideFinancialValues ? 'R$ ••••••' : commercial.receitaPrevistaTotal.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL', maximumFractionDigits: 0 })}
          </span>
          <span className="text-[10px] font-mono text-sky-400 mt-1 block">Todas as fases ativas</span>
        </div>

        <div className="bg-[#0B0B0B] border border-[#222222] p-4 rounded-xl">
          <span className="text-[10px] font-mono text-[#7A7A7A] uppercase font-bold block">Receita Fechada / Confirmada</span>
          <span className="text-xl font-black font-mono text-emerald-400 mt-1 block">
            {hideFinancialValues ? 'R$ ••••••' : commercial.receitaConfirmadaTotal.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL', maximumFractionDigits: 0 })}
          </span>
          <span className="text-[10px] font-mono text-emerald-400/80 mt-1 block">Contrato / Arrecadação / Pré-evento</span>
        </div>

        <div className="bg-[#0B0B0B] border border-[#222222] p-4 rounded-xl">
          <span className="text-[10px] font-mono text-[#7A7A7A] uppercase font-bold block">Comissão Confirmada</span>
          <span className="text-xl font-black font-mono text-[#C9A227] mt-1 block">
            {hideFinancialValues ? 'R$ ••••••' : commercial.comissaoConfirmadaTotal.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL', maximumFractionDigits: 0 })}
          </span>
          <span className="text-[10px] font-mono text-[#C9A227]/80 mt-1 block">Garantida por contrato</span>
        </div>

        <div className="bg-[#0B0B0B] border border-[#222222] p-4 rounded-xl">
          <span className="text-[10px] font-mono text-[#7A7A7A] uppercase font-bold block">Comissão em Risco</span>
          <span className="text-xl font-black font-mono text-rose-400 mt-1 block">
            {hideFinancialValues ? 'R$ ••••••' : commercial.comissaoEmRiscoTotal.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL', maximumFractionDigits: 0 })}
          </span>
          <span className="text-[10px] font-mono text-rose-400/80 mt-1 block">Turmas com alerta ativado</span>
        </div>

      </div>

      {/* Distribution Phase Progress Bar */}
      <div className="bg-[#0B0B0B] border border-[#222222] rounded-xl p-4">
        <div className="flex items-center justify-between mb-2">
          <span className="text-xs font-bold font-mono text-white">Distribuição do Funil por Fase</span>
          <span className="text-[10px] font-mono text-[#7A7A7A]">Taxa Estimada de Conversão: {commercial.taxaConversaoEstimada}%</span>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-5 gap-2 text-center">
          <div className="bg-[#171717] border border-[#222222] p-2 rounded-lg">
            <span className="text-[10px] font-mono text-[#7A7A7A] block">Prospecção</span>
            <span className="text-sm font-bold text-sky-400 font-mono">{commercial.turmasPorFase.prospeccao || 0}</span>
          </div>

          <div className="bg-[#171717] border border-[#222222] p-2 rounded-lg">
            <span className="text-[10px] font-mono text-[#7A7A7A] block">Negociação</span>
            <span className="text-sm font-bold text-amber-400 font-mono">{commercial.turmasPorFase.negociacao || 0}</span>
          </div>

          <div className="bg-[#171717] border border-[#222222] p-2 rounded-lg">
            <span className="text-[10px] font-mono text-[#7A7A7A] block">Contrato</span>
            <span className="text-sm font-bold text-emerald-400 font-mono">{commercial.turmasPorFase.contrato || 0}</span>
          </div>

          <div className="bg-[#171717] border border-[#222222] p-2 rounded-lg">
            <span className="text-[10px] font-mono text-[#7A7A7A] block">Arrecadação</span>
            <span className="text-sm font-bold text-purple-400 font-mono">{commercial.turmasPorFase.arrecadacao || 0}</span>
          </div>

          <div className="bg-[#171717] border border-[#222222] p-2 rounded-lg">
            <span className="text-[10px] font-mono text-[#7A7A7A] block">Pré-Evento</span>
            <span className="text-sm font-bold text-[#C9A227] font-mono">{commercial.turmasPorFase.pre_evento || 0}</span>
          </div>
        </div>
      </div>
    </div>
  );
};
