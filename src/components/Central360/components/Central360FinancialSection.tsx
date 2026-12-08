import React from 'react';
import { DollarSign, TrendingUp, ShieldCheck, Target, Award, PieChart } from 'lucide-react';
import { Central360Data } from '../types/central360Types';
import { useFinancialPrivacy } from '../../../core/privacy/useFinancialPrivacy';

interface Central360FinancialSectionProps {
  data: Central360Data;
}

export const Central360FinancialSection: React.FC<Central360FinancialSectionProps> = ({ data }) => {
  const { hideFinancialValues, formatValue } = useFinancialPrivacy();

  const formatCurrency = (val: number) => {
    if (hideFinancialValues) return 'R$ ••••••';
    return val.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
  };

  const arrecadacaoPercent = data.metaArrecadacao > 0 
    ? Math.round((data.fundoArrecadado / data.metaArrecadacao) * 100) 
    : 0;

  return (
    <div className="bg-[#171717] border border-[#222222] rounded-xl p-5 shadow-lg text-white">
      <div className="flex items-center justify-between pb-3 border-b border-[#222222] mb-4">
        <div className="flex items-center space-x-2">
          <DollarSign className="w-4 h-4 text-emerald-400" />
          <h3 className="text-sm font-bold text-white uppercase tracking-wider font-sans">
            Indicadores Financeiros & Fundo de Formatura
          </h3>
        </div>
        <span className="text-[10px] font-mono text-[#A0A0A0] bg-[#0B0B0B] px-2 py-0.5 rounded border border-[#222222]">
          Fase: {data.comissao.phase}
        </span>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        
        {/* Card 1: Fundo Arrecadado */}
        <div className="bg-[#0B0B0B] p-3.5 rounded-lg border border-[#222222] space-y-1">
          <div className="flex items-center justify-between text-[#A0A0A0]">
            <span className="text-[10px] font-mono font-bold uppercase">Fundo Arrecadado</span>
            <TrendingUp className="w-3.5 h-3.5 text-emerald-400" />
          </div>
          <span className="text-lg font-mono font-black text-emerald-400 block">
            {formatCurrency(data.fundoArrecadado)}
          </span>
          <div className="w-full bg-[#171717] h-1.5 rounded-full mt-2 overflow-hidden border border-[#222222]">
            <div 
              className="bg-emerald-400 h-full rounded-full transition-all duration-500" 
              style={{ width: `${Math.min(100, arrecadacaoPercent)}%` }} 
            />
          </div>
          <span className="text-[9.5px] font-mono text-[#A0A0A0] block mt-1">
            {arrecadacaoPercent}% da meta de {formatCurrency(data.metaArrecadacao)}
          </span>
        </div>

        {/* Card 2: Valor do Projeto / Contrato */}
        <div className="bg-[#0B0B0B] p-3.5 rounded-lg border border-[#222222] space-y-1">
          <div className="flex items-center justify-between text-[#A0A0A0]">
            <span className="text-[10px] font-mono font-bold uppercase">Valor Contratual</span>
            <Target className="w-3.5 h-3.5 text-sky-400" />
          </div>
          <span className="text-lg font-mono font-black text-white block">
            {formatCurrency(data.projectValue)}
          </span>
          <span className="text-[9.5px] font-mono text-[#A0A0A0] block">
            Formandos previstos: <strong className="text-white">{data.comissao.totalStudentsExpected || 0}</strong>
          </span>
        </div>

        {/* Card 3: Comissão Estimada */}
        <div className="bg-[#0B0B0B] p-3.5 rounded-lg border border-[#222222] space-y-1">
          <div className="flex items-center justify-between text-[#A0A0A0]">
            <span className="text-[10px] font-mono font-bold uppercase">Comissão Estimada</span>
            <Award className="w-3.5 h-3.5 text-[#C9A227]" />
          </div>
          <span className="text-lg font-mono font-black text-[#C9A227] block">
            {formatCurrency(data.expectedCommission)}
          </span>
          <span className="text-[9.5px] font-mono text-[#A0A0A0] block">
            Status: <strong className="text-white">{data.comissao.commissionStatus || 'prevista'}</strong>
          </span>
        </div>

        {/* Card 4: Taxa de Bônus / Regras */}
        <div className="bg-[#0B0B0B] p-3.5 rounded-lg border border-[#222222] space-y-1">
          <div className="flex items-center justify-between text-[#A0A0A0]">
            <span className="text-[10px] font-mono font-bold uppercase">Taxa / Bônus</span>
            <PieChart className="w-3.5 h-3.5 text-purple-400" />
          </div>
          <span className="text-lg font-mono font-black text-purple-400 block">
            {data.comissao.commissionPercent || 10}%
          </span>
          <span className="text-[9.5px] font-mono text-[#A0A0A0] block">
            Meta Adesão Bônus: <strong className="text-white">{data.comissao.membershipGoal || 70}%</strong>
          </span>
        </div>

      </div>
    </div>
  );
};
