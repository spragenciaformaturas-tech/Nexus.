import React from 'react';
import { Briefcase, CheckCircle, TrendingUp, DollarSign, Award, Scale, Target, Calendar } from 'lucide-react';
import { TopKPIs } from '../types/types';

interface IndicadoresCardsProps {
  topKPIs: TopKPIs;
  hideFinancialValues: boolean;
  renderMoney: (val: number, decimals?: number) => string;
  annualGoal: number;
  monthlyGoal: number;
}

export const IndicadoresCards: React.FC<IndicadoresCardsProps> = ({
  topKPIs,
  hideFinancialValues,
  renderMoney,
  annualGoal,
  monthlyGoal,
}) => {
  const {
    closedCount,
    totalClosedValue,
    openNegotiationsCount,
    totalNegotiatingValue,
    conversionRate,
    averageTicket,
    currentMonthClosed,
    annualGoalPercent,
    monthlyGoalPercent,
    totalFechadoHistorico,
    totalTurmasFechadasHistorico,
    totalCanceladoValor,
    totalTurmasCanceladas,
    fechadoLiquidoValor,
    turmasAtivasValidas
  } = topKPIs;

  return (
    <div className="space-y-4">
      {/* BALANÇO COMERCIAL: FECHADO x CANCELADO x LÍQUIDO (Itens 8 e 9) */}
      <div className="bg-[#171717] border border-[#2A2A2A] rounded-2xl p-4 shadow-md">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-3 pb-3 border-b border-[#262626]">
          <div>
            <span className="text-xs font-mono font-bold text-white uppercase flex items-center">
              <Scale className="w-4 h-4 text-[#C9A227] mr-2" />
              Balanço Comercial & Impacto de Cancelamentos
            </span>
            <p className="text-[11px] text-[#7A7A7A] mt-0.5">
              Histórico de vendas preservado: valor bruto vendido vs. contratos cancelados vs. receita líquida efetiva.
            </p>
          </div>
          <div className="flex items-center gap-3 text-xs font-mono">
            <span className="text-[#A3A3A3]">
              Turmas Fechadas: <strong className="text-white">{totalTurmasFechadasHistorico}</strong>
            </span>
            <span className="text-rose-400">
              Canceladas: <strong>{totalTurmasCanceladas}</strong>
            </span>
            <span className="text-emerald-400">
              Ativas: <strong>{turmasAtivasValidas}</strong>
            </span>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          {/* Fechado Bruto */}
          <div className="bg-[#0D0D0D] border border-[#262626] rounded-xl p-3 flex flex-col justify-between">
            <div className="flex justify-between items-center mb-1">
              <span className="text-[10px] font-mono text-[#7A7A7A] uppercase font-bold">Fechado (Original)</span>
              <span className="text-[10px] font-mono px-1.5 py-0.5 bg-zinc-800 text-zinc-300 rounded">
                {totalTurmasFechadasHistorico} {totalTurmasFechadasHistorico === 1 ? 'turma' : 'turmas'}
              </span>
            </div>
            <div>
              <span className="text-xl font-black text-white font-sans block truncate" title={hideFinancialValues ? "••••••" : `R$ ${totalFechadoHistorico.toLocaleString('pt-BR')}`}>
                {renderMoney(totalFechadoHistorico)}
              </span>
              <span className="text-[9.5px] text-[#7A7A7A] font-mono block mt-0.5">Valor total originalmente vendido</span>
            </div>
          </div>

          {/* Cancelado */}
          <div className="bg-[#0D0D0D] border border-rose-500/30 rounded-xl p-3 flex flex-col justify-between">
            <div className="flex justify-between items-center mb-1">
              <span className="text-[10px] font-mono text-rose-400 uppercase font-bold flex items-center gap-1">
                <span className="w-2 h-2 rounded-full bg-rose-500 animate-pulse"></span>
                Cancelado
              </span>
              <span className="text-[10px] font-mono px-1.5 py-0.5 bg-rose-500/10 text-rose-400 rounded border border-rose-500/30">
                {totalTurmasCanceladas} {totalTurmasCanceladas === 1 ? 'turma' : 'turmas'}
              </span>
            </div>
            <div>
              <span className="text-xl font-black text-rose-400 font-sans block truncate" title={hideFinancialValues ? "••••••" : `R$ ${totalCanceladoValor.toLocaleString('pt-BR')}`}>
                {renderMoney(totalCanceladoValor)}
              </span>
              <span className="text-[9.5px] text-[#7A7A7A] font-mono block mt-0.5">Impacto total dos cancelamentos</span>
            </div>
          </div>

          {/* Fechado Líquido */}
          <div className="bg-[#0D0D0D] border border-emerald-500/30 rounded-xl p-3 flex flex-col justify-between">
            <div className="flex justify-between items-center mb-1">
              <span className="text-[10px] font-mono text-emerald-400 uppercase font-bold flex items-center gap-1">
                <CheckCircle className="w-3.5 h-3.5 text-emerald-400" />
                Fechado Líquido
              </span>
              <span className="text-[10px] font-mono px-1.5 py-0.5 bg-emerald-500/10 text-emerald-400 rounded border border-emerald-500/30">
                {turmasAtivasValidas} {turmasAtivasValidas === 1 ? 'turma ativa' : 'turmas ativas'}
              </span>
            </div>
            <div>
              <span className="text-xl font-black text-emerald-400 font-sans block truncate" title={hideFinancialValues ? "••••••" : `R$ ${fechadoLiquidoValor.toLocaleString('pt-BR')}`}>
                {renderMoney(fechadoLiquidoValor)}
              </span>
              <span className="text-[9.5px] text-[#7A7A7A] font-mono block mt-0.5">Fechado - Cancelado (Carteira válida)</span>
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3.5">
        {/* KPI 1: Negociações Abertas */}
        <div className="bg-[#171717] border border-[#2A2A2A] rounded-2xl p-4 shadow-md hover:border-[#C9A227]/30 transition-all flex flex-col justify-between">
          <div className="flex justify-between items-center mb-2">
            <span className="text-[10px] font-mono text-[#7A7A7A] uppercase font-bold">Negociações</span>
            <div className="p-1 bg-amber-500/10 text-amber-400 rounded">
              <Briefcase className="w-3.5 h-3.5" />
            </div>
          </div>
          <div>
            <span className="text-xl font-black text-white font-sans block">{openNegotiationsCount}</span>
            <span className="text-[9.5px] text-[#7A7A7A] font-mono block mt-1">Turmas ativas em pipeline</span>
          </div>
        </div>

        {/* KPI 2: Contratos Fechados */}
        <div className="bg-[#171717] border border-[#2A2A2A] rounded-2xl p-4 shadow-md hover:border-emerald-500/30 transition-all flex flex-col justify-between">
          <div className="flex justify-between items-center mb-2">
            <span className="text-[10px] font-mono text-[#7A7A7A] uppercase font-bold">Contratos Fechados</span>
            <div className="p-1 bg-emerald-500/10 text-emerald-400 rounded">
              <CheckCircle className="w-3.5 h-3.5" />
            </div>
          </div>
          <div>
            <span className="text-xl font-black text-emerald-400 font-sans block">{closedCount}</span>
            <span className="text-[9.5px] text-[#7A7A7A] font-mono block mt-1">Formalizados & Ativos</span>
          </div>
        </div>

        {/* KPI 3: Taxa de Conversão */}
        <div className="bg-[#171717] border border-[#2A2A2A] rounded-2xl p-4 shadow-md hover:border-[#C9A227]/30 transition-all flex flex-col justify-between">
          <div className="flex justify-between items-center mb-2">
            <span className="text-[10px] font-mono text-[#7A7A7A] uppercase font-bold">Taxa Conversão</span>
            <div className="p-1 bg-[#C9A227]/10 text-[#C9A227] rounded">
              <TrendingUp className="w-3.5 h-3.5" />
            </div>
          </div>
          <div>
            <span className="text-xl font-black text-[#C9A227] font-sans block">{conversionRate}%</span>
            <span className="text-[9.5px] text-[#7A7A7A] font-mono block mt-1">Fechamentos / Oportunidades</span>
          </div>
        </div>

        {/* KPI 4: Valor Negociado */}
        <div className="bg-[#171717] border border-[#2A2A2A] rounded-2xl p-4 shadow-md hover:border-blue-500/30 transition-all flex flex-col justify-between">
          <div className="flex justify-between items-center mb-2">
            <span className="text-[10px] font-mono text-[#7A7A7A] uppercase font-bold">Valor Negociado</span>
            <div className="p-1 bg-blue-500/10 text-blue-400 rounded">
              <DollarSign className="w-3.5 h-3.5" />
            </div>
          </div>
          <div>
            <span className="text-sm font-black text-white font-sans block truncate" title={hideFinancialValues ? "••••••" : `R$ ${totalNegotiatingValue.toLocaleString('pt-BR')}`}>
              {renderMoney(totalNegotiatingValue)}
            </span>
            <span className="text-[9.5px] text-[#7A7A7A] font-mono block mt-1">Potencial em negociação</span>
          </div>
        </div>

        {/* KPI 5: Valor Fechado */}
        <div className="bg-[#171717] border border-[#2A2A2A] rounded-2xl p-4 shadow-md hover:border-emerald-500/30 transition-all flex flex-col justify-between">
          <div className="flex justify-between items-center mb-2">
            <span className="text-[10px] font-mono text-[#7A7A7A] uppercase font-bold">Valor Fechado</span>
            <div className="p-1 bg-emerald-500/10 text-emerald-400 rounded">
              <Award className="w-3.5 h-3.5" />
            </div>
          </div>
          <div>
            <span className="text-sm font-black text-emerald-400 font-sans block truncate" title={hideFinancialValues ? "••••••" : `R$ ${totalClosedValue.toLocaleString('pt-BR')}`}>
              {renderMoney(totalClosedValue)}
            </span>
            <span className="text-[9.5px] text-[#7A7A7A] font-mono block mt-1">Receita total assinada</span>
          </div>
        </div>

        {/* KPI 6: Ticket Médio */}
        <div className="bg-[#171717] border border-[#2A2A2A] rounded-2xl p-4 shadow-md hover:border-[#C9A227]/30 transition-all flex flex-col justify-between">
          <div className="flex justify-between items-center mb-2">
            <span className="text-[10px] font-mono text-[#7A7A7A] uppercase font-bold">Ticket Médio</span>
            <div className="p-1 bg-[#C9A227]/10 text-[#C9A227] rounded">
              <Scale className="w-3.5 h-3.5" />
            </div>
          </div>
          <div>
            <span className="text-sm font-black text-white font-sans block truncate" title={hideFinancialValues ? "••••••" : `R$ ${averageTicket.toLocaleString('pt-BR')}`}>
              {renderMoney(averageTicket)}
            </span>
            <span className="text-[9.5px] text-[#7A7A7A] font-mono block mt-1">Média por projeto</span>
          </div>
        </div>
      </div>

      {/* GOALS PROGRESS BARS */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Meta Anual */}
        <div className="bg-[#171717] border border-[#2A2A2A] rounded-2xl p-4.5 shadow-md flex flex-col justify-between">
          <div className="flex justify-between items-center mb-1">
            <span className="text-[10px] font-mono text-[#7A7A7A] uppercase font-bold flex items-center">
              <Target className="w-3.5 h-3.5 text-[#C9A227] mr-1.5" /> Meta Anual de Vendas
            </span>
            <span className="text-xs font-mono font-bold text-[#C9A227]">{annualGoalPercent}% Atingido</span>
          </div>
          <div className="flex items-baseline justify-between mt-2">
            <span className="text-lg font-black font-sans text-white">{renderMoney(totalClosedValue)}</span>
            <span className="text-xs text-[#7A7A7A] font-mono">Meta: {renderMoney(annualGoal)}</span>
          </div>
          <div className="w-full bg-[#0B0B0B] h-2 rounded-full mt-3 overflow-hidden border border-[#2A2A2A]">
            <div 
              className="bg-gradient-to-r from-[#C9A227] to-amber-500 h-full transition-all duration-500 rounded-full" 
              style={{ width: `${Math.min(100, annualGoalPercent)}%` }} 
            />
          </div>
        </div>

        {/* Meta Mensal */}
        <div className="bg-[#171717] border border-[#2A2A2A] rounded-2xl p-4.5 shadow-md flex flex-col justify-between">
          <div className="flex justify-between items-center mb-1">
            <span className="text-[10px] font-mono text-[#7A7A7A] uppercase font-bold flex items-center">
              <Calendar className="w-3.5 h-3.5 text-emerald-400 mr-1.5" /> Meta Mensal (Mês Atual)
            </span>
            <span className="text-xs font-mono font-bold text-emerald-400">{monthlyGoalPercent}% Atingido</span>
          </div>
          <div className="flex items-baseline justify-between mt-2">
            <span className="text-lg font-black font-sans text-emerald-400">{renderMoney(currentMonthClosed)}</span>
            <span className="text-xs text-[#7A7A7A] font-mono">Meta: {renderMoney(monthlyGoal)}</span>
          </div>
          <div className="w-full bg-[#0B0B0B] h-2 rounded-full mt-3 overflow-hidden border border-[#2A2A2A]">
            <div 
              className="bg-emerald-500 h-full transition-all duration-500 rounded-full" 
              style={{ width: `${Math.min(100, monthlyGoalPercent)}%` }} 
            />
          </div>
        </div>
      </div>
    </div>
  );
};
