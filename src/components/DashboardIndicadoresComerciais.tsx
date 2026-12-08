import React from 'react';
import { Comissao } from '../types';
import { 
  Building2, FileCheck2, DollarSign, Wallet, Trophy, 
  TrendingUp, ArrowUpRight, Sparkles, Eye, EyeOff 
} from 'lucide-react';
import { calculateCommission, DEFAULT_BONUS_RULES } from '../utils/commissionCalcs';
import { useFinancialPrivacy } from '../core/privacy/useFinancialPrivacy';

interface DashboardIndicadoresComerciaisProps {
  comissoes: Comissao[];
  onNavigateToTab: (tabId: string, arg?: any) => void;
}

export default function DashboardIndicadoresComerciais({
  comissoes,
  onNavigateToTab
}: DashboardIndicadoresComerciaisProps) {

  // --- CENTRAL FINANCIAL PRIVACY HOOK ---
  const { hideFinancialValues, toggleHideFinancialValues } = useFinancialPrivacy();

  // 1. Turmas em negociação
  const turmasEmNegociacaoList = comissoes.filter(c => 
    c.phase === 'negociacao' || c.andamentoStatus === 'negociacao'
  );
  const turmasEmNegociacao = turmasEmNegociacaoList.length;

  // 2. Contratos fechados
  const contratosFechadosList = comissoes.filter(c => 
    c.phase === 'contrato' || 
    c.phase === 'arrecadacao' || 
    c.phase === 'pre_evento' || 
    c.phase === 'confirmado' ||
    c.andamentoStatus === 'assinado' ||
    c.andamentoStatus === 'confirmado'
  );
  const contratosFechados = contratosFechadosList.length;

  // 3. Valor negociado (Soma dos contratos em negociação)
  const valorNegociado = turmasEmNegociacaoList.reduce((sum, c) => {
    const val = c.projectValue || c.fundraisingGoal || 0;
    return sum + val;
  }, 0);

  // 4. Valor fechado (Soma dos contratos fechados/assinados)
  const valorFechado = contratosFechadosList.reduce((sum, c) => {
    const val = c.projectValue || c.fundraisingGoal || 0;
    return sum + val;
  }, 0);

  // 5. Comissão potencial total (Soma da comissão prevista/calculada)
  const comissaoPotencial = comissoes.reduce((sum, c) => {
    if (c.phase === 'perdido' || c.andamentoStatus === 'perdido') return sum;
    
    const projectVal = c.projectValue || c.fundraisingGoal || 0;
    const commPercent = c.commissionPercent || 10;
    const membershipPercent = c.currentMembershipPercent || 50;
    const rules = c.bonusRules && c.bonusRules.length > 0 ? c.bonusRules : DEFAULT_BONUS_RULES;

    const calc = calculateCommission(projectVal, commPercent, membershipPercent, rules);
    return sum + calc.totalCommission;
  }, 0);

  const formatCurrency = (val: number) => {
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL',
      maximumFractionDigits: 0
    }).format(val);
  };

  const renderMoney = (val: number) => {
    if (hideFinancialValues) return 'R$ ••••••';
    return formatCurrency(val);
  };

  return (
    <div className="space-y-2" id="secao-indicadores-comerciais-topo">
      <div className="flex items-center justify-between px-1">
        <h3 className="text-xs font-mono font-bold tracking-[0.2em] text-[#C9A227] uppercase flex items-center space-x-2">
          <TrendingUp className="w-3.5 h-3.5 text-[#C9A227]" />
          <span>PAINEL COMERCIAL • CENTRAL DE OPERAÇÕES</span>
        </h3>
        <div className="flex items-center space-x-3">
          <button
            onClick={toggleHideFinancialValues}
            className={`px-3 py-1 border rounded-xl text-[11px] font-mono font-bold flex items-center transition-all cursor-pointer shadow-sm ${
              hideFinancialValues 
                ? 'bg-[#C9A227]/20 border-[#C9A227]/50 text-[#C9A227]' 
                : 'bg-[#171717] border-[#2A2A2A] hover:border-[#C9A227]/40 text-[#B8B8B8] hover:text-white'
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
          <span className="text-[10px] text-[#A0A0A0] font-mono">
            {comissoes.length} turmas cadastradas
          </span>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
        
        {/* KPI 1: Turmas em Negociação */}
        <div 
          onClick={() => onNavigateToTab('turmas')}
          className="bg-[#121212] border border-[#222222] hover:border-[#C9A227]/40 rounded-xl p-4 shadow-lg transition-all cursor-pointer group flex flex-col justify-between"
        >
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-mono text-[#A0A0A0] uppercase font-bold tracking-wider">
              TURMAS EM NEGOCIAÇÃO
            </span>
            <div className="p-2 bg-[#0F4C81]/20 text-[#60A5FA] rounded-lg border border-[#0F4C81]/40 group-hover:bg-[#0F4C81]/30 transition-colors">
              <Building2 className="w-4 h-4" />
            </div>
          </div>

          <div className="mt-3">
            <div className="flex items-baseline justify-between">
              <h4 className="text-2xl font-mono font-bold text-white group-hover:text-[#C9A227] transition-colors">
                {turmasEmNegociacao}
              </h4>
              <span className="text-[10px] font-mono text-[#60A5FA] bg-[#0F4C81]/20 px-2 py-0.5 rounded border border-[#0F4C81]/40">
                Em andamento
              </span>
            </div>
            <p className="text-[10px] text-[#A0A0A0] mt-1 font-sans">
              Oportunidades em prospecção e proposta
            </p>
          </div>
        </div>

        {/* KPI 2: Contratos Fechados */}
        <div 
          onClick={() => onNavigateToTab('turmas')}
          className="bg-[#121212] border border-[#222222] hover:border-emerald-500/40 rounded-xl p-4 shadow-lg transition-all cursor-pointer group flex flex-col justify-between"
        >
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-mono text-[#A0A0A0] uppercase font-bold tracking-wider">
              CONTRATOS FECHADOS
            </span>
            <div className="p-2 bg-emerald-500/10 text-emerald-400 rounded-lg border border-emerald-500/20 group-hover:bg-emerald-500/20 transition-colors">
              <FileCheck2 className="w-4 h-4" />
            </div>
          </div>

          <div className="mt-3">
            <div className="flex items-baseline justify-between">
              <h4 className="text-2xl font-mono font-bold text-white group-hover:text-emerald-400 transition-colors">
                {contratosFechados}
              </h4>
              <span className="text-[10px] font-mono text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded border border-emerald-500/20">
                Assinados
              </span>
            </div>
            <p className="text-[10px] text-[#A0A0A0] mt-1 font-sans">
              Turmas confirmadas e em execução
            </p>
          </div>
        </div>

        {/* KPI 3: Valor Negociado */}
        <div 
          onClick={() => onNavigateToTab('comercial')}
          className="bg-[#121212] border border-[#222222] hover:border-[#C9A227]/40 rounded-xl p-4 shadow-lg transition-all cursor-pointer group flex flex-col justify-between"
        >
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-mono text-[#A0A0A0] uppercase font-bold tracking-wider">
              VALOR NEGOCIADO
            </span>
            <div className="p-2 bg-[#C9A227]/10 text-[#C9A227] rounded-lg border border-[#C9A227]/20 group-hover:bg-[#C9A227]/20 transition-colors">
              <DollarSign className="w-4 h-4" />
            </div>
          </div>

          <div className="mt-3">
            <h4 className="text-xl font-mono font-bold text-[#C9A227] truncate" title={hideFinancialValues ? "••••••" : formatCurrency(valorNegociado)}>
              {renderMoney(valorNegociado)}
            </h4>
            <p className="text-[10px] text-[#A0A0A0] mt-1 font-sans">
              Volume total em negociação ativa
            </p>
          </div>
        </div>

        {/* KPI 4: Valor Fechado */}
        <div 
          onClick={() => onNavigateToTab('comercial')}
          className="bg-[#121212] border border-[#222222] hover:border-emerald-500/40 rounded-xl p-4 shadow-lg transition-all cursor-pointer group flex flex-col justify-between"
        >
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-mono text-[#A0A0A0] uppercase font-bold tracking-wider">
              VALOR FECHADO
            </span>
            <div className="p-2 bg-emerald-500/10 text-emerald-400 rounded-lg border border-emerald-500/20 group-hover:bg-emerald-500/20 transition-colors">
              <Wallet className="w-4 h-4" />
            </div>
          </div>

          <div className="mt-3">
            <h4 className="text-xl font-mono font-bold text-emerald-400 truncate" title={hideFinancialValues ? "••••••" : formatCurrency(valorFechado)}>
              {renderMoney(valorFechado)}
            </h4>
            <p className="text-[10px] text-[#A0A0A0] mt-1 font-sans">
              Volume contratado e em arrecadação
            </p>
          </div>
        </div>

        {/* KPI 5: Comissão Potencial */}
        <div 
          onClick={() => onNavigateToTab('comercial')}
          className="bg-gradient-to-br from-[#121212] to-[#181408] border border-[#C9A227]/30 hover:border-[#C9A227]/60 rounded-xl p-4 shadow-lg transition-all cursor-pointer group flex flex-col justify-between relative overflow-hidden"
        >
          <div className="absolute top-0 right-0 w-24 h-24 bg-[#C9A227]/5 rounded-full blur-xl pointer-events-none" />

          <div className="flex items-center justify-between relative z-10">
            <span className="text-[10px] font-mono text-[#C9A227] uppercase font-bold tracking-wider flex items-center space-x-1">
              <Sparkles className="w-3 h-3 text-[#C9A227]" />
              <span>COMISSÃO POTENCIAL</span>
            </span>
            <div className="p-2 bg-[#C9A227]/20 text-[#C9A227] rounded-lg border border-[#C9A227]/40">
              <Trophy className="w-4 h-4 text-[#C9A227]" />
            </div>
          </div>

          <div className="mt-3 relative z-10">
            <h4 className="text-xl font-mono font-bold text-[#C9A227] drop-shadow-sm truncate" title={hideFinancialValues ? "••••••" : formatCurrency(comissaoPotencial)}>
              {renderMoney(comissaoPotencial)}
            </h4>
            <p className="text-[10px] text-[#A0A0A0] mt-1 font-sans">
              Projeção de comissão + bônus
            </p>
          </div>
        </div>

      </div>
    </div>
  );
}
