import React from 'react';
import { DollarSign, Eye, EyeOff, ChevronRight } from 'lucide-react';
import { CommissionProjectionSummary } from '../types/types';

interface ProjecaoComissaoProps {
  commissionProjection: CommissionProjectionSummary;
  hideFinancialValues: boolean;
  toggleHideFinancialValues: () => void;
  renderMoney: (val: number, decimals?: number) => string;
  onNavigateToTab?: (tab: string, entityId?: string) => void;
}

export const ProjecaoComissao: React.FC<ProjecaoComissaoProps> = ({
  commissionProjection,
  hideFinancialValues,
  toggleHideFinancialValues,
  renderMoney,
  onNavigateToTab,
}) => {
  return (
    <div className="bg-[#171717] border border-[#2A2A2A] rounded-2xl p-6 shadow-xl space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2 pb-4 border-b border-[#2A2A2A]">
        <div>
          <h3 className="text-sm font-bold text-white uppercase font-sans tracking-wide flex items-center">
            <DollarSign className="w-4 h-4 mr-2 text-[#C9A227]" /> Projeção Executiva de Comissão
          </h3>
          <p className="text-xs text-[#7A7A7A] mt-0.5">Comissões acumuladas separadas por valores confirmados, potenciais e sob risco de prazo.</p>
        </div>
        <button
          onClick={toggleHideFinancialValues}
          className="px-2.5 py-1 bg-[#0B0B0B] hover:bg-[#2A2A2A] border border-[#2A2A2A] text-[#B8B8B8] hover:text-white rounded-lg text-[10px] font-mono font-bold flex items-center transition-all cursor-pointer"
          title={hideFinancialValues ? "Exibir valores" : "Ocultar valores"}
        >
          {hideFinancialValues ? <EyeOff className="w-3 h-3 mr-1 text-[#C9A227]" /> : <Eye className="w-3 h-3 mr-1 text-[#7A7A7A]" />}
          {hideFinancialValues ? "Valores Ocultos" : "Ocultar Valores"}
        </button>
      </div>

      {/* 3 SUMMARY CARDS */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {/* Confirmed */}
        <div className="bg-[#0B0B0B] border border-emerald-500/20 rounded-2xl p-4.5 space-y-2">
          <span className="text-[10px] font-mono font-bold text-emerald-400 uppercase tracking-wider block flex items-center">
            <span className="w-2 h-2 rounded-full bg-emerald-400 mr-2 animate-pulse" /> Valores Confirmados
          </span>
          <span className="text-2xl font-black text-emerald-400 font-sans block">
            {renderMoney(commissionProjection.confirmadosValue, 2)}
          </span>
          <p className="text-[10px] text-[#7A7A7A] font-sans">Comissões de contratos já assinados e em arrecadação/execução.</p>
        </div>

        {/* Potential */}
        <div className="bg-[#0B0B0B] border border-[#C9A227]/20 rounded-2xl p-4.5 space-y-2">
          <span className="text-[10px] font-mono font-bold text-[#C9A227] uppercase tracking-wider block flex items-center">
            <span className="w-2 h-2 rounded-full bg-[#C9A227] mr-2" /> Valores Potenciais
          </span>
          <span className="text-2xl font-black text-[#C9A227] font-sans block">
            {renderMoney(commissionProjection.potenciaisValue, 2)}
          </span>
          <p className="text-[10px] text-[#7A7A7A] font-sans">Comissões projetadas de turmas ativas em fase de negociação/proposta.</p>
        </div>

        {/* In Risk */}
        <div className="bg-[#0B0B0B] border border-rose-500/20 rounded-2xl p-4.5 space-y-2">
          <span className="text-[10px] font-mono font-bold text-rose-400 uppercase tracking-wider block flex items-center">
            <span className="w-2 h-2 rounded-full bg-rose-400 mr-2" /> Valores em Risco
          </span>
          <span className="text-2xl font-black text-rose-400 font-sans block">
            {renderMoney(commissionProjection.emRiscoValue, 2)}
          </span>
          <p className="text-[10px] text-[#7A7A7A] font-sans">Comissões de turmas sem movimentação há &ge; 15 dias ou atrasadas.</p>
        </div>
      </div>

      {/* BREAKDOWN TABLE / CARDS */}
      <div className="bg-[#0B0B0B] border border-[#2A2A2A] rounded-xl overflow-hidden">
        <div className="p-3.5 bg-[#171717] border-b border-[#2A2A2A] flex justify-between items-center">
          <span className="text-xs font-mono font-bold text-white uppercase">Detalhamento por Turma</span>
          <span className="text-[10px] font-mono text-[#7A7A7A]">Total de {commissionProjection.turmaBreakdown.length} turmas mapeadas</span>
        </div>

        <div className="divide-y divide-[#2A2A2A]/60 max-h-80 overflow-y-auto">
          {commissionProjection.turmaBreakdown.map(item => (
            <div key={item.comissao.id} className="p-3.5 hover:bg-[#171717]/40 transition-colors flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
              <div className="space-y-0.5">
                <div className="flex items-center space-x-2">
                  <span className="text-xs font-bold text-white font-sans">{item.comissao.name}</span>
                  <span className={`text-[9px] font-mono font-bold px-1.5 py-0.5 rounded uppercase ${
                    item.category === 'confirmado'
                      ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'
                      : item.category === 'risco'
                      ? 'bg-rose-500/10 text-rose-400 border border-rose-500/20'
                      : 'bg-[#C9A227]/10 text-[#C9A227] border border-[#C9A227]/20'
                  }`}>
                    {item.category === 'confirmado' ? 'Confirmado' : item.category === 'risco' ? 'Em Risco' : 'Potencial'}
                  </span>
                </div>
                <p className="text-[10px] text-[#7A7A7A]">{item.comissao.university} • {item.comissao.course}</p>
              </div>

              <div className="flex items-center space-x-4 self-end sm:self-center shrink-0 text-right">
                <div>
                  <span className="text-[9px] font-mono text-[#7A7A7A] uppercase block">Projeto</span>
                  <span className="text-xs font-mono text-white font-bold block">{renderMoney(item.comissao.projectValue || 0)}</span>
                </div>
                <div>
                  <span className="text-[9px] font-mono text-[#7A7A7A] uppercase block">Comissão Est.</span>
                  <span className="text-xs font-mono text-[#C9A227] font-bold block">{renderMoney(item.totalCommission, 2)}</span>
                </div>
                {onNavigateToTab && (
                  <button
                    onClick={() => onNavigateToTab('turmas', item.comissao.id)}
                    className="p-1.5 bg-[#171717] hover:bg-[#2A2A2A] text-[#7A7A7A] hover:text-white rounded-lg transition-colors cursor-pointer"
                    title="Ver Detalhes"
                  >
                    <ChevronRight className="w-4 h-4" />
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
