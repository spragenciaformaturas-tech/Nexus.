import React from 'react';
import { Shield, Sparkles, Activity, Layers, DollarSign, MapPin, Eye } from 'lucide-react';
import { ExecutiveKpis } from '../types/executiveDashboardTypes';
import { useFinancialPrivacy } from '../../../core/privacy/useFinancialPrivacy';

interface ExecutiveHeaderProps {
  kpis: ExecutiveKpis;
  totalPrioridadesCount: number;
  onNavigateToTab?: (tab: string, arg?: any) => void;
}

export const ExecutiveHeader: React.FC<ExecutiveHeaderProps> = ({
  kpis,
  totalPrioridadesCount,
  onNavigateToTab
}) => {
  const { hideFinancialValues } = useFinancialPrivacy();
  return (
    <div className="bg-[#171717] border border-[#222222] rounded-2xl p-5 md:p-6 shadow-xl mb-6 text-white relative overflow-hidden">
      {/* Background ambient glow */}
      <div className="absolute top-0 right-0 w-96 h-96 bg-[#C9A227]/5 rounded-full blur-3xl pointer-events-none -mr-20 -mt-20" />

      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-5 border-b border-[#222222] mb-5">
        
        {/* Left Title & System Badge */}
        <div className="space-y-1.5">
          <div className="flex items-center space-x-2">
            <span className="text-[10px] font-mono font-bold text-[#C9A227] uppercase tracking-widest bg-[#C9A227]/10 px-2.5 py-0.5 rounded-md border border-[#C9A227]/30 flex items-center space-x-1">
              <Sparkles className="w-3 h-3 text-[#C9A227]" />
              <span>NEXUS v1.8 — Command Center</span>
            </span>
            <span className="text-[10px] font-mono text-[#A0A0A0] bg-[#0B0B0B] px-2.5 py-0.5 rounded-md border border-[#222222]">
              {totalPrioridadesCount} Prioridades Hoje
            </span>
          </div>

          <h1 className="text-2xl md:text-3xl font-black font-sans tracking-tight text-white flex items-center space-x-3">
            <span>Painel Executivo Operacional</span>
          </h1>
          <p className="text-xs text-[#A0A0A0] font-mono">
            Visão consolidada da operação, saúde das turmas, pipeline de negócios e frotas em tempo real.
          </p>
        </div>

        {/* Right Action Shortcut Buttons */}
        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={() => onNavigateToTab?.('central360')}
            className="px-3.5 py-2 bg-[#C9A227]/15 hover:bg-[#C9A227]/25 border border-[#C9A227]/40 text-[#C9A227] hover:text-white rounded-xl text-xs font-bold transition-all flex items-center space-x-2 cursor-pointer shadow-md"
          >
            <Eye className="w-4 h-4" />
            <span>Central 360°</span>
          </button>

          <button
            onClick={() => onNavigateToTab?.('turmas')}
            className="px-3.5 py-2 bg-[#0B0B0B] hover:bg-[#222222] border border-[#222222] hover:border-[#C9A227]/40 text-[#A0A0A0] hover:text-white rounded-xl text-xs font-semibold transition-all flex items-center space-x-2 cursor-pointer"
          >
            <Layers className="w-4 h-4 text-sky-400" />
            <span>Workspace</span>
          </button>

          <button
            onClick={() => onNavigateToTab?.('comercial')}
            className="px-3.5 py-2 bg-[#0B0B0B] hover:bg-[#222222] border border-[#222222] hover:border-[#C9A227]/40 text-[#A0A0A0] hover:text-white rounded-xl text-xs font-semibold transition-all flex items-center space-x-2 cursor-pointer"
          >
            <DollarSign className="w-4 h-4 text-emerald-400" />
            <span>Comercial</span>
          </button>

          <button
            onClick={() => onNavigateToTab?.('deslocamentos')}
            className="px-3.5 py-2 bg-[#0B0B0B] hover:bg-[#222222] border border-[#222222] hover:border-[#C9A227]/40 text-[#A0A0A0] hover:text-white rounded-xl text-xs font-semibold transition-all flex items-center space-x-2 cursor-pointer"
          >
            <MapPin className="w-4 h-4 text-purple-400" />
            <span>Deslocamentos</span>
          </button>
        </div>

      </div>

      {/* Macro Indicators Row */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        
        <div className="bg-[#0B0B0B] p-3.5 rounded-xl border border-[#222222]">
          <span className="block text-[10px] font-mono text-[#7A7A7A] uppercase font-bold">Turmas Ativas Geridas</span>
          <span className="text-xl font-black font-mono text-white mt-1 block">{kpis.totalTurmasAtivas}</span>
        </div>

        <div className="bg-[#0B0B0B] p-3.5 rounded-xl border border-[#222222]">
          <span className="block text-[10px] font-mono text-[#7A7A7A] uppercase font-bold">Health Score Médio</span>
          <div className="flex items-baseline space-x-1.5 mt-1">
            <span className={`text-xl font-black font-mono ${kpis.healthScoreMedio >= 75 ? 'text-emerald-400' : 'text-amber-400'}`}>
              {kpis.healthScoreMedio}
            </span>
            <span className="text-[10px] font-mono text-[#7A7A7A]">/ 100 pts</span>
          </div>
        </div>

        <div className="bg-[#0B0B0B] p-3.5 rounded-xl border border-[#222222]">
          <span className="block text-[10px] font-mono text-[#7A7A7A] uppercase font-bold">Receita Confirmada</span>
          <span className="text-xl font-black font-mono text-emerald-400 mt-1 block">
            {hideFinancialValues
              ? '••••••'
              : kpis.receitaConfirmada.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL', maximumFractionDigits: 0 })}
          </span>
        </div>

        <div className="bg-[#0B0B0B] p-3.5 rounded-xl border border-[#222222]">
          <span className="block text-[10px] font-mono text-[#7A7A7A] uppercase font-bold">Comissão Estimada Total</span>
          <span className="text-xl font-black font-mono text-[#C9A227] mt-1 block">
            {hideFinancialValues
              ? '••••••'
              : kpis.comissaoEstimada.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL', maximumFractionDigits: 0 })}
          </span>
        </div>

      </div>

    </div>
  );
};
