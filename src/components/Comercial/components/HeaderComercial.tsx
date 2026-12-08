import React from 'react';
import { BarChart3, Eye, EyeOff, Edit3, Zap, FileText } from 'lucide-react';

interface HeaderComercialProps {
  hideFinancialValues: boolean;
  toggleHideFinancialValues: () => void;
  isEditingGoal: boolean;
  setIsEditingGoal: (val: boolean) => void;
  setTempAnnual: (val: string) => void;
  setTempMonthly: (val: string) => void;
  annualGoal: number;
  monthlyGoal: number;
  showSimulator: boolean;
  setShowSimulator: (val: boolean) => void;
  activeView: 'pipeline' | 'relatorio';
  setActiveView: (view: 'pipeline' | 'relatorio') => void;
  totalTurmasCount?: number;
}

export const HeaderComercial: React.FC<HeaderComercialProps> = ({
  hideFinancialValues,
  toggleHideFinancialValues,
  isEditingGoal,
  setIsEditingGoal,
  setTempAnnual,
  setTempMonthly,
  annualGoal,
  monthlyGoal,
  showSimulator,
  setShowSimulator,
  activeView,
  setActiveView,
  totalTurmasCount = 0
}) => {
  return (
    <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 bg-[#171717] border border-[#2A2A2A] rounded-2xl p-6 shadow-xl relative overflow-hidden">
      <div className="absolute right-0 top-0 w-96 h-96 bg-[#C9A227]/5 rounded-full blur-3xl pointer-events-none" />
      <div className="relative z-10">
        <div className="flex items-center space-x-3 mb-1">
          <div className="p-2 bg-[#C9A227]/10 text-[#C9A227] rounded-lg border border-[#C9A227]/20 flex items-center justify-center">
            <BarChart3 className="w-5 h-5 text-[#C9A227] stroke-[1.5]" />
          </div>
          <div>
            <h2 className="text-xl font-black text-white font-sans tracking-tight">Painel de Inteligência Comercial</h2>
            <p className="text-xs text-[#B8B8B8] mt-0.5">Visão consolidada de pipeline de vendas, metas financeiras, rankings de desempenho e projeções de comissão.</p>
          </div>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-2.5 relative z-10 w-full md:w-auto">
        {/* Sub-Tabs de Navegação do Comercial */}
        <div className="flex items-center bg-[#0B0B0B] border border-[#2A2A2A] rounded-xl p-1 shadow-inner">
          <button
            onClick={() => setActiveView('pipeline')}
            className={`px-3 py-1.5 rounded-lg text-xs font-mono font-bold flex items-center transition-all cursor-pointer ${
              activeView === 'pipeline'
                ? 'bg-[#171717] text-[#C9A227] border border-[#C9A227]/30 shadow-sm'
                : 'text-[#8A8A8A] hover:text-white border border-transparent'
            }`}
          >
            <BarChart3 className="w-3.5 h-3.5 mr-1.5" />
            <span>Visão Geral & Funil</span>
          </button>

          <button
            onClick={() => setActiveView('relatorio')}
            className={`px-3 py-1.5 rounded-lg text-xs font-mono font-bold flex items-center transition-all cursor-pointer ${
              activeView === 'relatorio'
                ? 'bg-[#171717] text-[#C9A227] border border-[#C9A227]/30 shadow-sm'
                : 'text-[#8A8A8A] hover:text-white border border-transparent'
            }`}
          >
            <FileText className="w-3.5 h-3.5 mr-1.5" />
            <span>Relatório Comercial</span>
            {totalTurmasCount > 0 && (
              <span className="ml-1.5 px-1.5 py-0.2 bg-[#C9A227]/20 text-[#C9A227] text-[10px] rounded-full font-mono">
                {totalTurmasCount}
              </span>
            )}
          </button>
        </div>

        <button
          onClick={toggleHideFinancialValues}
          className={`px-3 py-2 border rounded-xl text-xs font-mono font-bold flex items-center transition-all cursor-pointer shadow-md ${
            hideFinancialValues 
              ? 'bg-[#C9A227]/20 border-[#C9A227]/50 text-[#C9A227]' 
              : 'bg-[#0B0B0B] border-[#2A2A2A] hover:border-[#C9A227]/40 text-[#B8B8B8] hover:text-white'
          }`}
          title={hideFinancialValues ? "Exibir valores financeiros" : "Ocultar valores financeiros"}
        >
          {hideFinancialValues ? (
            <>
              <EyeOff className="w-3.5 h-3.5 mr-1.5 text-[#C9A227]" />
              <span>Valores Ocultos</span>
            </>
          ) : (
            <>
              <Eye className="w-3.5 h-3.5 mr-1.5 text-[#C9A227]" />
              <span>Ocultar Valores</span>
            </>
          )}
        </button>

        <button
          onClick={() => {
            setTempAnnual(annualGoal.toString());
            setTempMonthly(monthlyGoal.toString());
            setIsEditingGoal(!isEditingGoal);
          }}
          className="px-3 py-2 bg-[#0B0B0B] border border-[#2A2A2A] hover:border-[#C9A227]/40 text-white rounded-xl text-xs font-mono font-bold flex items-center transition-all cursor-pointer shadow-md"
        >
          <Edit3 className="w-3.5 h-3.5 mr-1.5 text-[#C9A227]" />
          Metas
        </button>

        <button
          onClick={() => setShowSimulator(!showSimulator)}
          className="px-3 py-2 bg-[#C9A227]/10 hover:bg-[#C9A227]/20 border border-[#C9A227]/30 text-[#C9A227] rounded-xl text-xs font-mono font-bold flex items-center transition-all cursor-pointer shadow-md"
        >
          <Zap className="w-3.5 h-3.5 mr-1.5 text-[#C9A227]" />
          Simulador
        </button>
      </div>
    </div>
  );
};
