import React from 'react';
import { Briefcase, Eye, EyeOff, ArrowUpRight } from 'lucide-react';
import { Comissao } from '../types';
import { useFinancialPrivacy } from '../core/privacy/useFinancialPrivacy';

interface DashboardNegociacoesPanelProps {
  comissoes: Comissao[];
  onNavigateToTab?: (tabId: string, arg?: any) => void;
}

export default function DashboardNegociacoesPanel({
  comissoes,
  onNavigateToTab
}: DashboardNegociacoesPanelProps) {
  const { hideFinancialValues, toggleHideFinancialValues } = useFinancialPrivacy();

  const totalNegociacoes = React.useMemo(() => {
    return comissoes.filter(c => c.registroStatus !== 'excluido').length;
  }, [comissoes]);

  return (
    <section
      id="painel-quantidade-negociacoes"
      className="bg-[#171717] border border-[#2A2A2A] rounded-2xl p-5 shadow-2xl flex flex-col sm:flex-row sm:items-center justify-between gap-4"
    >
      <div className="flex items-center space-x-4">
        <div className="p-3 bg-[#C9A227]/10 text-[#C9A227] rounded-xl border border-[#C9A227]/25 shrink-0">
          <Briefcase className="w-5 h-5" />
        </div>

        <div>
          <span className="text-[10px] font-mono font-bold tracking-[0.2em] text-[#C9A227] uppercase block">
            Negociações
          </span>
          <div className="flex items-baseline space-x-2.5 mt-1">
            <span className="text-3xl font-mono font-black text-white tracking-tight">
              {hideFinancialValues ? '••••' : totalNegociacoes}
            </span>
            <span className="text-xs font-sans text-[#A0A0A0]">
              {hideFinancialValues
                ? 'Quantidade oculta'
                : totalNegociacoes === 1
                ? 'negociação registrada'
                : 'negociações registradas'}
            </span>
          </div>
        </div>
      </div>

      <div className="flex items-center space-x-2.5 self-end sm:self-center">
        <button
          type="button"
          onClick={toggleHideFinancialValues}
          className={`px-3 py-1.5 rounded-xl border text-[11px] font-mono font-bold uppercase tracking-wider flex items-center space-x-1.5 transition-all cursor-pointer ${
            hideFinancialValues
              ? 'bg-[#C9A227]/15 border-[#C9A227]/40 text-[#C9A227]'
              : 'bg-[#0B0B0B] border-[#2A2A2A] text-[#B8B8B8] hover:text-white hover:border-[#C9A227]/40'
          }`}
          title={hideFinancialValues ? 'Reexibir quantidade de negociações' : 'Ocultar quantidade de negociações'}
        >
          {hideFinancialValues ? (
            <>
              <EyeOff className="w-3.5 h-3.5 text-[#C9A227]" />
              <span>Oculto</span>
            </>
          ) : (
            <>
              <Eye className="w-3.5 h-3.5 text-[#A0A0A0]" />
              <span>Visível</span>
            </>
          )}
        </button>

        {onNavigateToTab && (
          <button
            type="button"
            onClick={() => onNavigateToTab('comercial')}
            className="px-3 py-1.5 rounded-xl border border-[#2A2A2A] bg-[#0B0B0B] hover:border-[#C9A227]/40 text-[11px] font-mono font-bold uppercase tracking-wider text-[#C9A227] flex items-center space-x-1 transition-all cursor-pointer"
          >
            <span>Comercial</span>
            <ArrowUpRight className="w-3.5 h-3.5" />
          </button>
        )}
      </div>
    </section>
  );
}
